/**
 * Express Server with Complete RESTful CRUD API
 * 
 * CRUD ENDPOINTS:
 * ===============
 * GET    /                         - API documentation
 * GET    /api/articles             - Get all articles (with pagination, filtering, search)
 * GET    /api/articles/search      - Search articles
 * GET    /api/articles/oldest      - Get oldest articles
 * GET    /api/articles/:id         - Get single article by ID
 * POST   /api/articles             - Create new article
 * PUT    /api/articles/:id         - Update article (returns original + updated)
 * DELETE /api/articles/:id         - Delete article
 * POST   /api/scrape               - Trigger web scraping
 * 
 * Features:
 * =========
 * - Full CRUD operations with proper HTTP status codes
 * - Pagination support (page, limit)
 * - Filtering by date range and author
 * - Search functionality (title, content, author)
 * - Input validation middleware
 * - Centralized error handling
 * - CORS enabled for frontend integration
 * - Request logging
 */

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
const Article = require('./models/Article');
const BlogScraper = require('./scraper');
const { 
  validateArticle, 
  validateObjectId, 
  validateQueryParams 
} = require('./middleware/validation');
const { 
  ApiError, 
  notFoundHandler, 
  errorHandler, 
  asyncHandler 
} = require('./middleware/errorHandler');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// ==================== MIDDLEWARE ====================

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
});

// Connect to Database
connectDB();

// ==================== ROUTES ====================

/**
 * Root endpoint - API documentation
 * GET /
 */
app.get('/', (req, res) => {
  res.json({
    name: 'BeyondChats Blog Scraper API',
    version: '2.0.0',
    description: 'RESTful API for managing blog articles with CRUD operations',
    documentation: {
      endpoints: {
        'GET /': 'API documentation (this page)',
        'GET /api/articles': 'Get all articles (supports pagination, filtering, search)',
        'GET /api/articles/search?q=term': 'Search articles',
        'GET /api/articles/oldest': 'Get oldest articles',
        'GET /api/articles/:id': 'Get single article by ID',
        'POST /api/articles': 'Create new article',
        'PUT /api/articles/:id': 'Update article',
        'DELETE /api/articles/:id': 'Delete article',
        'POST /api/scrape': 'Trigger web scraping'
      },
      queryParameters: {
        'page': 'Page number (default: 1)',
        'limit': 'Items per page (default: 10, max: 100)',
        'sort': 'Sort field (e.g., -publishedDate, title)',
        'search': 'Search term (searches title, content)',
        'author': 'Filter by author name',
        'dateFrom': 'Filter articles from date (ISO format)',
        'dateTo': 'Filter articles until date (ISO format)'
      },
      examples: [
        '/api/articles?page=2&limit=20',
        '/api/articles?author=John&sort=-publishedDate',
        '/api/articles?search=blockchain&dateFrom=2024-01-01',
        '/api/articles/search?q=technology'
      ]
    },
    status: 'running',
    timestamp: new Date().toISOString()
  });
});

/**
 * GET /api/articles - Get all articles with pagination, filtering, and search
 * 
 * Query Parameters:
 * - page: Page number (default: 1)
 * - limit: Items per page (default: 10, max: 100)
 * - sort: Sort field (default: -createdAt)
 * - search: Search term (searches in title and content)
 * - author: Filter by author
 * - dateFrom: Filter from date (ISO format)
 * - dateTo: Filter to date (ISO format)
 */
app.get('/api/articles', validateQueryParams, asyncHandler(async (req, res) => {
  const options = {
    page: req.query.page,
    limit: req.query.limit,
    sort: req.query.sort,
    search: req.query.search,
    author: req.query.author,
    dateFrom: req.query.dateFrom,
    dateTo: req.query.dateTo
  };

  const result = await Article.paginate(options);

  res.json({
    success: true,
    data: result.articles,
    pagination: result.pagination,
    filters: {
      search: options.search || null,
      author: options.author || null,
      dateRange: {
        from: options.dateFrom || null,
        to: options.dateTo || null
      }
    }
  });
}));

/**
 * GET /api/articles/search - Search articles
 * 
 * Query Parameters:
 * - q: Search query (required)
 */
app.get('/api/articles/search', asyncHandler(async (req, res) => {
  const { q } = req.query;

  if (!q) {
    throw new ApiError(400, 'Search query (q) is required');
  }

  const articles = await Article.searchArticles(q);

  res.json({
    success: true,
    count: articles.length,
    searchTerm: q,
    data: articles
  });
}));

/**
 * GET /api/articles/oldest - Get oldest articles
 * 
 * Query Parameters:
 * - limit: Number of articles (default: 5, max: 50)
 */
app.get('/api/articles/oldest', asyncHandler(async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 5, 50);
  const articles = await Article.findOldest(limit);

  res.json({
    success: true,
    count: articles.length,
    data: articles
  });
}));

/**
 * GET /api/articles/:id - Get single article by ID
 */
app.get('/api/articles/:id', validateObjectId, asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id);

  if (!article) {
    throw new ApiError(404, 'Article not found', {
      id: req.params.id,
      message: 'No article exists with this ID'
    });
  }

  res.json({
    success: true,
    data: article
  });
}));

/**
 * POST /api/articles - Create new article
 * 
 * Request Body:
 * - title: string (required, 3-500 chars)
 * - url: string (required, valid URL)
 * - content: string (optional)
 * - author: string (optional)
 * - publishedDate: date (optional)
 * - imageUrl: string (optional, valid URL)
 */
app.post('/api/articles', validateArticle, asyncHandler(async (req, res) => {
  const { title, url, content, author, publishedDate, imageUrl } = req.body;

  // Check if article with same URL already exists
  const existingArticle = await Article.findOne({ url });
  if (existingArticle) {
    throw new ApiError(409, 'Article with this URL already exists', {
      existingArticle: {
        id: existingArticle._id,
        title: existingArticle.title,
        url: existingArticle.url
      }
    });
  }

  const article = await Article.create({
    title,
    url,
    content,
    author,
    publishedDate: publishedDate ? new Date(publishedDate) : null,
    imageUrl,
    scrapedAt: new Date()
  });

  res.status(201).json({
    success: true,
    message: 'Article created successfully',
    data: article
  });
}));

/**
 * PUT /api/articles/:id - Update article
 * Returns both original and updated versions
 * 
 * Request Body: (all fields optional)
 * - title: string
 * - url: string
 * - content: string
 * - author: string
 * - publishedDate: date
 * - imageUrl: string
 */
app.put('/api/articles/:id', 
  validateObjectId, 
  validateArticle, 
  asyncHandler(async (req, res) => {
    const { title, url, content, author, publishedDate, imageUrl } = req.body;

    // Find original article
    const originalArticle = await Article.findById(req.params.id);
    
    if (!originalArticle) {
      throw new ApiError(404, 'Article not found', {
        id: req.params.id
      });
    }

    // If URL is being changed, check it doesn't conflict with another article
    if (url && url !== originalArticle.url) {
      const conflictingArticle = await Article.findOne({ url });
      if (conflictingArticle) {
        throw new ApiError(409, 'Another article with this URL already exists', {
          conflictingArticle: {
            id: conflictingArticle._id,
            title: conflictingArticle.title
          }
        });
      }
    }

    // Prepare update data
    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (url !== undefined) updateData.url = url;
    if (content !== undefined) updateData.content = content;
    if (author !== undefined) updateData.author = author;
    if (publishedDate !== undefined) {
      updateData.publishedDate = publishedDate ? new Date(publishedDate) : null;
    }
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl;

    // Update article
    const updatedArticle = await Article.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Article updated successfully',
      data: {
        original: originalArticle,
        updated: updatedArticle,
        changes: Object.keys(updateData)
      }
    });
  })
);

/**
 * DELETE /api/articles/:id - Delete article
 */
app.delete('/api/articles/:id', validateObjectId, asyncHandler(async (req, res) => {
  const article = await Article.findByIdAndDelete(req.params.id);

  if (!article) {
    throw new ApiError(404, 'Article not found', {
      id: req.params.id
    });
  }

  res.json({
    success: true,
    message: 'Article deleted successfully',
    data: article
  });
}));

/**
 * POST /api/scrape - Trigger web scraping
 * This is a long-running operation
 */
app.post('/api/scrape', asyncHandler(async (req, res) => {
  console.log('\n🚀 Scraping triggered via API...');

  const scraper = new BlogScraper();
  const result = await scraper.scrape();

  if (result.success) {
    res.json({
      success: true,
      message: 'Scraping completed successfully',
      stats: result.stats,
      articles: result.articles
    });
  } else {
    throw new ApiError(500, 'Scraping failed', {
      error: result.error
    });
  }
}));

// ==================== ERROR HANDLING ====================

// 404 handler for undefined routes
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// ==================== START SERVER ====================

app.listen(PORT, () => {
  console.log('\n' + '='.repeat(70));
  console.log('🚀 BeyondChats Blog Scraper API Server v2.0');
  console.log('='.repeat(70));
  console.log(`📡 Server: http://localhost:${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📊 Database: ${process.env.MONGODB_URI}`);
  console.log('\n📚 CRUD Endpoints:');
  console.log(`   GET    http://localhost:${PORT}/`);
  console.log(`   GET    http://localhost:${PORT}/api/articles`);
  console.log(`   GET    http://localhost:${PORT}/api/articles/search?q=term`);
  console.log(`   GET    http://localhost:${PORT}/api/articles/oldest`);
  console.log(`   GET    http://localhost:${PORT}/api/articles/:id`);
  console.log(`   POST   http://localhost:${PORT}/api/articles`);
  console.log(`   PUT    http://localhost:${PORT}/api/articles/:id`);
  console.log(`   DELETE http://localhost:${PORT}/api/articles/:id`);
  console.log(`   POST   http://localhost:${PORT}/api/scrape`);
  console.log('\n💡 Features:');
  console.log('   ✅ Full CRUD operations');
  console.log('   ✅ Pagination & filtering');
  console.log('   ✅ Search functionality');
  console.log('   ✅ Input validation');
  console.log('   ✅ Error handling');
  console.log('='.repeat(70) + '\n');
});

module.exports = app;
