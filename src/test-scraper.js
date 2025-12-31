/**
 * Test Script - Quick validation of scraper functionality
 * Run this to test the scraper without running the full API server
 */

const BlogScraper = require('./scraper');

console.log('🧪 Testing BeyondChats Blog Scraper...\n');

async function test() {
  const scraper = new BlogScraper();
  
  try {
    const result = await scraper.scrape();
    
    if (result.success) {
      console.log('\n✅ TEST PASSED');
      console.log('\nScraped Articles:');
      result.articles.forEach((article, index) => {
        console.log(`\n${index + 1}. ${article.title}`);
        console.log(`   Author: ${article.author}`);
        console.log(`   Date: ${article.publishedDate || 'N/A'}`);
        console.log(`   URL: ${article.url}`);
      });
    } else {
      console.log('\n❌ TEST FAILED');
      console.log('Error:', result.error);
    }
  } catch (error) {
    console.log('\n❌ TEST FAILED WITH EXCEPTION');
    console.error(error);
  }
}

test();
