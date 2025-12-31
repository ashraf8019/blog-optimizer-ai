# RESTful API Documentation

Complete documentation for BeyondChats Blog Scraper REST API v2.0

## Base URL

```
http://localhost:3000
```

---

## Table of Contents

1. [Authentication](#authentication)
2. [HTTP Status Codes](#http-status-codes)
3. [Error Responses](#error-responses)
4. [Endpoints](#endpoints)
   - [GET / - API Info](#get-)
   - [GET /api/articles - Get All Articles](#get-apiarticles)
   - [GET /api/articles/search - Search Articles](#get-apiarticlessearch)
   - [GET /api/articles/oldest - Get Oldest Articles](#get-apiarticlesoldest)
   - [GET /api/articles/:id - Get Single Article](#get-apiarticlesid)
   - [POST /api/articles - Create Article](#post-apiarticles)
   - [PUT /api/articles/:id - Update Article](#put-apiarticlesid)
   - [DELETE /api/articles/:id - Delete Article](#delete-apiarticlesid)
   - [POST /api/scrape - Trigger Scraping](#post-apiscrape)

---

## Authentication

Currently, this API does not require authentication. In production, consider implementing:
- API Keys
- JWT tokens
- OAuth 2.0

---

## HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request succeeded |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid input/validation error |
| 404 | Not Found - Resource not found |
| 409 | Conflict - Duplicate resource |
| 500 | Internal Server Error - Server error |

---

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "error": "Error message",
  "details": {
    // Additional error details
  }
}
```

### Validation Error Example

```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    {
      "field": "title",
      "message": "Title must be at least 3 characters long"
    },
    {
      "field": "url",
      "message": "URL must be a valid HTTP/HTTPS URL"
    }
  ]
}
```

---

## Endpoints

### GET /

Get API information and documentation overview.

**Response (200 OK):**

```json
{
  "name": "BeyondChats Blog Scraper API",
  "version": "2.0.0",
  "description": "RESTful API for managing blog articles with CRUD operations",
  "documentation": {
    "endpoints": { ... },
    "queryParameters": { ... },
    "examples": [ ... ]
  },
  "status": "running",
  "timestamp": "2025-12-31T00:00:00.000Z"
}
```

---

### GET /api/articles

Get all articles with pagination, filtering, and sorting.

**Query Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | integer | 1 | Page number |
| `limit` | integer | 10 | Items per page (max: 100) |
| `sort` | string | -createdAt | Sort field (prefix with - for descending) |
| `search` | string | - | Search in title and content |
| `author` | string | - | Filter by author name |
| `dateFrom` | date | - | Filter from date (ISO 8601) |
| `dateTo` | date | - | Filter to date (ISO 8601) |

**Valid Sort Fields:**
- `title`, `-title`
- `author`, `-author`
- `publishedDate`, `-publishedDate`
- `scrapedAt`, `-scrapedAt`
- `createdAt`, `-createdAt`
- `updatedAt`, `-updatedAt`

**Example Requests:**

```bash
# Get first page (10 items)
GET /api/articles

# Get page 2 with 20 items
GET /api/articles?page=2&limit=20

# Search for "blockchain"
GET /api/articles?search=blockchain

# Filter by author
GET /api/articles?author=John%20Doe

# Filter by date range
GET /api/articles?dateFrom=2024-01-01&dateTo=2024-12-31

# Combined filters
GET /api/articles?search=AI&author=Jane&sort=-publishedDate&page=1&limit=15
```

**Response (200 OK):**

```json
{
  "success": true,
  "data": [
    {
      "_id": "6765432109876543210abcde",
      "title": "Understanding Blockchain Technology",
      "content": "An introduction to blockchain...",
      "author": "John Doe",
      "publishedDate": "2024-03-15T00:00:00.000Z",
      "url": "https://beyondchats.com/blogs/blockchain-intro",
      "imageUrl": "https://example.com/image.jpg",
      "scrapedAt": "2025-12-31T10:30:00.000Z",
      "createdAt": "2025-12-31T10:30:00.000Z",
      "updatedAt": "2025-12-31T10:30:00.000Z"
    }
    // ... more articles
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 47,
    "itemsPerPage": 10,
    "hasNextPage": true,
    "hasPrevPage": false,
    "nextPage": 2,
    "prevPage": null
  },
  "filters": {
    "search": "blockchain",
    "author": null,
    "dateRange": {
      "from": null,
      "to": null
    }
  }
}
```

---

### GET /api/articles/search

Search articles by keyword in title, content, or author.

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `q` | string | Yes | Search query |

**Example Request:**

```bash
GET /api/articles/search?q=artificial%20intelligence
```

**Response (200 OK):**

```json
{
  "success": true,
  "count": 3,
  "searchTerm": "artificial intelligence",
  "data": [
    {
      "_id": "...",
      "title": "The Future of Artificial Intelligence",
      "content": "Exploring AI trends...",
      "author": "Jane Smith",
      "publishedDate": "2024-06-20T00:00:00.000Z",
      "url": "https://beyondchats.com/blogs/ai-future",
      "imageUrl": "https://example.com/ai.jpg",
      "scrapedAt": "2025-12-31T10:30:00.000Z",
      "createdAt": "2025-12-31T10:30:00.000Z",
      "updatedAt": "2025-12-31T10:30:00.000Z"
    }
    // ... more results
  ]
}
```

**Error Response (400 Bad Request):**

```json
{
  "success": false,
  "error": "Search query (q) is required"
}
```

---

### GET /api/articles/oldest

Get the oldest articles sorted by published date.

**Query Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `limit` | integer | 5 | Number of articles (max: 50) |

**Example Request:**

```bash
GET /api/articles/oldest?limit=10
```

**Response (200 OK):**

```json
{
  "success": true,
  "count": 10,
  "data": [
    {
      "_id": "...",
      "title": "Early Days of Blogging",
      "content": "Looking back at blog history...",
      "author": "Old Author",
      "publishedDate": "2020-01-15T00:00:00.000Z",
      "url": "https://beyondchats.com/blogs/early-blogging",
      "imageUrl": null,
      "scrapedAt": "2025-12-31T10:30:00.000Z",
      "createdAt": "2025-12-31T10:30:00.000Z",
      "updatedAt": "2025-12-31T10:30:00.000Z"
    }
    // ... 9 more oldest articles
  ]
}
```

---

### GET /api/articles/:id

Get a single article by MongoDB ObjectId.

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | string | Yes | MongoDB ObjectId (24 hex chars) |

**Example Request:**

```bash
GET /api/articles/6765432109876543210abcde
```

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "_id": "6765432109876543210abcde",
    "title": "Complete Guide to Node.js",
    "content": "Learn Node.js from scratch...",
    "author": "Tech Writer",
    "publishedDate": "2024-09-10T00:00:00.000Z",
    "url": "https://beyondchats.com/blogs/nodejs-guide",
    "imageUrl": "https://example.com/nodejs.jpg",
    "scrapedAt": "2025-12-31T10:30:00.000Z",
    "createdAt": "2025-12-31T10:30:00.000Z",
    "updatedAt": "2025-12-31T10:30:00.000Z"
  }
}
```

**Error Response (404 Not Found):**

```json
{
  "success": false,
  "error": "Article not found",
  "details": {
    "id": "6765432109876543210abcde",
    "message": "No article exists with this ID"
  }
}
```

**Error Response (400 Bad Request):**

```json
{
  "success": false,
  "error": "Invalid article ID format",
  "message": "ID must be a valid MongoDB ObjectId"
}
```

---

### POST /api/articles

Create a new article.

**Request Body:**

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `title` | string | Yes | 3-500 characters |
| `url` | string | Yes | Valid HTTP/HTTPS URL, must be unique |
| `content` | string | No | - |
| `author` | string | No | Default: "Unknown" |
| `publishedDate` | date | No | ISO 8601 format |
| `imageUrl` | string | No | Valid HTTP/HTTPS URL |

**Example Request:**

```bash
POST /api/articles
Content-Type: application/json

{
  "title": "Getting Started with Express.js",
  "url": "https://example.com/express-tutorial",
  "content": "Express is a minimal and flexible Node.js web application framework...",
  "author": "John Developer",
  "publishedDate": "2025-12-30T00:00:00.000Z",
  "imageUrl": "https://example.com/express.jpg"
}
```

**Response (201 Created):**

```json
{
  "success": true,
  "message": "Article created successfully",
  "data": {
    "_id": "6765432109876543210abcdf",
    "title": "Getting Started with Express.js",
    "url": "https://example.com/express-tutorial",
    "content": "Express is a minimal and flexible Node.js web application framework...",
    "author": "John Developer",
    "publishedDate": "2025-12-30T00:00:00.000Z",
    "imageUrl": "https://example.com/express.jpg",
    "scrapedAt": "2025-12-31T12:00:00.000Z",
    "createdAt": "2025-12-31T12:00:00.000Z",
    "updatedAt": "2025-12-31T12:00:00.000Z"
  }
}
```

**Error Response (400 Bad Request - Validation):**

```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    {
      "field": "title",
      "message": "Title must be at least 3 characters long"
    },
    {
      "field": "url",
      "message": "URL must be a valid HTTP/HTTPS URL"
    }
  ]
}
```

**Error Response (409 Conflict - Duplicate URL):**

```json
{
  "success": false,
  "error": "Article with this URL already exists",
  "details": {
    "existingArticle": {
      "id": "6765432109876543210abc00",
      "title": "Existing Article Title",
      "url": "https://example.com/express-tutorial"
    }
  }
}
```

---

### PUT /api/articles/:id

Update an existing article. Returns both original and updated versions.

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | string | Yes | MongoDB ObjectId |

**Request Body:** (all fields optional)

| Field | Type | Constraints |
|-------|------|-------------|
| `title` | string | 3-500 characters |
| `url` | string | Valid HTTP/HTTPS URL |
| `content` | string | - |
| `author` | string | - |
| `publishedDate` | date | ISO 8601 format |
| `imageUrl` | string | Valid HTTP/HTTPS URL |

**Example Request:**

```bash
PUT /api/articles/6765432109876543210abcdf
Content-Type: application/json

{
  "title": "Getting Started with Express.js - Updated",
  "content": "Updated content with more examples...",
  "author": "John Developer (Updated)"
}
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Article updated successfully",
  "data": {
    "original": {
      "_id": "6765432109876543210abcdf",
      "title": "Getting Started with Express.js",
      "content": "Express is a minimal...",
      "author": "John Developer",
      "publishedDate": "2025-12-30T00:00:00.000Z",
      "url": "https://example.com/express-tutorial",
      "imageUrl": "https://example.com/express.jpg",
      "createdAt": "2025-12-31T12:00:00.000Z",
      "updatedAt": "2025-12-31T12:00:00.000Z"
    },
    "updated": {
      "_id": "6765432109876543210abcdf",
      "title": "Getting Started with Express.js - Updated",
      "content": "Updated content with more examples...",
      "author": "John Developer (Updated)",
      "publishedDate": "2025-12-30T00:00:00.000Z",
      "url": "https://example.com/express-tutorial",
      "imageUrl": "https://example.com/express.jpg",
      "createdAt": "2025-12-31T12:00:00.000Z",
      "updatedAt": "2025-12-31T13:00:00.000Z"
    },
    "changes": ["title", "content", "author"]
  }
}
```

**Error Response (404 Not Found):**

```json
{
  "success": false,
  "error": "Article not found",
  "details": {
    "id": "6765432109876543210abcdf"
  }
}
```

**Error Response (409 Conflict - URL conflict):**

```json
{
  "success": false,
  "error": "Another article with this URL already exists",
  "details": {
    "conflictingArticle": {
      "id": "6765432109876543210abc01",
      "title": "Different Article"
    }
  }
}
```

---

### DELETE /api/articles/:id

Delete an article by ID.

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | string | Yes | MongoDB ObjectId |

**Example Request:**

```bash
DELETE /api/articles/6765432109876543210abcdf
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Article deleted successfully",
  "data": {
    "_id": "6765432109876543210abcdf",
    "title": "Getting Started with Express.js - Updated",
    "content": "Updated content...",
    "author": "John Developer (Updated)",
    "publishedDate": "2025-12-30T00:00:00.000Z",
    "url": "https://example.com/express-tutorial",
    "imageUrl": "https://example.com/express.jpg",
    "createdAt": "2025-12-31T12:00:00.000Z",
    "updatedAt": "2025-12-31T13:00:00.000Z"
  }
}
```

**Error Response (404 Not Found):**

```json
{
  "success": false,
  "error": "Article not found",
  "details": {
    "id": "6765432109876543210abcdf"
  }
}
```

---

### POST /api/scrape

Trigger the web scraping process to fetch articles from BeyondChats blog.

**Note:** This is a long-running operation (15-30 seconds).

**Example Request:**

```bash
POST /api/scrape
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Scraping completed successfully",
  "stats": {
    "totalFound": 20,
    "saved": 5,
    "updated": 0,
    "duration": "18.45"
  },
  "articles": [
    {
      "title": "Article 1",
      "url": "https://beyondchats.com/blogs/article-1",
      // ... full article data
    }
    // ... 4 more articles
  ]
}
```

**Error Response (500 Internal Server Error):**

```json
{
  "success": false,
  "error": "Scraping failed",
  "details": {
    "error": "Navigation timeout exceeded"
  }
}
```

---

## Complete cURL Examples

### 1. Get all articles with pagination

```bash
curl -X GET "http://localhost:3000/api/articles?page=1&limit=10&sort=-publishedDate"
```

### 2. Search for articles

```bash
curl -X GET "http://localhost:3000/api/articles/search?q=blockchain"
```

### 3. Get oldest articles

```bash
curl -X GET "http://localhost:3000/api/articles/oldest?limit=5"
```

### 4. Get single article

```bash
curl -X GET "http://localhost:3000/api/articles/6765432109876543210abcde"
```

### 5. Create new article

```bash
curl -X POST "http://localhost:3000/api/articles" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "New Article Title",
    "url": "https://example.com/new-article",
    "content": "Article content here...",
    "author": "Author Name",
    "publishedDate": "2025-12-30T00:00:00.000Z",
    "imageUrl": "https://example.com/image.jpg"
  }'
```

### 6. Update article

```bash
curl -X PUT "http://localhost:3000/api/articles/6765432109876543210abcde" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Title",
    "content": "Updated content..."
  }'
```

### 7. Delete article

```bash
curl -X DELETE "http://localhost:3000/api/articles/6765432109876543210abcde"
```

### 8. Trigger scraping

```bash
curl -X POST "http://localhost:3000/api/scrape"
```

---

## Postman Collection

Import this into Postman:

```json
{
  "info": {
    "name": "BeyondChats API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:3000"
    }
  ]
}
```

---

## Rate Limiting

**Current Status:** No rate limiting implemented

**Recommendation for Production:**
- Implement rate limiting (e.g., 100 requests per 15 minutes)
- Use packages like `express-rate-limit`

---

## CORS

**Current Status:** CORS enabled for all origins

**Production Recommendation:**
```javascript
app.use(cors({
  origin: 'https://yourdomain.com',
  credentials: true
}));
```

---

## Best Practices

1. **Always validate input** - The API validates all inputs
2. **Use proper HTTP methods** - GET for reading, POST for creating, PUT for updating, DELETE for deleting
3. **Check status codes** - Use status codes to determine success/failure
4. **Handle pagination** - Use pagination for large datasets
5. **Filter wisely** - Combine filters to get precise results
6. **Cache results** - Consider caching frequently accessed data

---

## Support

For issues or questions:
- Check error responses for detailed information
- Review validation requirements
- Ensure MongoDB is running
- Check server logs for debugging

---

**API Version:** 2.0.0  
**Last Updated:** December 31, 2025
