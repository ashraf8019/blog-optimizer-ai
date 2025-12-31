# BeyondChats Blog Scraper

A full-stack web scraping solution that extracts the 5 oldest articles from the last page of [BeyondChats Blogs](https://beyondchats.com/blogs/) and stores them in MongoDB.

## 📋 Features

- **Intelligent Scraping**: Navigates to the last page of blog listings
- **Robust Extraction**: Captures title, content, author, date, URL, and images
- **Pagination Handling**: Automatically detects and navigates pagination
- **Lazy Loading Support**: Handles dynamically loaded content
- **Duplicate Prevention**: Uses URL as unique identifier
- **REST API**: Express server with endpoints for scraping and data retrieval
- **Error Handling**: Comprehensive error handling at every step
- **Detailed Logging**: Step-by-step process visibility

## 🏗️ Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web server framework
- **Puppeteer** - Headless browser automation
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM

## 📁 Project Structure

```
BeyondChats/
├── src/
│   ├── config/
│   │   └── database.js        # MongoDB connection configuration
│   ├── models/
│   │   └── Article.js         # Mongoose schema for articles
│   ├── scraper.js             # Main scraping logic
│   └── server.js              # Express API server
├── .env.example               # Environment variables template
├── .gitignore
├── package.json
└── README.md
```

## 🗄️ Database Schema

### Article Collection

```javascript
{
  title: String (required),           // Article headline
  content: String,                    // Article excerpt/content
  author: String (default: "Unknown"), // Author name
  publishedDate: Date,                // Publication date
  url: String (required, unique),     // Article URL (prevents duplicates)
  imageUrl: String,                   // Featured image URL
  scrapedAt: Date,                    // Timestamp of scraping
  createdAt: Date,                    // Auto-generated
  updatedAt: Date                     // Auto-generated
}
```

**Indexes:**
- `url`: Unique index for duplicate prevention
- `publishedDate`: For efficient date-based sorting
- `scrapedAt`: For tracking recent scrapes

## 🚀 Setup Instructions

### Prerequisites

1. **Node.js** (v14 or higher)
   ```bash
   node --version
   ```

2. **MongoDB** - Choose one:
   
   **Option A: Local MongoDB**
   ```bash
   # macOS (using Homebrew)
   brew tap mongodb/brew
   brew install mongodb-community
   brew services start mongodb-community
   
   # Verify it's running
   mongosh
   ```
   
   **Option B: MongoDB Atlas (Cloud)**
   - Sign up at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
   - Create a free cluster
   - Get your connection string

### Installation Steps

1. **Clone or navigate to the project directory**
   ```bash
   cd /Users/ashrafali/Desktop/BeyondChats
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```

4. **Edit `.env` file with your settings**
   ```env
   # For local MongoDB
   MONGODB_URI=mongodb://localhost:27017/beyondchats_scraper
   
   # For MongoDB Atlas
   # MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/beyondchats_scraper
   
   PORT=3000
   TARGET_URL=https://beyondchats.com/blogs/
   ARTICLES_TO_SCRAPE=5
   ```

## 📖 Usage

### Method 1: Run Scraper Directly

This runs the scraper as a standalone script:

```bash
npm run scrape
```

**Output:**
```
🕷️  BEYONDCHATS BLOG SCRAPER
============================================================
📊 Step 1: Connecting to database...
✅ MongoDB Connected: localhost
🌐 Step 2: Initializing browser...
✅ Browser initialized successfully
📍 Step 3: Navigating to last page...
🔍 Searching for pagination...
✅ Navigated to last page
...
✅ SCRAPING COMPLETED SUCCESSFULLY
```

### Method 2: Use API Server

1. **Start the server:**
   ```bash
   npm start
   ```
   
   For development with auto-reload:
   ```bash
   npm run dev
   ```

2. **Trigger scraping via API:**
   ```bash
   curl -X POST http://localhost:3000/api/scrape
   ```

## 🌐 API Endpoints

### Base URL: `http://localhost:3000`

#### 1. Get API Info
```http
GET /
```

**Response:**
```json
{
  "message": "BeyondChats Blog Scraper API",
  "version": "1.0.0",
  "endpoints": { ... },
  "status": "running"
}
```

#### 2. Get All Articles
```http
GET /api/articles?limit=10&sort=-publishedDate
```

**Query Parameters:**
- `limit` (optional): Number of articles to return
- `sort` (optional): Sort field (e.g., `-publishedDate`, `title`)

**Response:**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "_id": "...",
      "title": "Article Title",
      "content": "Article excerpt...",
      "author": "Author Name",
      "publishedDate": "2024-01-15T00:00:00.000Z",
      "url": "https://beyondchats.com/blogs/article-url",
      "imageUrl": "https://...",
      "scrapedAt": "2025-12-31T00:00:00.000Z",
      "createdAt": "2025-12-31T00:00:00.000Z",
      "updatedAt": "2025-12-31T00:00:00.000Z"
    }
  ]
}
```

#### 3. Get Oldest Articles
```http
GET /api/articles/oldest?limit=5
```

**Response:** Same as above, sorted by oldest first

#### 4. Trigger Scraping
```http
POST /api/scrape
```

**Response:**
```json
{
  "success": true,
  "message": "Scraping completed successfully",
  "stats": {
    "totalFound": 20,
    "saved": 5,
    "updated": 0,
    "duration": "15.34"
  },
  "articles": [ ... ]
}
```

#### 5. Get Article by ID
```http
GET /api/articles/:id
```

#### 6. Delete Article
```http
DELETE /api/articles/:id
```

#### 7. Delete All Articles
```http
DELETE /api/articles
```

## 🧪 Testing the API

### Using cURL

```bash
# Get all articles
curl http://localhost:3000/api/articles

# Get oldest 5 articles
curl http://localhost:3000/api/articles/oldest?limit=5

# Trigger scraping
curl -X POST http://localhost:3000/api/scrape

# Delete all articles
curl -X DELETE http://localhost:3000/api/articles
```

### Using Postman or Thunder Client

1. Import the API endpoints
2. Set base URL: `http://localhost:3000`
3. Test each endpoint

## 🔧 How It Works

### Scraping Process

1. **Browser Initialization**
   - Launches headless Chrome with Puppeteer
   - Sets realistic user agent to avoid detection
   - Configures viewport for consistent rendering

2. **Navigation**
   - Goes to the blog URL
   - Detects pagination elements using multiple selector strategies
   - Navigates to the last page

3. **Lazy Loading**
   - Scrolls through the page to trigger dynamic content loading
   - Waits for content to render

4. **Data Extraction**
   - Uses flexible selectors to find articles
   - Extracts: title, content, author, date, URL, image
   - Handles missing data gracefully

5. **Sorting & Selection**
   - Sorts articles by published date (oldest first)
   - Selects top 5 oldest articles

6. **Database Storage**
   - Uses upsert to prevent duplicates (based on URL)
   - Stores with timestamp for audit trail

### Error Handling

- **Network errors**: Retries and timeout handling
- **Missing elements**: Graceful degradation with defaults
- **Database errors**: Detailed error messages
- **Browser crashes**: Automatic cleanup

## 🛠️ Troubleshooting

### Issue: MongoDB Connection Failed

**Error:** `Error connecting to MongoDB`

**Solutions:**
1. Make sure MongoDB is running:
   ```bash
   # macOS
   brew services list
   brew services start mongodb-community
   
   # Or check if mongod is running
   ps aux | grep mongod
   ```

2. Check your `.env` file has correct `MONGODB_URI`

3. Test connection:
   ```bash
   mongosh
   ```

### Issue: No Articles Found

**Error:** `No articles found on the page`

**Solutions:**
1. Check if the website is accessible:
   ```bash
   curl -I https://beyondchats.com/blogs/
   ```

2. The website structure may have changed - inspect the HTML manually

3. Try running with `headless: false` to see what's happening:
   ```javascript
   // In src/scraper.js, modify:
   this.browser = await puppeteer.launch({
     headless: false  // Change from 'new' to false
   });
   ```

### Issue: Puppeteer Installation Failed

**Error:** `Failed to launch the browser`

**Solutions:**
1. Install Chromium manually:
   ```bash
   npx puppeteer browsers install chrome
   ```

2. Or use system Chrome:
   ```javascript
   puppeteer.launch({
     executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
   });
   ```

### Issue: Port Already in Use

**Error:** `Port 3000 is already in use`

**Solution:**
```bash
# Find process using port 3000
lsof -ti:3000

# Kill the process
kill -9 $(lsof -ti:3000)

# Or change port in .env
PORT=3001
```

## 📊 Database Operations

### View Data in MongoDB

```bash
# Connect to MongoDB
mongosh

# Switch to database
use beyondchats_scraper

# View all articles
db.articles.find().pretty()

# Count articles
db.articles.countDocuments()

# Find oldest articles
db.articles.find().sort({ publishedDate: 1 }).limit(5)

# Clear all articles
db.articles.deleteMany({})
```

### Database Schema Benefits

1. **URL Uniqueness**: Prevents duplicate scraping
2. **Date Indexing**: Fast sorting for oldest articles query
3. **Timestamps**: Track when data was scraped and modified
4. **Flexibility**: Handles missing fields with defaults
5. **Validation**: Ensures data integrity

## 🎯 Why MongoDB?

**MongoDB was chosen because:**

1. **Flexible Schema**: Articles may have varying fields
2. **JSON-like Documents**: Natural fit for web scraping data
3. **Easy Setup**: Quick to get started locally or with Atlas
4. **Scalability**: Can handle millions of articles
5. **Rich Queries**: Powerful filtering and sorting capabilities

**Alternatives:**
- **PostgreSQL**: Better for complex relationships and ACID requirements
- **MySQL**: Good for structured data with predefined schema

## 🚀 Deployment

### Deploy to Heroku

1. Create `Procfile`:
   ```
   web: node src/server.js
   ```

2. Deploy:
   ```bash
   heroku create beyondchats-scraper
   heroku config:set MONGODB_URI=your_mongodb_atlas_uri
   git push heroku main
   ```

### Deploy to Railway/Render

1. Connect GitHub repository
2. Set environment variables
3. Deploy automatically

## 📝 Code Quality

### Features Implemented

- ✅ Modular architecture (separate concerns)
- ✅ Comprehensive error handling
- ✅ Detailed logging for debugging
- ✅ Environment configuration
- ✅ Database indexing for performance
- ✅ Duplicate prevention
- ✅ API documentation
- ✅ Clean code with comments

### Best Practices

- Async/await for clean asynchronous code
- Try-catch blocks for error handling
- Environment variables for configuration
- Schema validation
- Resource cleanup (browser closing)
- Meaningful variable names
- Detailed comments

## 📜 License

MIT License - feel free to use for your assignments!

## 🤝 Contributing

This is an assignment project, but suggestions are welcome!

## 📧 Support

If you encounter issues:
1. Check the troubleshooting section
2. Review the logs for error messages
3. Ensure all prerequisites are installed
4. Verify MongoDB is running

---

**Built with ❤️ for Full Stack Development Assignment**
