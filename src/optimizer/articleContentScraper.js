/**
 * COMPONENT 2: ARTICLE CONTENT SCRAPER
 * 
 * This module extracts clean article content from URLs using Mozilla's Readability.
 * It removes ads, navigation, footers, comments, and extracts only the main content.
 * 
 * Features:
 * - Uses JSDOM + Readability for content extraction
 * - Extracts title, body text, and heading structure
 * - Removes unwanted elements (ads, navigation, etc.)
 * - Handles different website structures
 * - Comprehensive error handling
 */

const puppeteer = require('puppeteer');
const { Readability } = require('@mozilla/readability');
const { JSDOM } = require('jsdom');

class ArticleContentScraper {
  constructor(options = {}) {
    this.timeout = options.timeout || 30000; // 30 seconds
    this.maxRetries = options.maxRetries || 2;
    this.retryDelay = options.retryDelay || 1000;
    
    // Minimum content length to consider valid (in characters)
    this.minContentLength = options.minContentLength || 500;
  }

  /**
   * Scrapes content from multiple URLs
   * @param {Array} urls - Array of URL strings or objects with url property
   * @returns {Promise<Array>} Array of scraped article objects
   */
  async scrapeMultiple(urls) {
    console.log(`[ArticleContentScraper] Scraping ${urls.length} URLs...`);
    
    const results = [];
    
    for (let i = 0; i < urls.length; i++) {
      const urlObj = typeof urls[i] === 'string' ? { url: urls[i] } : urls[i];
      const url = urlObj.url;
      
      console.log(`[ArticleContentScraper] [${i + 1}/${urls.length}] Processing: ${url}`);
      
      try {
        const content = await this.scrape(url);
        results.push({
          ...urlObj,
          ...content,
          success: true,
          scrapedAt: new Date().toISOString()
        });
        
        // Small delay between requests
        if (i < urls.length - 1) {
          await this._sleep(1000);
        }
        
      } catch (error) {
        console.error(`[ArticleContentScraper] Failed to scrape ${url}:`, error.message);
        results.push({
          ...urlObj,
          success: false,
          error: error.message,
          scrapedAt: new Date().toISOString()
        });
      }
    }
    
    const successCount = results.filter(r => r.success).length;
    console.log(`[ArticleContentScraper] Completed: ${successCount}/${urls.length} successful`);
    
    return results;
  }

  /**
   * Scrapes content from a single URL
   * @param {string} url - The URL to scrape
   * @returns {Promise<Object>} Scraped article content
   */
  async scrape(url) {
    let attempt = 0;
    let lastError = null;

    while (attempt < this.maxRetries) {
      try {
        return await this._performScrape(url);
      } catch (error) {
        lastError = error;
        attempt++;
        
        if (attempt < this.maxRetries) {
          const delay = this.retryDelay * attempt;
          console.log(`[ArticleContentScraper] Retry ${attempt}/${this.maxRetries} in ${delay}ms...`);
          await this._sleep(delay);
        }
      }
    }
    
    throw new Error(`Failed to scrape after ${this.maxRetries} attempts: ${lastError.message}`);
  }

  /**
   * Performs the actual scraping using Puppeteer + Readability
   * @private
   */
  async _performScrape(url) {
    const browser = await puppeteer.launch({
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage'
      ]
    });

    let page;
    try {
      page = await browser.newPage();
      
      // Set user agent
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
      
      // Navigate to URL
      await page.goto(url, { 
        waitUntil: 'networkidle2', 
        timeout: this.timeout 
      });
      
      // Get the HTML content
      const html = await page.content();
      
      // Parse with Readability
      const article = this._parseWithReadability(html, url);
      
      // Extract heading structure from the cleaned content
      const headingStructure = this._extractHeadingStructure(article.content);
      
      // Clean and format the text content
      const cleanText = this._extractCleanText(article.content);
      
      // Validate content length
      if (cleanText.length < this.minContentLength) {
        throw new Error(`Content too short (${cleanText.length} chars, minimum ${this.minContentLength})`);
      }
      
      return {
        title: article.title || 'Untitled',
        content: cleanText,
        htmlContent: article.content, // Keep HTML for structure
        headingStructure: headingStructure,
        excerpt: article.excerpt || cleanText.substring(0, 200),
        byline: article.byline || null,
        length: article.length || cleanText.length,
        wordCount: cleanText.split(/\s+/).length,
        url: url
      };
      
    } finally {
      if (page) await page.close();
      await browser.close();
    }
  }

  /**
   * Parses HTML with Mozilla Readability
   * @private
   */
  _parseWithReadability(html, url) {
    try {
      const dom = new JSDOM(html, { url });
      const reader = new Readability(dom.window.document);
      const article = reader.parse();
      
      if (!article) {
        throw new Error('Readability failed to parse article');
      }
      
      return article;
    } catch (error) {
      throw new Error(`Readability parsing failed: ${error.message}`);
    }
  }

  /**
   * Extracts heading structure from HTML content
   * @private
   */
  _extractHeadingStructure(htmlContent) {
    try {
      const dom = new JSDOM(htmlContent);
      const document = dom.window.document;
      
      const headings = [];
      const headingElements = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
      
      headingElements.forEach(heading => {
        headings.push({
          level: parseInt(heading.tagName.substring(1)),
          text: heading.textContent.trim(),
          tag: heading.tagName.toLowerCase()
        });
      });
      
      return headings;
    } catch (error) {
      console.error('[ArticleContentScraper] Error extracting headings:', error.message);
      return [];
    }
  }

  /**
   * Extracts clean text from HTML, removing tags but preserving structure
   * @private
   */
  _extractCleanText(htmlContent) {
    try {
      const dom = new JSDOM(htmlContent);
      const document = dom.window.document;
      
      // Remove script and style elements
      const unwanted = document.querySelectorAll('script, style, iframe, noscript');
      unwanted.forEach(el => el.remove());
      
      // Get text content
      let text = document.body.textContent || '';
      
      // Clean up whitespace
      text = text
        .replace(/\n{3,}/g, '\n\n') // Max 2 consecutive newlines
        .replace(/[ \t]{2,}/g, ' ')  // Max 1 space
        .trim();
      
      return text;
    } catch (error) {
      console.error('[ArticleContentScraper] Error extracting text:', error.message);
      return '';
    }
  }

  /**
   * Converts heading structure to markdown format
   */
  headingsToMarkdown(headingStructure) {
    return headingStructure
      .map(h => `${'#'.repeat(h.level)} ${h.text}`)
      .join('\n');
  }

  /**
   * Formats article content as markdown
   */
  toMarkdown(article) {
    const lines = [];
    
    // Title
    lines.push(`# ${article.title}\n`);
    
    // Metadata
    if (article.byline) {
      lines.push(`**By:** ${article.byline}`);
    }
    lines.push(`**Source:** ${article.url}`);
    lines.push(`**Word Count:** ${article.wordCount}\n`);
    lines.push('---\n');
    
    // Content
    lines.push(article.content);
    
    return lines.join('\n');
  }

  /**
   * Sleep utility
   * @private
   */
  _sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Export the class
module.exports = ArticleContentScraper;

// Example usage (for testing)
if (require.main === module) {
  (async () => {
    try {
      const scraper = new ArticleContentScraper({
        timeout: 30000,
        maxRetries: 2,
        minContentLength: 500
      });
      
      // Test with a sample URL
      const testUrls = [
        'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs'
      ];
      
      console.log('Testing Article Content Scraper...\n');
      
      const results = await scraper.scrapeMultiple(testUrls);
      
      console.log('\n=== SCRAPING RESULTS ===\n');
      
      results.forEach((result, index) => {
        console.log(`${index + 1}. ${result.success ? '✓' : '✗'} ${result.url}`);
        
        if (result.success) {
          console.log(`   Title: ${result.title}`);
          console.log(`   Word Count: ${result.wordCount}`);
          console.log(`   Headings: ${result.headingStructure.length}`);
          console.log(`   Excerpt: ${result.excerpt.substring(0, 100)}...`);
          
          if (result.headingStructure.length > 0) {
            console.log('   Heading Structure:');
            result.headingStructure.slice(0, 5).forEach(h => {
              console.log(`     ${'  '.repeat(h.level - 1)}${h.tag}: ${h.text}`);
            });
          }
        } else {
          console.log(`   Error: ${result.error}`);
        }
        console.log('');
      });
      
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  })();
}
