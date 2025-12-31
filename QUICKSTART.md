# 🚀 Quick Start Guide

## Step-by-Step Setup (5 minutes)

### 1. Install Dependencies
```bash
npm install
```

### 2. Start MongoDB
```bash
# macOS
brew services start mongodb-community

# Or check if already running
mongosh
```

### 3. Configure Environment
The `.env` file is already configured for local MongoDB.
If using MongoDB Atlas, update the `MONGODB_URI` in `.env`

### 4. Run the Scraper

**Option A: Direct Scraping**
```bash
npm run scrape
```

**Option B: Start API Server**
```bash
npm start
```

Then trigger scraping:
```bash
curl -X POST http://localhost:3000/api/scrape
```

### 5. View Results

**In MongoDB:**
```bash
mongosh
use beyondchats_scraper
db.articles.find().pretty()
```

**Via API:**
```bash
curl http://localhost:3000/api/articles/oldest
```

## 📊 Expected Output

```
🕷️  BEYONDCHATS BLOG SCRAPER
============================================================
📊 Step 1: Connecting to database...
✅ MongoDB Connected: localhost

🌐 Step 2: Initializing browser...
✅ Browser initialized successfully

📍 Step 3: Navigating to last page...
✅ Navigated to last page

⏳ Step 4: Loading dynamic content...
✅ Lazy loading handled

📖 Step 5: Extracting articles...
✅ Extracted 20 articles

🎯 Step 6: Selecting oldest articles...
✅ Selected 5 oldest articles

💽 Step 7: Saving to database...
   ✅ Saved: Article Title 1...
   ✅ Saved: Article Title 2...
   ✅ Saved: Article Title 3...
   ✅ Saved: Article Title 4...
   ✅ Saved: Article Title 5...

📊 Database Operation Summary:
   ✅ New articles saved: 5
   🔄 Existing articles updated: 0
   ❌ Errors: 0

============================================================
✅ SCRAPING COMPLETED SUCCESSFULLY
============================================================
⏱️  Duration: 15.34 seconds
📊 Articles found: 20
🎯 Articles saved: 5
============================================================
```

## 🎯 What Gets Scraped

For each article:
- ✅ **Title** - Article headline
- ✅ **Content** - Excerpt or description
- ✅ **Author** - Writer's name
- ✅ **Date** - Publication date
- ✅ **URL** - Full article link
- ✅ **Image** - Featured image URL

## 🧪 Testing

```bash
# Test the scraper
npm test

# Start development server with auto-reload
npm run dev
```

## ⚡ API Quick Test

```bash
# Start server
npm start

# In another terminal:

# Get API info
curl http://localhost:3000/

# Scrape articles
curl -X POST http://localhost:3000/api/scrape

# Get all articles
curl http://localhost:3000/api/articles

# Get 5 oldest
curl http://localhost:3000/api/articles/oldest?limit=5
```

## 🔧 Troubleshooting

**MongoDB not connecting?**
```bash
brew services start mongodb-community
mongosh  # Test connection
```

**Port 3000 in use?**
```bash
# Change PORT in .env
PORT=3001
```

**Dependencies not installing?**
```bash
rm -rf node_modules package-lock.json
npm install
```

## 📂 Project Files

```
BeyondChats/
├── src/
│   ├── config/
│   │   └── database.js       # MongoDB setup
│   ├── models/
│   │   └── Article.js        # Data schema
│   ├── scraper.js            # Main scraper ⭐
│   ├── server.js             # API server
│   └── test-scraper.js       # Test script
├── .env                      # Your config
├── .env.example              # Config template
├── package.json
└── README.md                 # Full documentation
```

## 📚 Need More Help?

Check the full [README.md](README.md) for:
- Complete API documentation
- Database schema details
- Deployment instructions
- Advanced troubleshooting

---

**Happy Scraping! 🕷️**
