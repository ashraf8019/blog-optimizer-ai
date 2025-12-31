/**
 * BeyondChats Blog Scraper Module
 * 
 * FUNCTIONALITY:
 * =============
 * 1. Launches headless Chrome browser using Puppeteer
 * 2. Navigates to https://beyondchats.com/blogs/
 * 3. Detects and navigates to the LAST PAGE of pagination
 * 4. Handles lazy loading by scrolling and waiting for content
 * 5. Extracts all article data: title, content, author, date, URL, image
 * 6. Sorts articles by published date to find the 5 OLDEST
 * 7. Saves to MongoDB with duplicate prevention (based on URL)
 * 
 * FEATURES:
 * =========
 * - Robust pagination handling (multiple selector strategies)
 * - Lazy loading support with intelligent scrolling
 * - Dynamic content waiting with timeout protection
 * - Comprehensive error handling at each step
 * - Duplicate prevention using URL as unique identifier
 * - Detailed logging for debugging
 * - Clean browser resource management
 */

const puppeteer = require('puppeteer');
const Article = require('./models/Article');
const connectDB = require('./config/database');
require('dotenv').config();

class BlogScraper {
  constructor() {
    this.baseUrl = process.env.TARGET_URL || 'https://beyondchats.com/blogs/';
    this.articlesToScrape = parseInt(process.env.ARTICLES_TO_SCRAPE) || 5;
    this.browser = null;
    this.page = null;
  }

  /**
   * Initialize Puppeteer browser with optimal settings
   */
  async initBrowser() {
    console.log('🚀 Launching browser...');
    
    try {
      this.browser = await puppeteer.launch({
        headless: 'new', // Use new headless mode
        timeout: 60000, // 60 second timeout
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--disable-gpu',
          '--window-size=1920,1080',
          '--disable-web-security'
        ]
      });

      this.page = await this.browser.newPage();
      
      // Set viewport for consistent rendering
      await this.page.setViewport({ 
        width: 1920, 
        height: 1080 
      });
      
      // Set realistic user agent to avoid bot detection
      await this.page.setUserAgent(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      );

      // Enable JavaScript
      await this.page.setJavaScriptEnabled(true);

      console.log('✅ Browser initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize browser:', error.message);
      throw error;
    }
  }

  /**
   * Navigate to the target URL and wait for content to load
   */
  async navigateToPage(url) {
    console.log(`📄 Navigating to: ${url}`);
    
    try {
      await this.page.goto(url, {
        waitUntil: 'networkidle2', // Wait until network is mostly idle
        timeout: 60000 // 60 second timeout
      });

      // Additional wait for dynamic content
      await this.page.waitForTimeout(3000);
      
      console.log('✅ Page loaded successfully');
      return true;
    } catch (error) {
      console.error('❌ Navigation failed:', error.message);
      throw error;
    }
  }

  /**
   * Find and navigate to the last page of blog listings
   * Handles multiple pagination patterns
   */
  async navigateToLastPage() {
    console.log('🔍 Searching for pagination...');
    
    try {
      // First, navigate to the blog page
      await this.navigateToPage(this.baseUrl);

      // Wait a moment for pagination to render
      await this.page.waitForTimeout(2000);

      // Strategy 1: Look for pagination container and find last page link
      const lastPageUrl = await this.page.evaluate(() => {
        // Common pagination selectors
        const paginationSelectors = [
          'nav[aria-label*="pagination" i]',
          'nav[aria-label*="page" i]',
          '.pagination',
          '[class*="pagination"]',
          '[class*="Pagination"]',
          'ul[class*="page"]',
          'div[class*="page"]'
        ];

        // Find pagination container
        let paginationContainer = null;
        for (const selector of paginationSelectors) {
          paginationContainer = document.querySelector(selector);
          if (paginationContainer) break;
        }

        if (!paginationContainer) {
          console.log('No pagination container found');
          return null;
        }

        // Get all links in pagination
        const links = Array.from(paginationContainer.querySelectorAll('a, button'));
        
        // Strategy A: Look for "last" or ">>" button
        let lastLink = links.find(link => {
          const text = link.textContent.toLowerCase().trim();
          const ariaLabel = (link.getAttribute('aria-label') || '').toLowerCase();
          return text.includes('last') || 
                 text === '>>' || 
                 text === '»' ||
                 ariaLabel.includes('last');
        });

        if (lastLink && lastLink.href) {
          return lastLink.href;
        }

        // Strategy B: Find highest page number
        const pageNumbers = links
          .map(link => ({
            element: link,
            number: parseInt(link.textContent.trim()),
            href: link.href
          }))
          .filter(item => !isNaN(item.number) && item.href)
          .sort((a, b) => b.number - a.number);

        if (pageNumbers.length > 0) {
          return pageNumbers[0].href;
        }

        return null;
      });

      if (lastPageUrl && lastPageUrl !== this.page.url()) {
        console.log(`🔗 Found last page: ${lastPageUrl}`);
        await this.navigateToPage(lastPageUrl);
        console.log('✅ Navigated to last page');
      } else {
        console.log('ℹ️  No pagination found or already on last/only page');
      }

    } catch (error) {
      console.error('⚠️  Error navigating to last page:', error.message);
      console.log('ℹ️  Continuing with current page...');
    }
  }

  /**
   * Handle lazy loading by scrolling through the page
   * Triggers loading of dynamically loaded content
   */
  async handleLazyLoading() {
    console.log('📜 Handling lazy-loaded content...');
    
    try {
      await this.page.evaluate(async () => {
        // Smooth scroll to bottom
        await new Promise((resolve) => {
          let totalHeight = 0;
          const distance = 100;
          const scrollDelay = 100;
          
          const timer = setInterval(() => {
            const scrollHeight = document.documentElement.scrollHeight;
            window.scrollBy(0, distance);
            totalHeight += distance;

            if (totalHeight >= scrollHeight) {
              clearInterval(timer);
              // Scroll back to top for easier extraction
              window.scrollTo(0, 0);
              resolve();
            }
          }, scrollDelay);
        });
      });

      // Wait for any lazy-loaded content to render
      await this.page.waitForTimeout(3000);
      console.log('✅ Lazy loading handled');
    } catch (error) {
      console.log('⚠️  Lazy loading check skipped:', error.message);
    }
  }

  /**
   * Extract article data from the page
   * Uses multiple selector strategies to find articles
   */
  async extractArticles() {
    console.log('📰 Extracting articles from page...');

    try {
      const articles = await this.page.evaluate(() => {
        const extractedArticles = [];
        
        // Try multiple selectors to find article containers
        const articleSelectors = [
          'article',
          '[class*="blog-post"]',
          '[class*="BlogPost"]',
          '[class*="post-item"]',
          '[class*="article"]',
          '[class*="Article"]',
          '[class*="card"]',
          '[class*="Card"]',
          '.grid > div',
          '[data-testid*="post"]',
          '[data-testid*="article"]'
        ];

        let articleElements = [];
        for (const selector of articleSelectors) {
          articleElements = document.querySelectorAll(selector);
          if (articleElements.length > 0) {
            console.log(`Found ${articleElements.length} articles using selector: ${selector}`);
            break;
          }
        }

        if (articleElements.length === 0) {
          console.log('No articles found with standard selectors');
          return [];
        }

        // Extract data from each article
        articleElements.forEach((element, index) => {
          try {
            // Extract title
            const titleSelectors = ['h1', 'h2', 'h3', 'h4', '[class*="title"]', '[class*="Title"]', '[class*="heading"]'];
            let title = '';
            for (const selector of titleSelectors) {
              const titleEl = element.querySelector(selector);
              if (titleEl && titleEl.textContent.trim()) {
                title = titleEl.textContent.trim();
                break;
              }
            }

            // Extract URL
            const linkEl = element.querySelector('a[href]');
            let url = linkEl ? linkEl.href : '';
            
            // Ensure absolute URL
            if (url && !url.startsWith('http')) {
              url = new URL(url, window.location.origin).href;
            }

            // Skip if no title or URL
            if (!title || !url) {
              return;
            }

            // Extract image
            const imgEl = element.querySelector('img');
            let imageUrl = null;
            if (imgEl) {
              imageUrl = imgEl.src || imgEl.dataset.src || imgEl.getAttribute('data-srcset');
            }

            // Extract content/excerpt
            const contentSelectors = ['p', '[class*="excerpt"]', '[class*="description"]', '[class*="content"]', '[class*="summary"]'];
            let content = '';
            for (const selector of contentSelectors) {
              const contentEl = element.querySelector(selector);
              if (contentEl && contentEl.textContent.trim()) {
                content = contentEl.textContent.trim();
                break;
              }
            }

            // Extract author
            const authorSelectors = [
              '[class*="author"]',
              '[class*="Author"]',
              '[class*="by-line"]',
              '[data-author]',
              '[rel="author"]'
            ];
            let author = 'Unknown';
            for (const selector of authorSelectors) {
              const authorEl = element.querySelector(selector);
              if (authorEl && authorEl.textContent.trim()) {
                author = authorEl.textContent.trim().replace(/^by\s+/i, '');
                break;
              }
            }

            // Extract date
            const dateSelectors = ['time', '[datetime]', '[class*="date"]', '[class*="Date"]'];
            let publishedDate = null;
            for (const selector of dateSelectors) {
              const dateEl = element.querySelector(selector);
              if (dateEl) {
                const dateStr = dateEl.getAttribute('datetime') || 
                               dateEl.getAttribute('data-date') || 
                               dateEl.textContent.trim();
                
                if (dateStr) {
                  const parsedDate = new Date(dateStr);
                  if (!isNaN(parsedDate.getTime())) {
                    publishedDate = parsedDate.toISOString();
                    break;
                  }
                }
              }
            }

            // Add article to results
            extractedArticles.push({
              title,
              content,
              author,
              publishedDate,
              url,
              imageUrl
            });

          } catch (error) {
            console.error(`Error extracting article ${index}:`, error.message);
          }
        });

        return extractedArticles;
      });

      console.log(`✅ Extracted ${articles.length} articles`);
      
      // Log sample for debugging
      if (articles.length > 0) {
        console.log('\n📋 Sample article:');
        console.log(`   Title: ${articles[0].title}`);
        console.log(`   Author: ${articles[0].author}`);
        console.log(`   Date: ${articles[0].publishedDate || 'Not found'}`);
        console.log(`   URL: ${articles[0].url}`);
      }
      
      return articles;

    } catch (error) {
      console.error('❌ Error extracting articles:', error.message);
      throw error;
    }
  }

  /**
   * Get the N oldest articles from the list
   * Sorts by published date (oldest first)
   */
  getOldestArticles(articles, count) {
    console.log(`\n🔢 Sorting to find ${count} oldest articles...`);
    
    // Separate articles with and without dates
    const withDates = articles.filter(a => a.publishedDate);
    const withoutDates = articles.filter(a => !a.publishedDate);
    
    console.log(`   Articles with dates: ${withDates.length}`);
    console.log(`   Articles without dates: ${withoutDates.length}`);

    // Sort articles with dates (oldest first)
    withDates.sort((a, b) => new Date(a.publishedDate) - new Date(b.publishedDate));

    // Combine: prioritize articles with dates, then add without dates
    const sorted = [...withDates, ...withoutDates];
    const oldest = sorted.slice(0, count);

    console.log(`✅ Selected ${oldest.length} oldest articles`);
    
    // Display selected articles
    console.log('\n📰 Selected Articles:');
    oldest.forEach((article, index) => {
      const date = article.publishedDate 
        ? new Date(article.publishedDate).toLocaleDateString() 
        : 'No date';
      console.log(`   ${index + 1}. ${article.title.substring(0, 60)}...`);
      console.log(`      Date: ${date} | Author: ${article.author}`);
    });

    return oldest;
  }

  /**
   * Save articles to MongoDB database
   * Uses upsert to prevent duplicates based on URL
   */
  async saveToDatabase(articles) {
    console.log(`\n💾 Saving ${articles.length} articles to database...`);
    
    let savedCount = 0;
    let updatedCount = 0;
    let errorCount = 0;

    for (const articleData of articles) {
      try {
        // Use findOneAndUpdate with upsert for duplicate prevention
        const result = await Article.findOneAndUpdate(
          { url: articleData.url }, // Find by URL
          { 
            ...articleData,
            scrapedAt: new Date() // Update scrape timestamp
          },
          { 
            upsert: true,  // Create if doesn't exist
            new: true,      // Return updated document
            setDefaultsOnInsert: true,
            runValidators: true
          }
        );

        // Check if it was a new insert or update
        const isNew = result.createdAt && 
                      (Date.now() - result.createdAt.getTime() < 1000);
        
        if (isNew) {
          savedCount++;
          console.log(`   ✅ Saved: ${articleData.title.substring(0, 50)}...`);
        } else {
          updatedCount++;
          console.log(`   🔄 Updated: ${articleData.title.substring(0, 50)}...`);
        }

      } catch (error) {
        errorCount++;
        if (error.code === 11000) {
          console.log(`   ⏭️  Skipped (duplicate): ${articleData.title.substring(0, 50)}...`);
        } else {
          console.error(`   ❌ Error saving: ${error.message}`);
        }
      }
    }

    // Summary
    console.log(`\n📊 Database Operation Summary:`);
    console.log(`   ✅ New articles saved: ${savedCount}`);
    console.log(`   🔄 Existing articles updated: ${updatedCount}`);
    console.log(`   ❌ Errors: ${errorCount}`);
    console.log(`   📝 Total processed: ${articles.length}`);

    return { savedCount, updatedCount, errorCount };
  }

  /**
   * Main scraping workflow
   * Orchestrates the entire scraping process
   */
  async scrape() {
    const startTime = Date.now();
    
    try {
      console.log('\n' + '='.repeat(60));
      console.log('🕷️  BEYONDCHATS BLOG SCRAPER');
      console.log('='.repeat(60) + '\n');

      // Step 1: Connect to database
      console.log('📊 Step 1: Connecting to database...');
      await connectDB();

      // Step 2: Initialize browser
      console.log('\n🌐 Step 2: Initializing browser...');
      await this.initBrowser();

      // Step 3: Navigate to last page
      console.log('\n📍 Step 3: Navigating to last page...');
      await this.navigateToLastPage();

      // Step 4: Handle lazy loading
      console.log('\n⏳ Step 4: Loading dynamic content...');
      await this.handleLazyLoading();

      // Step 5: Extract articles
      console.log('\n📖 Step 5: Extracting articles...');
      const allArticles = await this.extractArticles();

      if (allArticles.length === 0) {
        console.log('\n⚠️  No articles found on the page!');
        console.log('💡 This might mean:');
        console.log('   - The page structure has changed');
        console.log('   - The site uses heavy JavaScript rendering');
        console.log('   - The site blocks automated access');
        return { success: false, articles: [] };
      }

      // Step 6: Select oldest articles
      console.log('\n🎯 Step 6: Selecting oldest articles...');
      const oldestArticles = this.getOldestArticles(allArticles, this.articlesToScrape);

      // Step 7: Save to database
      console.log('\n💽 Step 7: Saving to database...');
      const dbResult = await this.saveToDatabase(oldestArticles);

      // Final summary
      const duration = ((Date.now() - startTime) / 1000).toFixed(2);
      console.log('\n' + '='.repeat(60));
      console.log('✅ SCRAPING COMPLETED SUCCESSFULLY');
      console.log('='.repeat(60));
      console.log(`⏱️  Duration: ${duration} seconds`);
      console.log(`📊 Articles found: ${allArticles.length}`);
      console.log(`🎯 Articles saved: ${dbResult.savedCount + dbResult.updatedCount}`);
      console.log('='.repeat(60) + '\n');

      return {
        success: true,
        articles: oldestArticles,
        stats: {
          totalFound: allArticles.length,
          saved: dbResult.savedCount,
          updated: dbResult.updatedCount,
          duration: duration
        }
      };

    } catch (error) {
      console.error('\n❌ SCRAPING FAILED');
      console.error('Error:', error.message);
      console.error('\nStack trace:', error.stack);
      
      return {
        success: false,
        error: error.message,
        articles: []
      };
    } finally {
      // Always close browser
      await this.close();
    }
  }

  /**
   * Close browser and cleanup resources
   */
  async close() {
    if (this.browser) {
      try {
        await this.browser.close();
        console.log('🔒 Browser closed');
      } catch (error) {
        console.error('⚠️  Error closing browser:', error.message);
      }
    }
  }
}

// Allow direct execution: node src/scraper.js
if (require.main === module) {
  const scraper = new BlogScraper();
  
  scraper.scrape()
    .then((result) => {
      if (result.success) {
        console.log('✅ Scraping script completed successfully');
        process.exit(0);
      } else {
        console.error('❌ Scraping script failed');
        process.exit(1);
      }
    })
    .catch((error) => {
      console.error('❌ Fatal error:', error);
      process.exit(1);
    });
}

module.exports = BlogScraper;
