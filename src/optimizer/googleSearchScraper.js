/**
 * COMPONENT 1: GOOGLE SEARCH SCRAPER
 * 
 * This module searches Google for a given article title and returns
 * the top 2 blog/article URLs from search results.
 * 
 * Features:
 * - Filters out YouTube, social media, and non-blog content
 * - Handles rate limiting with exponential backoff
 * - Comprehensive error handling
 * - User-agent rotation to avoid detection
 */

const puppeteer = require('puppeteer');

class GoogleSearchScraper {
  constructor(options = {}) {
    this.maxRetries = options.maxRetries || 3;
    this.retryDelay = options.retryDelay || 2000; // ms
    this.timeout = options.timeout || 30000; // 30 seconds
    
    // Domains to exclude (YouTube, social media, etc.)
    this.excludedDomains = [
      'youtube.com',
      'youtu.be',
      'facebook.com',
      'twitter.com',
      'x.com',
      'instagram.com',
      'linkedin.com',
      'pinterest.com',
      'reddit.com',
      'tiktok.com',
      'snapchat.com'
    ];
    
    // Keywords that indicate blog/article content
    this.blogIndicators = [
      '/blog/',
      '/article/',
      '/post/',
      '/news/',
      '/insights/',
      '/resources/',
      '/guides/',
      '/tutorials/'
    ];
    
    // User agents for rotation
    this.userAgents = [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15'
    ];
  }

  /**
   * Main method to search Google and return top blog URLs
   * @param {string} query - The article title or search query
   * @param {number} maxResults - Maximum number of results to return (default: 2)
   * @returns {Promise<Array>} Array of blog URLs with metadata
   */
  async search(query, maxResults = 2) {
    console.log(`[GoogleSearchScraper] Searching for: "${query}"`);
    
    let attempt = 0;
    let lastError = null;

    while (attempt < this.maxRetries) {
      try {
        const results = await this._performSearch(query, maxResults);
        
        if (results.length === 0) {
          throw new Error('No valid blog results found');
        }
        
        console.log(`[GoogleSearchScraper] Found ${results.length} valid blog URLs`);
        return results;
        
      } catch (error) {
        lastError = error;
        attempt++;
        
        console.error(`[GoogleSearchScraper] Attempt ${attempt}/${this.maxRetries} failed:`, error.message);
        
        if (attempt < this.maxRetries) {
          const delay = this.retryDelay * Math.pow(2, attempt - 1); // Exponential backoff
          console.log(`[GoogleSearchScraper] Retrying in ${delay}ms...`);
          await this._sleep(delay);
        }
      }
    }
    
    throw new Error(`Failed to search Google after ${this.maxRetries} attempts: ${lastError.message}`);
  }

  /**
   * Performs the actual Google search using Puppeteer
   * @private
   */
  async _performSearch(query, maxResults) {
    const browser = await puppeteer.launch({
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu',
        '--window-size=1920x1080'
      ]
    });

    let page;
    try {
      page = await browser.newPage();
      
      // Set random user agent
      const userAgent = this.userAgents[Math.floor(Math.random() * this.userAgents.length)];
      await page.setUserAgent(userAgent);
      
      // Set viewport
      await page.setViewport({ width: 1920, height: 1080 });
      
      // Build Google search URL
      const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}&num=20`;
      
      console.log(`[GoogleSearchScraper] Navigating to Google...`);
      await page.goto(searchUrl, { 
        waitUntil: 'networkidle2', 
        timeout: this.timeout 
      });
      
      // Wait for search results
      await page.waitForSelector('div#search', { timeout: this.timeout });
      
      // Extract search results
      const searchResults = await page.evaluate(() => {
        const results = [];
        
        // Try multiple selectors for search results
        const resultElements = document.querySelectorAll('div.g, div[data-sokoban-container]');
        
        resultElements.forEach(element => {
          const linkElement = element.querySelector('a[href]');
          const titleElement = element.querySelector('h3');
          const snippetElement = element.querySelector('div[style*="-webkit-line-clamp"]') || 
                                 element.querySelector('.VwiC3b') ||
                                 element.querySelector('[data-snf]');
          
          if (linkElement && titleElement) {
            const url = linkElement.href;
            const title = titleElement.innerText;
            const snippet = snippetElement ? snippetElement.innerText : '';
            
            // Basic filtering
            if (url && url.startsWith('http') && !url.includes('google.com')) {
              results.push({ url, title, snippet });
            }
          }
        });
        
        return results;
      });
      
      console.log(`[GoogleSearchScraper] Extracted ${searchResults.length} raw results`);
      
      // Filter and validate results
      const validResults = this._filterResults(searchResults);
      
      // Return only the requested number of results
      return validResults.slice(0, maxResults);
      
    } finally {
      if (page) await page.close();
      await browser.close();
    }
  }

  /**
   * Filters search results to include only blog/article content
   * @private
   */
  _filterResults(results) {
    const validResults = [];
    
    for (const result of results) {
      const { url, title, snippet } = result;
      
      try {
        const urlObj = new URL(url);
        const hostname = urlObj.hostname.toLowerCase();
        const pathname = urlObj.pathname.toLowerCase();
        
        // Check if domain is excluded
        const isExcluded = this.excludedDomains.some(domain => 
          hostname.includes(domain)
        );
        
        if (isExcluded) {
          console.log(`[GoogleSearchScraper] Excluded (blocked domain): ${hostname}`);
          continue;
        }
        
        // Check if URL contains blog indicators
        const hasBlogIndicator = this.blogIndicators.some(indicator => 
          pathname.includes(indicator) || hostname.includes('blog')
        );
        
        // Check if it looks like an article (has reasonable path length)
        const hasArticlePath = pathname.length > 5 && pathname !== '/';
        
        // Check content indicators in title/snippet
        const contentIndicators = ['how to', 'guide', 'tutorial', 'tips', 'best', 'top', 'what is', 'why'];
        const hasContentIndicator = contentIndicators.some(indicator => 
          title.toLowerCase().includes(indicator) || snippet.toLowerCase().includes(indicator)
        );
        
        // Accept if it has blog indicator OR (has article path AND content indicator)
        if (hasBlogIndicator || (hasArticlePath && (hasContentIndicator || pathname.split('/').length >= 3))) {
          validResults.push({
            url: url,
            title: title,
            snippet: snippet,
            domain: hostname,
            foundAt: new Date().toISOString()
          });
          console.log(`[GoogleSearchScraper] ✓ Valid: ${hostname}${pathname}`);
        } else {
          console.log(`[GoogleSearchScraper] Excluded (not blog content): ${hostname}${pathname}`);
        }
        
      } catch (error) {
        console.error(`[GoogleSearchScraper] Error parsing URL ${url}:`, error.message);
      }
    }
    
    return validResults;
  }

  /**
   * Sleep utility for delays
   * @private
   */
  _sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Export the class
module.exports = GoogleSearchScraper;

// Example usage (for testing)
if (require.main === module) {
  (async () => {
    try {
      const scraper = new GoogleSearchScraper({
        maxRetries: 3,
        retryDelay: 2000,
        timeout: 30000
      });
      
      const query = 'How to build a REST API with Node.js';
      const results = await scraper.search(query, 2);
      
      console.log('\n=== SEARCH RESULTS ===\n');
      results.forEach((result, index) => {
        console.log(`${index + 1}. ${result.title}`);
        console.log(`   URL: ${result.url}`);
        console.log(`   Domain: ${result.domain}`);
        console.log(`   Snippet: ${result.snippet.substring(0, 150)}...`);
        console.log('');
      });
      
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  })();
}
