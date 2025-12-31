# 🚀 API Quick Reference Guide

## Quick Start

```bash
# Start the server
npm start

# Test all APIs
npm run test:api
```

---

## 📍 Endpoints Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API info |
| GET | `/api/articles` | Get all articles (paginated) |
| GET | `/api/articles/search?q=term` | Search articles |
| GET | `/api/articles/oldest` | Get oldest articles |
| GET | `/api/articles/:id` | Get single article |
| POST | `/api/articles` | Create article |
| PUT | `/api/articles/:id` | Update article |
| DELETE | `/api/articles/:id` | Delete article |
| POST | `/api/scrape` | Trigger scraping |

---

## 🔥 Common Use Cases

### 1. Create a New Article

```bash
curl -X POST http://localhost:3000/api/articles \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My Article",
    "url": "https://example.com/my-article",
    "content": "Article content",
    "author": "John Doe"
  }'
```

### 2. Get Paginated Articles

```bash
curl "http://localhost:3000/api/articles?page=1&limit=10&sort=-publishedDate"
```

### 3. Search Articles

```bash
curl "http://localhost:3000/api/articles/search?q=blockchain"
```

### 4. Filter by Author and Date

```bash
curl "http://localhost:3000/api/articles?author=John&dateFrom=2024-01-01&dateTo=2024-12-31"
```

### 5. Update an Article

```bash
curl -X PUT http://localhost:3000/api/articles/ARTICLE_ID \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Title",
    "content": "Updated content"
  }'
```

### 6. Delete an Article

```bash
curl -X DELETE http://localhost:3000/api/articles/ARTICLE_ID
```

---

## 📊 Query Parameters

### GET /api/articles

| Parameter | Type | Default | Example |
|-----------|------|---------|---------|
| `page` | int | 1 | `?page=2` |
| `limit` | int | 10 | `?limit=20` |
| `sort` | string | -createdAt | `?sort=-publishedDate` |
| `search` | string | - | `?search=AI` |
| `author` | string | - | `?author=John` |
| `dateFrom` | date | - | `?dateFrom=2024-01-01` |
| `dateTo` | date | - | `?dateTo=2024-12-31` |

### Valid Sort Fields

- `title`, `-title`
- `author`, `-author`
- `publishedDate`, `-publishedDate`
- `createdAt`, `-createdAt`
- `updatedAt`, `-updatedAt`
- `scrapedAt`, `-scrapedAt`

*(Prefix with `-` for descending order)*

---

## ✅ Request Body Schemas

### POST /api/articles (Create)

**Required:**
- `title` (string, 3-500 chars)
- `url` (string, valid URL, unique)

**Optional:**
- `content` (string)
- `author` (string)
- `publishedDate` (ISO date)
- `imageUrl` (string, valid URL)

### PUT /api/articles/:id (Update)

**All fields optional:**
- `title` (string, 3-500 chars)
- `url` (string, valid URL)
- `content` (string)
- `author` (string)
- `publishedDate` (ISO date)
- `imageUrl` (string, valid URL)

---

## 🎯 HTTP Status Codes

| Code | Meaning | When |
|------|---------|------|
| 200 | OK | Successful GET, PUT, DELETE |
| 201 | Created | Successful POST |
| 400 | Bad Request | Validation error |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate URL |
| 500 | Server Error | Internal error |

---

## 💡 Response Formats

### Success Response

```json
{
  "success": true,
  "message": "Optional message",
  "data": { ... }
}
```

### Error Response

```json
{
  "success": false,
  "error": "Error message",
  "details": { ... }
}
```

### Paginated Response

```json
{
  "success": true,
  "data": [ ... ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 47,
    "itemsPerPage": 10,
    "hasNextPage": true,
    "hasPrevPage": false,
    "nextPage": 2,
    "prevPage": null
  }
}
```

---

## 🧪 Testing

### Test All Endpoints

```bash
npm run test:api
```

This will:
- ✅ Test all CRUD operations
- ✅ Test validation
- ✅ Test error handling
- ✅ Test pagination & filtering
- ✅ Test search functionality

### Manual Testing with cURL

See examples above or check `API_DOCUMENTATION.md` for complete cURL examples.

---

## 🛠️ Development

### Start Development Server (Auto-reload)

```bash
npm run dev
```

### Check Server Status

```bash
curl http://localhost:3000/
```

### View Logs

Server logs all requests:
```
[2025-12-31T12:00:00.000Z] GET /api/articles
[2025-12-31T12:00:01.000Z] POST /api/articles
```

---

## 🔐 Validation Rules

### Title
- ✅ Required
- ✅ String type
- ✅ 3-500 characters
- ❌ Cannot be empty

### URL
- ✅ Required for POST
- ✅ Must be valid HTTP/HTTPS URL
- ✅ Must be unique
- ❌ Cannot duplicate existing URL

### Published Date
- ✅ Must be valid ISO date format
- ✅ Example: `2025-12-31T00:00:00.000Z`

### Image URL
- ✅ Must be valid HTTP/HTTPS URL (if provided)

---

## 🎨 Example Workflow

### Complete CRUD Workflow

```bash
# 1. Create an article
ARTICLE_ID=$(curl -X POST http://localhost:3000/api/articles \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Article","url":"https://example.com/test"}' \
  | jq -r '.data._id')

# 2. Get the article
curl http://localhost:3000/api/articles/$ARTICLE_ID

# 3. Update the article
curl -X PUT http://localhost:3000/api/articles/$ARTICLE_ID \
  -H "Content-Type: application/json" \
  -d '{"title":"Updated Test Article"}'

# 4. Delete the article
curl -X DELETE http://localhost:3000/api/articles/$ARTICLE_ID
```

---

## 📖 Full Documentation

For complete documentation with all examples:
- **API_DOCUMENTATION.md** - Complete API reference
- **README.md** - Project overview
- **QUICKSTART.md** - Setup guide

---

## 🆘 Common Issues

### "Cannot connect to server"
```bash
# Make sure server is running
npm start
```

### "MongoDB connection failed"
```bash
# Start MongoDB
brew services start mongodb-community
```

### "Validation failed"
```bash
# Check request body format
# Ensure all required fields are present
# Verify data types match schema
```

### "Article with this URL already exists"
```bash
# Each article must have a unique URL
# Check if URL is already in database
```

---

## 🚀 Production Deployment

### Environment Variables

```env
MONGODB_URI=your_mongodb_uri
PORT=3000
NODE_ENV=production
```

### Recommended Security

1. Add rate limiting
2. Implement authentication
3. Enable HTTPS
4. Restrict CORS origins
5. Add request validation
6. Implement logging

---

**API Version:** 2.0.0  
**Server:** http://localhost:3000  
**Docs:** API_DOCUMENTATION.md
