/**
 * COMPONENT 4: ORCHESTRATION SCRIPT
 * 
 * This is the main script that orchestrates the entire article optimization pipeline.
 * It fetches articles from the API, processes each through the optimization workflow,
 * and saves the results back to the database.
 * 
 * Pipeline:
 * 1. Fetch original articles from API
 * 2. For each article:
 *    - Search Google for the article title
 *    - Scrape content from top 2 results
 *    - Send to LLM for rewriting
 *    - Save optimized version via API
 * 3. Generate summary report
 * 
 * Features:
 * - Sequential processing with configurable delays
 * - Error recovery (skip failed articles, continue with others)
 * - Progress logging and tracking
 * - Detailed summary report
 * - Resume capability (skip already optimized articles)
 */

const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');
const GoogleSearchScraper = require('./googleSearchScraper');
const ArticleContentScraper = require('./articleContentScraper');
const LLMContentOptimizer = require('./llmContentOptimizer');

class ArticleOptimizationOrchestrator {
  constructor(config = {}) {
    // Load configuration
    this.config = {
      apiBaseUrl: config.apiBaseUrl || process.env.API_BASE_URL || 'http://localhost:3000',
      delayBetweenArticles: config.delayBetweenArticles || 5000, // 5 seconds
      delayAfterSearch: config.delayAfterSearch || 2000, // 2 seconds
      delayAfterScrape: config.delayAfterScrape || 1000, // 1 second
      maxArticles: config.maxArticles || null, // null = process all
      skipOptimized: config.skipOptimized !== false, // default: true
      saveToFile: config.saveToFile !== false, // default: true
      outputDir: config.outputDir || './optimization-results',
      ...config
    };

    // Initialize components
    this.searchScraper = new GoogleSearchScraper({
      maxRetries: 3,
      retryDelay: 2000,
      timeout: 30000
    });

    this.contentScraper = new ArticleContentScraper({
      timeout: 30000,
      maxRetries: 2,
      minContentLength: 500
    });

    this.llmOptimizer = new LLMContentOptimizer({
      provider: config.llmProvider || 'openai',
      openaiApiKey: config.openaiApiKey,
      claudeApiKey: config.claudeApiKey,
      geminiApiKey: config.geminiApiKey,
      groqApiKey: config.groqApiKey,
      maxRetries: 3,
      requestsPerMinute: 10
    });

    // Tracking
    this.stats = {
      total: 0,
      successful: 0,
      failed: 0,
      skipped: 0,
      errors: [],
      startTime: null,
      endTime: null
    };

    this.processedArticles = [];
  }

  /**
   * Main orchestration method
   */
  async run() {
    console.log('='.repeat(70));
    console.log('ARTICLE OPTIMIZATION ORCHESTRATOR');
    console.log('='.repeat(70));
    console.log(`API Base URL: ${this.config.apiBaseUrl}`);
    console.log(`LLM Provider: ${this.config.llmProvider || 'openai'}`);
    console.log(`Skip Optimized: ${this.config.skipOptimized}`);
    console.log(`Max Articles: ${this.config.maxArticles || 'All'}`);
    console.log('='.repeat(70));
    console.log('');

    this.stats.startTime = new Date();

    try {
      // Step 1: Fetch all articles from API
      console.log('[Step 1] Fetching articles from API...');
      const articles = await this.fetchArticles();
      console.log(`✓ Fetched ${articles.length} articles\n`);

      this.stats.total = articles.length;

      // Step 2: Process each article
      console.log('[Step 2] Processing articles through optimization pipeline...\n');
      
      for (let i = 0; i < articles.length; i++) {
        const article = articles[i];
        const articleNum = i + 1;

        console.log('─'.repeat(70));
        console.log(`[Article ${articleNum}/${articles.length}] ${article.title}`);
        console.log(`URL: ${article.url}`);
        console.log('─'.repeat(70));

        try {
          // Check if already optimized
          if (this.config.skipOptimized && article.optimizedContent) {
            console.log('⊘ Already optimized, skipping...\n');
            this.stats.skipped++;
            continue;
          }

          // Process the article
          const result = await this.processArticle(article);
          
          if (result.success) {
            console.log(`✓ Successfully optimized and saved`);
            console.log(`  Provider: ${result.provider}`);
            console.log(`  Tokens: ${result.tokensUsed}`);
            console.log(`  Cost: $${result.estimatedCost?.toFixed(4) || '0.0000'}\n`);
            
            this.stats.successful++;
            this.processedArticles.push(result);
          } else {
            console.log(`✗ Failed: ${result.error}\n`);
            this.stats.failed++;
            this.stats.errors.push({
              article: article.title,
              error: result.error
            });
          }

        } catch (error) {
          console.error(`✗ Unexpected error: ${error.message}\n`);
          this.stats.failed++;
          this.stats.errors.push({
            article: article.title,
            error: error.message
          });
        }

        // Delay between articles (except for last one)
        if (i < articles.length - 1) {
          console.log(`⏱  Waiting ${this.config.delayBetweenArticles}ms before next article...`);
          await this._sleep(this.config.delayBetweenArticles);
          console.log('');
        }
      }

      // Step 3: Generate report
      console.log('\n[Step 3] Generating summary report...');
      await this.generateReport();
      console.log('✓ Report generated\n');

      // Display final summary
      this.displaySummary();

    } catch (error) {
      console.error('\n✗ Fatal error:', error.message);
      throw error;
    } finally {
      this.stats.endTime = new Date();
    }
  }

  /**
   * Fetches all articles from the API
   */
  async fetchArticles() {
    try {
      const params = {
        page: 1,
        limit: this.config.maxArticles || 100
      };

      const response = await axios.get(`${this.config.apiBaseUrl}/api/articles`, { params });
      
      if (!response.data || !response.data.articles) {
        throw new Error('Invalid API response format');
      }

      return response.data.articles;

    } catch (error) {
      if (error.response) {
        throw new Error(`API error (${error.response.status}): ${error.response.data.message || error.message}`);
      }
      throw new Error(`Failed to fetch articles: ${error.message}`);
    }
  }

  /**
   * Processes a single article through the optimization pipeline
   */
  async processArticle(article) {
    const result = {
      articleId: article._id,
      title: article.title,
      originalUrl: article.url,
      success: false
    };

    try {
      // Step 2a: Search Google for article title
      console.log(`  [2a] Searching Google for: "${article.title}"`);
      const searchResults = await this.searchScraper.search(article.title, 2);
      console.log(`  ✓ Found ${searchResults.length} reference URLs`);
      
      await this._sleep(this.config.delayAfterSearch);

      // Step 2b: Scrape content from reference URLs
      console.log(`  [2b] Scraping content from ${searchResults.length} URLs...`);
      const scrapedArticles = await this.contentScraper.scrapeMultiple(searchResults);
      
      const validArticles = scrapedArticles.filter(a => a.success);
      console.log(`  ✓ Successfully scraped ${validArticles.length}/${scrapedArticles.length} articles`);
      
      if (validArticles.length === 0) {
        throw new Error('No reference articles could be scraped');
      }

      await this._sleep(this.config.delayAfterScrape);

      // Step 2c: Optimize with LLM
      console.log(`  [2c] Sending to LLM for optimization...`);
      
      const originalArticle = {
        title: article.title,
        content: article.content
      };

      const optimizationResult = await this.llmOptimizer.optimizeArticle(
        originalArticle,
        validArticles
      );
      
      console.log(`  ✓ Optimization complete`);

      // Step 2d: Save optimized version to API
      console.log(`  [2d] Saving optimized article to database...`);
      
      const updateData = {
        title: article.title, // Keep original title or use optimized?
        url: article.url,
        content: article.content, // Keep original
        author: article.author,
        publishedDate: article.publishedDate,
        imageUrl: article.imageUrl,
        optimizedContent: optimizationResult.optimizedContent,
        optimizedTitle: optimizationResult.optimizedTitle,
        optimizationMetadata: {
          provider: optimizationResult.provider,
          model: optimizationResult.model,
          tokensUsed: optimizationResult.tokensUsed,
          estimatedCost: optimizationResult.estimatedCost,
          references: optimizationResult.references,
          optimizedAt: optimizationResult.optimizedAt
        }
      };

      await this.saveArticle(article._id, updateData);
      console.log(`  ✓ Article updated in database`);

      // Save to file if configured
      if (this.config.saveToFile) {
        await this.saveToFile(article._id, {
          original: article,
          optimized: updateData,
          references: validArticles
        });
      }

      result.success = true;
      result.provider = optimizationResult.provider;
      result.model = optimizationResult.model;
      result.tokensUsed = optimizationResult.tokensUsed;
      result.estimatedCost = optimizationResult.estimatedCost;
      result.references = optimizationResult.references;

    } catch (error) {
      result.error = error.message;
    }

    return result;
  }

  /**
   * Saves optimized article to API
   */
  async saveArticle(articleId, data) {
    try {
      const response = await axios.put(
        `${this.config.apiBaseUrl}/api/articles/${articleId}`,
        data
      );
      
      return response.data;

    } catch (error) {
      if (error.response) {
        throw new Error(`API save error (${error.response.status}): ${error.response.data.message || error.message}`);
      }
      throw new Error(`Failed to save article: ${error.message}`);
    }
  }

  /**
   * Saves article data to file
   */
  async saveToFile(articleId, data) {
    try {
      // Create output directory if it doesn't exist
      await fs.mkdir(this.config.outputDir, { recursive: true });

      // Save full data as JSON
      const jsonPath = path.join(this.config.outputDir, `${articleId}.json`);
      await fs.writeFile(jsonPath, JSON.stringify(data, null, 2));

      // Save optimized content as markdown
      const mdPath = path.join(this.config.outputDir, `${articleId}.md`);
      await fs.writeFile(mdPath, data.optimized.optimizedContent);

    } catch (error) {
      console.error(`  ⚠ Warning: Failed to save to file: ${error.message}`);
    }
  }

  /**
   * Generates summary report
   */
  async generateReport() {
    const duration = this.stats.endTime - this.stats.startTime;
    const durationMinutes = (duration / 60000).toFixed(2);

    const report = {
      summary: {
        total: this.stats.total,
        successful: this.stats.successful,
        failed: this.stats.failed,
        skipped: this.stats.skipped,
        successRate: `${((this.stats.successful / this.stats.total) * 100).toFixed(1)}%`,
        duration: `${durationMinutes} minutes`,
        startTime: this.stats.startTime.toISOString(),
        endTime: this.stats.endTime.toISOString()
      },
      processedArticles: this.processedArticles.map(a => ({
        title: a.title,
        provider: a.provider,
        model: a.model,
        tokensUsed: a.tokensUsed,
        estimatedCost: a.estimatedCost,
        referenceCount: a.references?.length || 0
      })),
      errors: this.stats.errors,
      configuration: {
        apiBaseUrl: this.config.apiBaseUrl,
        llmProvider: this.config.llmProvider,
        delayBetweenArticles: this.config.delayBetweenArticles,
        maxArticles: this.config.maxArticles
      }
    };

    if (this.config.saveToFile) {
      await fs.mkdir(this.config.outputDir, { recursive: true });
      const reportPath = path.join(this.config.outputDir, 'optimization-report.json');
      await fs.writeFile(reportPath, JSON.stringify(report, null, 2));

      // Also save as readable text
      const txtPath = path.join(this.config.outputDir, 'optimization-report.txt');
      const txtReport = this._formatReportAsText(report);
      await fs.writeFile(txtPath, txtReport);
    }

    return report;
  }

  /**
   * Formats report as readable text
   */
  _formatReportAsText(report) {
    const lines = [];
    
    lines.push('='.repeat(70));
    lines.push('ARTICLE OPTIMIZATION REPORT');
    lines.push('='.repeat(70));
    lines.push('');
    lines.push('SUMMARY:');
    lines.push(`  Total Articles: ${report.summary.total}`);
    lines.push(`  Successful: ${report.summary.successful}`);
    lines.push(`  Failed: ${report.summary.failed}`);
    lines.push(`  Skipped: ${report.summary.skipped}`);
    lines.push(`  Success Rate: ${report.summary.successRate}`);
    lines.push(`  Duration: ${report.summary.duration}`);
    lines.push('');
    
    if (report.processedArticles.length > 0) {
      lines.push('PROCESSED ARTICLES:');
      report.processedArticles.forEach((article, i) => {
        lines.push(`  ${i + 1}. ${article.title}`);
        lines.push(`     Provider: ${article.provider} (${article.model})`);
        lines.push(`     Tokens: ${article.tokensUsed}`);
        lines.push(`     Cost: $${article.estimatedCost?.toFixed(4) || '0.0000'}`);
        lines.push(`     References: ${article.referenceCount}`);
        lines.push('');
      });
    }
    
    if (report.errors.length > 0) {
      lines.push('ERRORS:');
      report.errors.forEach((error, i) => {
        lines.push(`  ${i + 1}. ${error.article}`);
        lines.push(`     Error: ${error.error}`);
        lines.push('');
      });
    }
    
    lines.push('CONFIGURATION:');
    lines.push(`  API Base URL: ${report.configuration.apiBaseUrl}`);
    lines.push(`  LLM Provider: ${report.configuration.llmProvider}`);
    lines.push(`  Delay Between Articles: ${report.configuration.delayBetweenArticles}ms`);
    lines.push(`  Max Articles: ${report.configuration.maxArticles || 'All'}`);
    lines.push('');
    lines.push(`Generated: ${new Date().toISOString()}`);
    lines.push('='.repeat(70));
    
    return lines.join('\n');
  }

  /**
   * Displays final summary to console
   */
  displaySummary() {
    const duration = this.stats.endTime - this.stats.startTime;
    const durationMinutes = (duration / 60000).toFixed(2);
    
    const totalCost = this.processedArticles.reduce((sum, a) => sum + (a.estimatedCost || 0), 0);

    console.log('='.repeat(70));
    console.log('OPTIMIZATION COMPLETE');
    console.log('='.repeat(70));
    console.log(`Total Articles: ${this.stats.total}`);
    console.log(`✓ Successful: ${this.stats.successful}`);
    console.log(`✗ Failed: ${this.stats.failed}`);
    console.log(`⊘ Skipped: ${this.stats.skipped}`);
    console.log(`Success Rate: ${((this.stats.successful / this.stats.total) * 100).toFixed(1)}%`);
    console.log(`Total Cost: $${totalCost.toFixed(4)}`);
    console.log(`Duration: ${durationMinutes} minutes`);
    
    if (this.config.saveToFile) {
      console.log(`\nResults saved to: ${this.config.outputDir}/`);
    }
    
    console.log('='.repeat(70));
  }

  /**
   * Sleep utility
   */
  _sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Export the class
module.exports = ArticleOptimizationOrchestrator;

// CLI execution
if (require.main === module) {
  (async () => {
    try {
      // Load environment variables
      require('dotenv').config();

      // Create orchestrator with configuration
      const orchestrator = new ArticleOptimizationOrchestrator({
        apiBaseUrl: process.env.API_BASE_URL || 'http://localhost:3000',
        llmProvider: process.env.LLM_PROVIDER || 'openai',
        openaiApiKey: process.env.OPENAI_API_KEY,
        claudeApiKey: process.env.CLAUDE_API_KEY,
        geminiApiKey: process.env.GEMINI_API_KEY,
        groqApiKey: process.env.GROQ_API_KEY,
        delayBetweenArticles: parseInt(process.env.DELAY_BETWEEN_ARTICLES) || 5000,
        maxArticles: process.env.MAX_ARTICLES ? parseInt(process.env.MAX_ARTICLES) : null,
        skipOptimized: process.env.SKIP_OPTIMIZED !== 'false',
        saveToFile: process.env.SAVE_TO_FILE !== 'false',
        outputDir: process.env.OUTPUT_DIR || './optimization-results'
      });

      // Run the orchestration
      await orchestrator.run();

      process.exit(0);

    } catch (error) {
      console.error('\n✗ Fatal error:', error.message);
      console.error(error.stack);
      process.exit(1);
    }
  })();
}
