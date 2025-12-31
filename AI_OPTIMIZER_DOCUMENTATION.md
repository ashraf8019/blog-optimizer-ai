# AI Article Optimization System - Complete Documentation

## Overview

This system optimizes blog articles using AI by analyzing top-ranking content from Google search results. It consists of 4 modular components that work together to:

1. Search Google for top-ranking articles on the same topic
2. Scrape and extract clean content from those articles
3. Use LLM AI to rewrite the original article to match the style and quality of top performers
4. Save the optimized version back to the database

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    OPTIMIZATION PIPELINE                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Original Article (from API)                                     │
│           ↓                                                       │
│  [1] Google Search Scraper                                       │
│           → Finds top 2 blog URLs for article topic              │
│           ↓                                                       │
│  [2] Article Content Scraper                                     │
│           → Extracts clean content from those URLs               │
│           ↓                                                       │
│  [3] LLM Content Optimizer                                       │
│           → AI rewrites article based on top performers          │
│           ↓                                                       │
│  [4] Save to Database                                            │
│           → Updates article with optimized content               │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

## Components

### Component 1: Google Search Scraper
**File:** `src/optimizer/googleSearchScraper.js`

**Purpose:** Searches Google for an article title and returns the top 2 blog/article URLs.

**Features:**
- Uses Puppeteer for headless browser automation
- Filters out YouTube, social media, and non-blog content
- Validates URLs contain blog indicators (/blog/, /article/, etc.)
- Rate limiting with exponential backoff
- Retry logic with configurable attempts
- User-agent rotation to avoid detection

**Usage:**
```javascript
const GoogleSearchScraper = require('./optimizer/googleSearchScraper');

const scraper = new GoogleSearchScraper({
  maxRetries: 3,
  retryDelay: 2000,
  timeout: 30000
});

const results = await scraper.search('How to build a REST API', 2);
// Returns: [{ url, title, snippet, domain, foundAt }, ...]
```

**Test:**
```bash
npm run test:search
```

---

### Component 2: Article Content Scraper
**File:** `src/optimizer/articleContentScraper.js`

**Purpose:** Extracts clean article content from URLs using Mozilla's Readability library.

**Features:**
- Uses Puppeteer + JSDOM + Readability for content extraction
- Removes ads, navigation, footers, and comments automatically
- Extracts title, body text, and heading structure
- Validates minimum content length
- Handles different website structures
- Comprehensive error handling

**Usage:**
```javascript
const ArticleContentScraper = require('./optimizer/articleContentScraper');

const scraper = new ArticleContentScraper({
  timeout: 30000,
  maxRetries: 2,
  minContentLength: 500
});

const results = await scraper.scrapeMultiple([
  { url: 'https://example.com/article-1' },
  { url: 'https://example.com/article-2' }
]);

// Returns: [{ 
//   url, title, content, htmlContent, headingStructure,
//   excerpt, byline, wordCount, success
// }, ...]
```

**Test:**
```bash
npm run test:scraper
```

---

### Component 3: LLM Content Optimizer
**File:** `src/optimizer/llmContentOptimizer.js`

**Purpose:** Integrates with LLM APIs to rewrite articles based on top-ranking reference articles.

**Supported Providers:**
1. **OpenAI GPT-4** (Recommended for quality)
   - Model: `gpt-4-turbo-preview`
   - Cost: ~$0.01/1K input + $0.03/1K output tokens
   - Best for: High-quality content, complex topics

2. **Anthropic Claude** (Best for long content)
   - Model: `claude-3-sonnet-20240229`
   - Cost: ~$0.003/1K input + $0.015/1K output tokens
   - Best for: Long-form articles, nuanced writing

3. **Google Gemini** (Free tier available)
   - Model: `gemini-pro`
   - Cost: Free (with limits)
   - Best for: Testing, budget-conscious projects

4. **Groq** (Fast and free)
   - Model: `mixtral-8x7b-32768`
   - Cost: Free
   - Best for: Fast processing, testing

**Features:**
- Multi-provider support with automatic fallback
- Intelligent prompt engineering for optimal results
- Token/cost estimation and optimization
- Rate limiting with exponential backoff
- Comprehensive error handling
- Automatic content truncation if too long

**The Optimization Prompt:**

The LLM receives:
1. **Original Article** - Your article to be optimized
2. **Top 2 Reference Articles** - High-ranking content from Google
3. **Detailed Instructions** - Analyze and match:
   - Writing style and tone
   - Content structure (headings, paragraphs)
   - Formatting patterns (bold, lists, examples)
   - Depth of coverage
   - SEO optimization patterns

**Output Format:**
- Rewritten article in markdown format
- Maintains core message of original
- Matches length and quality of top performers
- Includes citations to reference articles

**Usage:**
```javascript
const LLMContentOptimizer = require('./optimizer/llmContentOptimizer');

const optimizer = new LLMContentOptimizer({
  provider: 'openai', // or 'claude', 'gemini', 'groq'
  openaiApiKey: process.env.OPENAI_API_KEY,
  maxRetries: 3
});

const result = await optimizer.optimizeArticle(
  {
    title: 'Original Article Title',
    content: 'Original article content...'
  },
  [
    { title: 'Reference 1', url: 'https://...', content: '...', wordCount: 1500 },
    { title: 'Reference 2', url: 'https://...', content: '...', wordCount: 1800 }
  ]
);

// Returns: {
//   optimizedContent, optimizedTitle, provider, model,
//   tokensUsed, estimatedCost, references, optimizedAt
// }
```

**Test:**
```bash
npm run test:llm
```

---

### Component 4: Orchestration Script
**File:** `src/optimizer/orchestrator.js`

**Purpose:** Main script that orchestrates the entire optimization pipeline.

**Workflow:**
1. Fetches all articles from your API
2. For each article:
   - Checks if already optimized (optional skip)
   - Searches Google for article title
   - Scrapes top 2 results
   - Sends to LLM for rewriting
   - Saves optimized version via API
   - Logs progress and errors
3. Generates comprehensive summary report

**Features:**
- Sequential processing with configurable delays
- Error recovery (continues on failures)
- Progress tracking and logging
- Detailed summary report (JSON + TXT)
- Resume capability (skip optimized articles)
- Cost tracking and estimation
- File output (saves results locally)

**Usage:**
```javascript
const ArticleOptimizationOrchestrator = require('./optimizer/orchestrator');

const orchestrator = new ArticleOptimizationOrchestrator({
  apiBaseUrl: 'http://localhost:3000',
  llmProvider: 'openai',
  openaiApiKey: process.env.OPENAI_API_KEY,
  delayBetweenArticles: 5000, // 5 seconds
  maxArticles: 10, // Process first 10 only
  skipOptimized: true,
  saveToFile: true,
  outputDir: './optimization-results'
});

await orchestrator.run();
```

**Run from CLI:**
```bash
npm run optimize
```

---

## Installation & Setup

### 1. Install Dependencies

```bash
npm install
```

This installs:
- `axios` - HTTP client for API calls
- `@mozilla/readability` - Content extraction
- `jsdom` - DOM parsing
- `puppeteer` - Browser automation (existing)

### 2. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` and add your API keys:

```env
# Choose your LLM provider
LLM_PROVIDER=openai

# Add API key for your chosen provider
OPENAI_API_KEY=sk-...your-key-here...

# Optional: Add other providers as backup
GROQ_API_KEY=gsk_...your-key...
GEMINI_API_KEY=...your-key...
```

### 3. Get API Keys

**OpenAI (Recommended):**
1. Go to https://platform.openai.com/api-keys
2. Sign up/login
3. Create new API key
4. Copy to `.env`

**Groq (Free, Fast):**
1. Go to https://console.groq.com/
2. Sign up/login
3. Create API key
4. Copy to `.env`

**Google Gemini (Free Tier):**
1. Go to https://makersuite.google.com/app/apikey
2. Sign up/login
3. Create API key
4. Copy to `.env`

**Anthropic Claude:**
1. Go to https://console.anthropic.com/
2. Sign up/login
3. Create API key
4. Copy to `.env`

---

## Usage Guide

### Running the Complete Optimization

**1. Start your API server:**
```bash
npm start
```

**2. In a new terminal, run the optimizer:**
```bash
npm run optimize
```

This will:
- Fetch all articles from `http://localhost:3000/api/articles`
- Process each article through the pipeline
- Save optimized versions to database
- Generate report in `./optimization-results/`

### Testing Individual Components

**Test Google Search:**
```bash
npm run test:search
```

**Test Content Scraper:**
```bash
npm run test:scraper
```

**Test LLM Integration:**
```bash
npm run test:llm
```

### Configuration Options

Edit `.env` to customize behavior:

```env
# Process only first 5 articles
MAX_ARTICLES=5

# Increase delay between articles (avoid rate limits)
DELAY_BETWEEN_ARTICLES=10000  # 10 seconds

# Process all articles, even if already optimized
SKIP_OPTIMIZED=false

# Change output directory
OUTPUT_DIR=./my-results

# Change LLM provider
LLM_PROVIDER=groq  # Free and fast!
```

---

## Output & Results

### Database Updates

Each article is updated with:

```javascript
{
  // Original fields (unchanged)
  title: "Original Title",
  content: "Original content...",
  url: "https://...",
  author: "Author Name",
  
  // New optimization fields
  optimizedContent: "# Optimized Title\n\nOptimized content...",
  optimizedTitle: "Optimized Title",
  optimizationMetadata: {
    provider: "openai",
    model: "gpt-4-turbo-preview",
    tokensUsed: 2543,
    estimatedCost: 0.089,
    references: [
      { title: "Top Article 1", url: "https://..." },
      { title: "Top Article 2", url: "https://..." }
    ],
    optimizedAt: "2025-12-31T10:30:00.000Z"
  }
}
```

### File Outputs

In `./optimization-results/`:

1. **Per-Article Files:**
   - `{articleId}.json` - Complete data (original + optimized + references)
   - `{articleId}.md` - Optimized content in markdown

2. **Summary Report:**
   - `optimization-report.json` - Structured data
   - `optimization-report.txt` - Human-readable summary

**Example Report:**
```
======================================================================
ARTICLE OPTIMIZATION REPORT
======================================================================

SUMMARY:
  Total Articles: 10
  Successful: 8
  Failed: 2
  Skipped: 0
  Success Rate: 80.0%
  Duration: 12.50 minutes

PROCESSED ARTICLES:
  1. How to Build a REST API with Node.js
     Provider: openai (gpt-4-turbo-preview)
     Tokens: 2543
     Cost: $0.0890
     References: 2

  2. Introduction to MongoDB
     Provider: openai (gpt-4-turbo-preview)
     Tokens: 1892
     Cost: $0.0653
     References: 2
  
  ...

ERRORS:
  1. Advanced JavaScript Patterns
     Error: No valid blog results found

CONFIGURATION:
  API Base URL: http://localhost:3000
  LLM Provider: openai
  Delay Between Articles: 5000ms
  Max Articles: 10
```

---

## API Endpoints

The system uses your existing API endpoints:

**Fetch Articles:**
```
GET /api/articles?page=1&limit=100
```

**Update Article:**
```
PUT /api/articles/:id
Body: {
  title, url, content, author, publishedDate, imageUrl,
  optimizedContent, optimizedTitle, optimizationMetadata
}
```

---

## Cost Estimation

### OpenAI GPT-4 (Recommended)
- Average article: ~2,000 tokens input + ~1,500 tokens output
- Cost per article: ~$0.06 - $0.10
- **10 articles ≈ $0.60 - $1.00**

### Anthropic Claude
- Average article: ~2,000 tokens input + ~1,500 tokens output
- Cost per article: ~$0.03 - $0.05
- **10 articles ≈ $0.30 - $0.50**

### Groq / Gemini
- **FREE** (with rate limits)
- Best for testing and development

---

## Best Practices

### 1. Start with Free Providers

Test with Groq or Gemini first:

```env
LLM_PROVIDER=groq
GROQ_API_KEY=your_key_here
MAX_ARTICLES=2  # Test with 2 articles
```

### 2. Use Delays to Avoid Rate Limits

```env
DELAY_BETWEEN_ARTICLES=10000  # 10 seconds
DELAY_AFTER_SEARCH=3000       # 3 seconds
```

### 3. Skip Already Optimized Articles

```env
SKIP_OPTIMIZED=true
```

Saves time and money on subsequent runs.

### 4. Process in Batches

```env
MAX_ARTICLES=5
```

Process 5 at a time, review results, then continue.

### 5. Monitor Costs

Check `optimization-report.json` after each run:

```json
{
  "processedArticles": [
    {
      "title": "...",
      "estimatedCost": 0.089
    }
  ]
}
```

### 6. Save Results to Files

```env
SAVE_TO_FILE=true
OUTPUT_DIR=./results
```

Keeps backup of optimized content.

---

## Troubleshooting

### "No API key provided"

**Solution:** Add API key to `.env`:
```env
OPENAI_API_KEY=sk-your-key-here
```

### "No valid blog results found"

**Cause:** Google search couldn't find relevant blog articles.

**Solutions:**
- Article title may be too generic
- Try manual Google search to verify results exist
- Check if your IP is being rate-limited by Google

### "Content too short (500 chars minimum)"

**Cause:** Scraped content didn't meet minimum length.

**Solutions:**
- Lower minimum in `config.js`:
  ```javascript
  minContentLength: 300
  ```
- Reference URL may have poor content structure

### "Rate limit exceeded"

**Solution:** Increase delays:
```env
DELAY_BETWEEN_ARTICLES=15000  # 15 seconds
```

### "Failed to scrape after 2 attempts"

**Cause:** Website blocking or network issues.

**Solutions:**
- Check if URL is accessible
- Website may have anti-scraping measures
- Increase timeout in `config.js`

---

## Advanced Configuration

### Custom Configuration File

Create `my-config.js`:

```javascript
const ArticleOptimizationOrchestrator = require('./src/optimizer/orchestrator');

const orchestrator = new ArticleOptimizationOrchestrator({
  apiBaseUrl: 'http://localhost:3000',
  llmProvider: 'openai',
  openaiApiKey: process.env.OPENAI_API_KEY,
  
  // Custom delays
  delayBetweenArticles: 8000,
  delayAfterSearch: 3000,
  delayAfterScrape: 1500,
  
  // Custom limits
  maxArticles: 20,
  skipOptimized: true,
  
  // Custom output
  saveToFile: true,
  outputDir: './my-results'
});

orchestrator.run().catch(console.error);
```

Run with:
```bash
node my-config.js
```

### Programmatic Usage

Integrate into your own scripts:

```javascript
const { GoogleSearchScraper, ArticleContentScraper, LLMContentOptimizer } = require('./src/optimizer');

// Use components individually
const searchScraper = new GoogleSearchScraper();
const results = await searchScraper.search('my topic', 2);

// Or use full orchestrator
const orchestrator = new ArticleOptimizationOrchestrator(config);
await orchestrator.run();
```

---

## FAQ

**Q: Which LLM provider should I use?**

A: 
- **Testing:** Groq (free, fast)
- **Production:** OpenAI GPT-4 (best quality)
- **Budget:** Claude or Gemini
- **Long content:** Claude

**Q: How long does it take to optimize one article?**

A: ~20-40 seconds per article:
- Google search: 5-10 seconds
- Content scraping: 5-10 seconds
- LLM optimization: 10-20 seconds

**Q: Can I run multiple instances in parallel?**

A: Not recommended. The orchestrator runs sequentially to avoid:
- Rate limits
- IP blocking
- API throttling

**Q: Will this change my original articles?**

A: No! Original content is preserved. Optimized content is stored in separate fields:
- `optimizedContent`
- `optimizedTitle`
- `optimizationMetadata`

**Q: Can I customize the LLM prompt?**

A: Yes! Edit `src/optimizer/llmContentOptimizer.js`, method `_buildOptimizationPrompt()`.

---

## Scripts Reference

```bash
# Start API server
npm start

# Run complete optimization
npm run optimize

# Test individual components
npm run test:search    # Test Google search
npm run test:scraper   # Test content scraper
npm run test:llm       # Test LLM integration

# Run API tests
npm run test:api

# Run original scraper
npm run scrape
```

---

## File Structure

```
src/
├── optimizer/
│   ├── googleSearchScraper.js      # Component 1
│   ├── articleContentScraper.js    # Component 2
│   ├── llmContentOptimizer.js      # Component 3
│   ├── orchestrator.js             # Component 4
│   └── config.js                   # Configuration
├── models/
│   └── Article.js                  # Updated schema
├── server.js                       # API server
└── ...

optimization-results/                # Output directory
├── {articleId}.json                # Full data
├── {articleId}.md                  # Optimized markdown
├── optimization-report.json        # Summary
└── optimization-report.txt         # Readable summary
```

---

## Support

For issues or questions:
1. Check this documentation
2. Review error messages in console
3. Check `optimization-report.txt` for details
4. Verify API keys are correct
5. Test components individually

---

## Summary

You now have a complete AI-powered article optimization system with:

✅ **4 Modular Components** - Each can be used independently
✅ **Multi-LLM Support** - OpenAI, Claude, Gemini, Groq
✅ **Robust Error Handling** - Retries, fallbacks, recovery
✅ **Cost Optimization** - Token estimation, free options
✅ **Progress Tracking** - Detailed logging and reports
✅ **File Outputs** - JSON + Markdown backups
✅ **Database Integration** - Seamless API updates

**Next Steps:**
1. Install dependencies: `npm install`
2. Add API key to `.env`
3. Start server: `npm start`
4. Run optimizer: `npm run optimize`
5. Review results in `./optimization-results/`

Happy optimizing! 🚀
