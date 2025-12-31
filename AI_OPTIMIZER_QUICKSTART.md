# AI Article Optimizer - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies (1 minute)

```bash
npm install
```

### Step 2: Get a Free API Key (2 minutes)

**Option A: Groq (Recommended for beginners - FREE)**

1. Go to https://console.groq.com/
2. Sign up with Google/GitHub
3. Click "Create API Key"
4. Copy the key (starts with `gsk_...`)

**Option B: OpenAI (Best quality - Paid)**

1. Go to https://platform.openai.com/api-keys
2. Sign up and add payment method
3. Create API key
4. Copy the key (starts with `sk-...`)

### Step 3: Configure Environment (1 minute)

```bash
# Copy example environment file
cp .env.example .env

# Edit .env and add your API key
nano .env  # or use any text editor
```

Add your key:
```env
# For Groq (free):
LLM_PROVIDER=groq
GROQ_API_KEY=gsk_your_key_here

# OR for OpenAI (paid):
LLM_PROVIDER=openai
OPENAI_API_KEY=sk-your_key_here
```

### Step 4: Start the Server (30 seconds)

```bash
npm start
```

Server running at `http://localhost:3000`

### Step 5: Run the Optimizer (1 minute)

Open a new terminal:

```bash
npm run optimize
```

Watch the magic happen! ✨

---

## 📊 What Happens?

The system will:

1. ✅ Fetch all articles from your database
2. 🔍 Search Google for each article title
3. 📄 Scrape top 2 ranking articles
4. 🤖 Use AI to rewrite your article to match top performers
5. 💾 Save optimized version to database
6. 📈 Generate detailed report

---

## 🎯 Your First Test Run

Want to test with just 2 articles?

Edit `.env`:
```env
MAX_ARTICLES=2
```

Then run:
```bash
npm run optimize
```

---

## 📁 View Results

Check `./optimization-results/` folder:

```
optimization-results/
├── 674a1b2c3d4e5f6789012345.json  # Full data
├── 674a1b2c3d4e5f6789012345.md    # Optimized article
├── optimization-report.json        # Summary (JSON)
└── optimization-report.txt         # Summary (readable)
```

**View summary:**
```bash
cat optimization-results/optimization-report.txt
```

---

## 🧪 Test Individual Components

Before running the full pipeline, test each component:

```bash
# Test Google search
npm run test:search

# Test content scraper
npm run test:scraper

# Test LLM integration
npm run test:llm
```

---

## 💰 Cost Estimates

### Groq (Free)
- **Cost:** $0.00
- **Speed:** Very fast
- **Quality:** Good

### OpenAI GPT-4
- **Cost:** ~$0.08 per article
- **10 articles:** ~$0.80
- **100 articles:** ~$8.00
- **Quality:** Excellent

### Anthropic Claude
- **Cost:** ~$0.04 per article
- **10 articles:** ~$0.40
- **Quality:** Excellent

**Tip:** Start with Groq (free) to test, then switch to OpenAI for production.

---

## ⚙️ Common Configurations

### Process Only Unoptimized Articles
```env
SKIP_OPTIMIZED=true
```

### Increase Delays (Avoid Rate Limits)
```env
DELAY_BETWEEN_ARTICLES=10000  # 10 seconds
```

### Change LLM Provider
```env
# Options: openai, claude, gemini, groq
LLM_PROVIDER=groq
```

### Process Specific Number of Articles
```env
MAX_ARTICLES=5  # Process first 5
```

---

## 🔧 Troubleshooting

### "No API key provided"
→ Add API key to `.env` file

### "Rate limit exceeded"
→ Increase `DELAY_BETWEEN_ARTICLES` in `.env`

### "No valid blog results found"
→ Article title may be too generic or specific

### "Failed to scrape"
→ Website may be blocking scrapers, skip and continue

---

## 📚 Full Documentation

For complete details, see:
- **AI_OPTIMIZER_DOCUMENTATION.md** - Complete guide
- **API_DOCUMENTATION.md** - API reference
- **README.md** - Project overview

---

## 🎓 Example Output

**Original Article:**
```
Title: Introduction to Node.js
Content: Node.js is a JavaScript runtime...
```

**After Optimization:**
```markdown
# Complete Guide to Node.js: Everything You Need to Know

## What is Node.js?

Node.js is a powerful JavaScript runtime built on Chrome's V8 engine,
revolutionizing server-side development...

## Key Features and Benefits

1. **Non-blocking I/O** - ...
2. **Event-driven architecture** - ...
3. **NPM ecosystem** - ...

## Getting Started with Node.js

### Installation

...detailed steps...

### Your First Node.js Application

...code examples...

## Conclusion

Node.js has transformed...

---
**References:**
1. [Node.js Official Guide](https://nodejs.org/en/learn/)
2. [Complete Node.js Tutorial](https://example.com/nodejs-guide)
---
```

The AI:
- ✅ Expanded content significantly
- ✅ Added clear heading structure
- ✅ Included practical examples
- ✅ Matched style of top-ranking articles
- ✅ Added citations

---

## 🚀 Production Checklist

Before processing all articles:

- [ ] Test with 2-3 articles first (`MAX_ARTICLES=3`)
- [ ] Verify API key works (`npm run test:llm`)
- [ ] Check cost estimate in report
- [ ] Review 1-2 optimized articles for quality
- [ ] Backup your database
- [ ] Set appropriate delays to avoid rate limits
- [ ] Run during off-peak hours

---

## 📞 Need Help?

1. Check error messages in console
2. Review `optimization-report.txt`
3. Test components individually
4. Read full documentation

---

## 🎉 You're Ready!

```bash
# Full command to run
npm start          # Terminal 1: Start server
npm run optimize   # Terminal 2: Run optimizer
```

That's it! Your articles are being optimized with AI! 🚀✨

---

## Next Steps

After your first successful run:

1. Review optimized articles in database
2. Compare original vs optimized content
3. Check cost in `optimization-report.txt`
4. Adjust configuration as needed
5. Run on remaining articles

Happy optimizing! 🎯
