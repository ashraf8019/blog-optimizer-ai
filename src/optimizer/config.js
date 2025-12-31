/**
 * CONFIGURATION FILE FOR ARTICLE OPTIMIZER
 * 
 * This file contains default configuration settings for the article optimization system.
 * You can override these settings via environment variables or by passing options
 * when creating the orchestrator.
 */

module.exports = {
  // API Configuration
  api: {
    baseUrl: process.env.API_BASE_URL || 'http://localhost:3000',
    timeout: 30000 // 30 seconds
  },

  // LLM Provider Configuration
  llm: {
    // Primary provider to use (openai, claude, gemini, groq)
    provider: process.env.LLM_PROVIDER || 'openai',
    
    // API Keys
    openaiApiKey: process.env.OPENAI_API_KEY,
    claudeApiKey: process.env.CLAUDE_API_KEY,
    geminiApiKey: process.env.GEMINI_API_KEY,
    groqApiKey: process.env.GROQ_API_KEY,
    
    // Model Selection
    openaiModel: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',
    claudeModel: process.env.CLAUDE_MODEL || 'claude-3-sonnet-20240229',
    geminiModel: process.env.GEMINI_MODEL || 'gemini-pro',
    groqModel: process.env.GROQ_MODEL || 'mixtral-8x7b-32768',
    
    // Rate Limiting
    maxRetries: 3,
    retryDelay: 2000, // ms
    requestsPerMinute: 10,
    
    // Token Limits
    maxInputTokens: 12000
  },

  // Google Search Configuration
  search: {
    maxResults: 2, // Top N results to scrape
    maxRetries: 3,
    retryDelay: 2000,
    timeout: 30000,
    
    // Domains to exclude
    excludedDomains: [
      'youtube.com',
      'youtu.be',
      'facebook.com',
      'twitter.com',
      'x.com',
      'instagram.com',
      'linkedin.com',
      'pinterest.com',
      'reddit.com',
      'tiktok.com'
    ]
  },

  // Content Scraping Configuration
  scraping: {
    timeout: 30000,
    maxRetries: 2,
    retryDelay: 1000,
    minContentLength: 500 // Minimum chars to consider valid
  },

  // Orchestration Configuration
  orchestration: {
    // Processing delays
    delayBetweenArticles: parseInt(process.env.DELAY_BETWEEN_ARTICLES) || 5000, // 5 seconds
    delayAfterSearch: parseInt(process.env.DELAY_AFTER_SEARCH) || 2000, // 2 seconds
    delayAfterScrape: parseInt(process.env.DELAY_AFTER_SCRAPE) || 1000, // 1 second
    
    // Processing limits
    maxArticles: process.env.MAX_ARTICLES ? parseInt(process.env.MAX_ARTICLES) : null,
    
    // Behavior
    skipOptimized: process.env.SKIP_OPTIMIZED !== 'false', // Skip already optimized articles
    continueOnError: true, // Continue processing even if one article fails
    
    // Output
    saveToFile: process.env.SAVE_TO_FILE !== 'false',
    outputDir: process.env.OUTPUT_DIR || './optimization-results',
    
    // Logging
    verbose: process.env.VERBOSE === 'true',
    logLevel: process.env.LOG_LEVEL || 'info' // debug, info, warn, error
  },

  // Cost Tracking
  cost: {
    // Cost per 1K tokens (USD)
    openai: {
      input: 0.01,
      output: 0.03
    },
    claude: {
      input: 0.003,
      output: 0.015
    },
    gemini: {
      input: 0,
      output: 0
    },
    groq: {
      input: 0,
      output: 0
    }
  }
};
