/**
 * COMPONENT 3: LLM INTEGRATION FOR CONTENT OPTIMIZATION
 * 
 * This module integrates with various LLM APIs to rewrite articles based on
 * top-ranking reference articles from Google search results.
 * 
 * Supported LLM Providers:
 * - OpenAI GPT-4 (recommended for quality)
 * - Anthropic Claude (excellent for long content)
 * - Google Gemini (free tier available)
 * - Groq (fast and free)
 * 
 * Features:
 * - Multi-provider support with automatic fallback
 * - Token/cost optimization
 * - Rate limiting with exponential backoff
 * - Comprehensive error handling
 * - Progress tracking
 */

const axios = require('axios');

class LLMContentOptimizer {
  constructor(options = {}) {
    // API configuration
    this.providers = {
      openai: {
        apiKey: options.openaiApiKey || process.env.OPENAI_API_KEY,
        model: options.openaiModel || 'gpt-4-turbo-preview',
        endpoint: 'https://api.openai.com/v1/chat/completions',
        maxTokens: 4096,
        costPer1kTokens: { input: 0.01, output: 0.03 }
      },
      claude: {
        apiKey: options.claudeApiKey || process.env.CLAUDE_API_KEY,
        model: options.claudeModel || 'claude-3-sonnet-20240229',
        endpoint: 'https://api.anthropic.com/v1/messages',
        maxTokens: 4096,
        costPer1kTokens: { input: 0.003, output: 0.015 }
      },
      gemini: {
        apiKey: options.geminiApiKey || process.env.GEMINI_API_KEY,
        model: options.geminiModel || 'gemini-pro',
        endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent',
        maxTokens: 2048,
        costPer1kTokens: { input: 0, output: 0 } // Free tier
      },
      groq: {
        apiKey: options.groqApiKey || process.env.GROQ_API_KEY,
        model: options.groqModel || 'mixtral-8x7b-32768',
        endpoint: 'https://api.groq.com/openai/v1/chat/completions',
        maxTokens: 4096,
        costPer1kTokens: { input: 0, output: 0 } // Free
      }
    };

    // Primary provider to use
    this.primaryProvider = options.provider || 'openai';
    
    // Rate limiting
    this.maxRetries = options.maxRetries || 3;
    this.retryDelay = options.retryDelay || 2000;
    this.requestsPerMinute = options.requestsPerMinute || 10;
    this.lastRequestTime = 0;
    
    // Token optimization
    this.maxInputTokens = options.maxInputTokens || 12000; // Leave room for response
  }

  /**
   * Main method to optimize article content
   * @param {Object} originalArticle - The original article to optimize
   * @param {Array} referenceArticles - Top-ranking articles from Google
   * @returns {Promise<Object>} Optimized article with metadata
   */
  async optimizeArticle(originalArticle, referenceArticles) {
    console.log(`[LLMContentOptimizer] Optimizing article: "${originalArticle.title}"`);
    console.log(`[LLMContentOptimizer] Using ${referenceArticles.length} reference articles`);
    
    // Validate inputs
    if (!originalArticle || !originalArticle.title || !originalArticle.content) {
      throw new Error('Original article must have title and content');
    }
    
    if (!referenceArticles || referenceArticles.length === 0) {
      throw new Error('At least one reference article is required');
    }
    
    // Build the optimization prompt
    const prompt = this._buildOptimizationPrompt(originalArticle, referenceArticles);
    
    // Estimate token count
    const estimatedTokens = this._estimateTokens(prompt);
    console.log(`[LLMContentOptimizer] Estimated input tokens: ${estimatedTokens}`);
    
    if (estimatedTokens > this.maxInputTokens) {
      console.warn(`[LLMContentOptimizer] Input too long, truncating reference articles...`);
      // Truncate reference articles if needed
      referenceArticles = this._truncateReferenceArticles(referenceArticles, estimatedTokens);
    }
    
    // Call LLM with retry logic
    const result = await this._callLLMWithRetry(prompt);
    
    return {
      optimizedContent: result.content,
      originalTitle: originalArticle.title,
      optimizedTitle: this._extractTitle(result.content) || originalArticle.title,
      provider: result.provider,
      model: result.model,
      tokensUsed: result.tokensUsed,
      estimatedCost: result.estimatedCost,
      references: referenceArticles.map(ref => ({
        title: ref.title,
        url: ref.url
      })),
      optimizedAt: new Date().toISOString()
    };
  }

  /**
   * Builds the optimization prompt for the LLM
   * @private
   */
  _buildOptimizationPrompt(originalArticle, referenceArticles) {
    const prompt = `You are an expert content writer and SEO specialist. Your task is to rewrite an article to make it more engaging, SEO-friendly, and competitive with top-ranking articles.

ORIGINAL ARTICLE:
Title: ${originalArticle.title}
Content:
${originalArticle.content}

---

TOP-RANKING REFERENCE ARTICLES:

${referenceArticles.map((ref, index) => `
REFERENCE ARTICLE ${index + 1}:
Title: ${ref.title}
URL: ${ref.url}
Content:
${ref.content || ref.excerpt || 'Content not available'}
`).join('\n---\n')}

---

YOUR TASK:
Analyze the two reference articles above (which rank highly on Google for similar topics) and rewrite the original article to match their:

1. **Writing Style and Tone**: Match the formality, voice, and engagement level
2. **Content Structure**: Use similar heading hierarchy (H2, H3, etc.), paragraph length, and section organization
3. **Formatting Patterns**: Include bold text for emphasis, bullet points, numbered lists, and examples where appropriate
4. **Depth of Coverage**: Match or exceed the comprehensiveness of the reference articles
5. **SEO Optimization**: Incorporate relevant keywords naturally, use semantic variations, and optimize headings

IMPORTANT RULES:
✓ Keep the core message and key points of the original article
✓ Make the content more engaging and easier to read
✓ Use clear, concise language with active voice
✓ Add practical examples or use cases where relevant
✓ Include actionable takeaways
✓ Match the length and depth of the reference articles (aim for ${referenceArticles[0]?.wordCount || 1500}+ words)
✓ Use markdown formatting (headers, bold, lists, etc.)
✓ Create compelling, keyword-rich headings
✗ Do not plagiarize or copy text from reference articles
✗ Do not add false information or unsupported claims
✗ Do not change the fundamental topic or purpose

OUTPUT FORMAT:
Return ONLY the rewritten article in markdown format, structured as:

# [Optimized Title]

[Introduction paragraph]

## [First Main Section]
[Content...]

## [Second Main Section]
[Content...]

[Continue with remaining sections...]

## Conclusion
[Concluding thoughts...]

---
**References:**
1. [${referenceArticles[0]?.title || 'Reference Article 1'}](${referenceArticles[0]?.url || '#'})
${referenceArticles[1] ? `2. [${referenceArticles[1].title || 'Reference Article 2'}](${referenceArticles[1].url || '#'})` : ''}
---

Begin the rewritten article now:`;

    return prompt;
  }

  /**
   * Calls LLM API with retry logic and provider fallback
   * @private
   */
  async _callLLMWithRetry(prompt) {
    let attempt = 0;
    let lastError = null;
    const providers = [this.primaryProvider, 'groq', 'gemini', 'claude', 'openai'];
    const uniqueProviders = [...new Set(providers)];

    for (const provider of uniqueProviders) {
      if (!this.providers[provider].apiKey) {
        console.log(`[LLMContentOptimizer] Skipping ${provider} - no API key`);
        continue;
      }

      attempt = 0;
      while (attempt < this.maxRetries) {
        try {
          console.log(`[LLMContentOptimizer] Calling ${provider} (attempt ${attempt + 1}/${this.maxRetries})...`);
          
          // Rate limiting
          await this._rateLimitDelay();
          
          const result = await this._callProvider(provider, prompt);
          
          console.log(`[LLMContentOptimizer] ✓ Success with ${provider}`);
          return result;
          
        } catch (error) {
          lastError = error;
          attempt++;
          
          console.error(`[LLMContentOptimizer] ${provider} attempt ${attempt} failed:`, error.message);
          
          if (attempt < this.maxRetries) {
            const delay = this.retryDelay * Math.pow(2, attempt - 1);
            console.log(`[LLMContentOptimizer] Retrying in ${delay}ms...`);
            await this._sleep(delay);
          }
        }
      }
      
      console.log(`[LLMContentOptimizer] ${provider} failed after ${this.maxRetries} attempts, trying next provider...`);
    }
    
    throw new Error(`All LLM providers failed. Last error: ${lastError?.message}`);
  }

  /**
   * Calls specific LLM provider
   * @private
   */
  async _callProvider(provider, prompt) {
    const config = this.providers[provider];
    
    switch (provider) {
      case 'openai':
      case 'groq':
        return await this._callOpenAICompatible(provider, prompt);
      case 'claude':
        return await this._callClaude(prompt);
      case 'gemini':
        return await this._callGemini(prompt);
      default:
        throw new Error(`Unknown provider: ${provider}`);
    }
  }

  /**
   * Calls OpenAI or OpenAI-compatible API (Groq)
   * @private
   */
  async _callOpenAICompatible(provider, prompt) {
    const config = this.providers[provider];
    
    const response = await axios.post(
      config.endpoint,
      {
        model: config.model,
        messages: [
          {
            role: 'system',
            content: 'You are an expert content writer and SEO specialist focused on creating high-quality, engaging articles.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: config.maxTokens,
        temperature: 0.7
      },
      {
        headers: {
          'Authorization': `Bearer ${config.apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 120000 // 2 minutes
      }
    );
    
    const content = response.data.choices[0].message.content;
    const tokensUsed = response.data.usage?.total_tokens || 0;
    const estimatedCost = this._calculateCost(
      provider,
      response.data.usage?.prompt_tokens || 0,
      response.data.usage?.completion_tokens || 0
    );
    
    return {
      content,
      provider,
      model: config.model,
      tokensUsed,
      estimatedCost
    };
  }

  /**
   * Calls Anthropic Claude API
   * @private
   */
  async _callClaude(prompt) {
    const config = this.providers.claude;
    
    const response = await axios.post(
      config.endpoint,
      {
        model: config.model,
        max_tokens: config.maxTokens,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      },
      {
        headers: {
          'x-api-key': config.apiKey,
          'anthropic-version': '2023-06-01',
          'Content-Type': 'application/json'
        },
        timeout: 120000
      }
    );
    
    const content = response.data.content[0].text;
    const tokensUsed = response.data.usage?.input_tokens + response.data.usage?.output_tokens || 0;
    const estimatedCost = this._calculateCost(
      'claude',
      response.data.usage?.input_tokens || 0,
      response.data.usage?.output_tokens || 0
    );
    
    return {
      content,
      provider: 'claude',
      model: config.model,
      tokensUsed,
      estimatedCost
    };
  }

  /**
   * Calls Google Gemini API
   * @private
   */
  async _callGemini(prompt) {
    const config = this.providers.gemini;
    const url = `${config.endpoint}?key=${config.apiKey}`;
    
    const response = await axios.post(
      url,
      {
        contents: [
          {
            parts: [
              {
                text: prompt
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: config.maxTokens
        }
      },
      {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 120000
      }
    );
    
    const content = response.data.candidates[0].content.parts[0].text;
    const tokensUsed = response.data.usageMetadata?.totalTokenCount || 0;
    
    return {
      content,
      provider: 'gemini',
      model: config.model,
      tokensUsed,
      estimatedCost: 0 // Free tier
    };
  }

  /**
   * Calculates estimated cost based on token usage
   * @private
   */
  _calculateCost(provider, inputTokens, outputTokens) {
    const pricing = this.providers[provider].costPer1kTokens;
    const inputCost = (inputTokens / 1000) * pricing.input;
    const outputCost = (outputTokens / 1000) * pricing.output;
    return inputCost + outputCost;
  }

  /**
   * Estimates token count (rough approximation: 1 token ≈ 4 characters)
   * @private
   */
  _estimateTokens(text) {
    return Math.ceil(text.length / 4);
  }

  /**
   * Truncates reference articles to fit within token limit
   * @private
   */
  _truncateReferenceArticles(articles, currentTokens) {
    const targetTokens = this.maxInputTokens * 0.7; // Use 70% for references
    const tokensPerArticle = Math.floor(targetTokens / articles.length);
    const charsPerArticle = tokensPerArticle * 4;
    
    return articles.map(article => ({
      ...article,
      content: article.content ? article.content.substring(0, charsPerArticle) : article.excerpt
    }));
  }

  /**
   * Extracts title from markdown content
   * @private
   */
  _extractTitle(content) {
    const match = content.match(/^#\s+(.+)$/m);
    return match ? match[1].trim() : null;
  }

  /**
   * Rate limiting delay
   * @private
   */
  async _rateLimitDelay() {
    const minDelay = (60 * 1000) / this.requestsPerMinute;
    const timeSinceLastRequest = Date.now() - this.lastRequestTime;
    
    if (timeSinceLastRequest < minDelay) {
      const delay = minDelay - timeSinceLastRequest;
      await this._sleep(delay);
    }
    
    this.lastRequestTime = Date.now();
  }

  /**
   * Sleep utility
   * @private
   */
  _sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get provider configuration for display
   */
  getProviderInfo() {
    return Object.entries(this.providers).map(([name, config]) => ({
      name,
      model: config.model,
      hasApiKey: !!config.apiKey,
      maxTokens: config.maxTokens,
      costPer1kTokens: config.costPer1kTokens
    }));
  }
}

// Export the class
module.exports = LLMContentOptimizer;

// Example usage (for testing)
if (require.main === module) {
  (async () => {
    try {
      const optimizer = new LLMContentOptimizer({
        provider: 'groq', // Start with free Groq for testing
        maxRetries: 2
      });
      
      console.log('Provider Configuration:');
      optimizer.getProviderInfo().forEach(info => {
        console.log(`  ${info.name}: ${info.hasApiKey ? '✓' : '✗'} API key | Model: ${info.model}`);
      });
      
      // Test data
      const originalArticle = {
        title: 'Introduction to Node.js',
        content: 'Node.js is a JavaScript runtime built on Chrome\'s V8 engine. It allows developers to run JavaScript on the server side.'
      };
      
      const referenceArticles = [
        {
          title: 'Complete Node.js Guide',
          url: 'https://example.com/nodejs-guide',
          content: 'Node.js revolutionizes server-side development...',
          wordCount: 1500
        }
      ];
      
      console.log('\nTesting LLM optimization...');
      const result = await optimizer.optimizeArticle(originalArticle, referenceArticles);
      
      console.log('\n=== OPTIMIZATION RESULT ===');
      console.log(`Provider: ${result.provider}`);
      console.log(`Model: ${result.model}`);
      console.log(`Tokens Used: ${result.tokensUsed}`);
      console.log(`Estimated Cost: $${result.estimatedCost.toFixed(4)}`);
      console.log(`\nOptimized Content (first 500 chars):\n${result.optimizedContent.substring(0, 500)}...`);
      
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  })();
}
