# ==========================================
# DEPLOYMENT ENVIRONMENT VARIABLES TEMPLATE
# ==========================================
#
# Copy this file and fill in YOUR values for each hosting platform
# NEVER commit actual secrets to git!
#
# Hosting Platforms:
# - Railway.app (Recommended)
# - Render.com
# - Heroku
# - AWS EC2
#

# ==========================================
# 1. RAILWAY.APP DEPLOYMENT
# ==========================================
# Instructions:
# 1. Go to your Railway project dashboard
# 2. Click "Variables" tab
# 3. Copy each key-value pair below
# 4. Add them as new variables
#
# Production Variables for Railway:
#
# PORT=3000
# NODE_ENV=production
# MONGODB_URI=mongodb+srv://beyondchats_user:YOUR_PASSWORD@cluster0.mongodb.net/beyondchats?retryWrites=true&w=majority
# LLM_PROVIDER=openai
# OPENAI_API_KEY=sk-proj-YOUR_KEY_HERE
# OPENAI_MODEL=gpt-4
# OPENAI_TEMPERATURE=0.7
# CORS_ORIGIN=https://your-app.vercel.app,https://your-app.netlify.app
# LOG_LEVEL=info
#
# Optional - if using other LLM providers:
# ANTHROPIC_API_KEY=claude-YOUR_KEY_HERE
# GEMINI_API_KEY=AIzaSyDUNwJgwwggYNsZNZZZDUNDUUDUDUDDDUDU
# GROQ_API_KEY=gsk_YOUR_KEY_HERE

# ==========================================
# 2. RENDER.COM DEPLOYMENT
# ==========================================
# Instructions:
# 1. Go to your Render service settings
# 2. Click "Environment" tab
# 3. Add each variable from the Railway section above
#
# Note: Same variables as Railway

# ==========================================
# 3. HEROKU DEPLOYMENT
# ==========================================
# Instructions:
# $ heroku config:set KEY=value
#
# Example:
# $ heroku config:set MONGODB_URI=mongodb+srv://...
# $ heroku config:set OPENAI_API_KEY=sk-...

# ==========================================
# 4. AWS EC2 DEPLOYMENT
# ==========================================
# Instructions:
# 1. SSH into your EC2 instance
# 2. Create .env file: nano .env
# 3. Paste all variables below
# 4. Save: Ctrl+X, Y, Enter
#

# Server Configuration
PORT=3000
NODE_ENV=production

# Database
MONGODB_URI=mongodb+srv://beyondchats_user:YOUR_PASSWORD@cluster0.mongodb.net/beyondchats?retryWrites=true&w=majority

# CORS Configuration
# Add your frontend domain(s)
CORS_ORIGIN=https://your-frontend-domain.com,https://www.your-frontend-domain.com

# Web Scraper
SCRAPER_URL=https://www.beyondchats.com/blog
PUPPETEER_HEADLESS=true
PUPPETEER_TIMEOUT=30000

# LLM Provider (choose one)
# Options: openai, anthropic, gemini, groq
LLM_PROVIDER=openai

# OpenAI Configuration
# Get key from: https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-proj-YOUR_KEY_HERE
OPENAI_MODEL=gpt-4
OPENAI_TEMPERATURE=0.7

# Anthropic Configuration (if using Claude)
# Get key from: https://console.anthropic.com/account/keys
ANTHROPIC_API_KEY=claude-YOUR_KEY_HERE
ANTHROPIC_MODEL=claude-2

# Google Gemini Configuration (if using Gemini)
# Get key from: https://ai.google.dev
GEMINI_API_KEY=AIzaSyDUNwJgwwggYNsZNZZZDUNDUUDUDUDDDUDU
GEMINI_MODEL=gemini-pro

# Groq Configuration (if using Groq)
# Get key from: https://console.groq.com/keys
GROQ_API_KEY=gsk_YOUR_KEY_HERE
GROQ_MODEL=mixtral-8x7b-32768

# Logging
LOG_LEVEL=info

# ==========================================
# 5. VERCEL FRONTEND DEPLOYMENT
# ==========================================
# Instructions:
# 1. Go to your Vercel project
# 2. Settings → Environment Variables
# 3. Add this variable:
#
# VITE_API_URL=https://your-backend-domain.com/api
#
# Examples:
# VITE_API_URL=https://beyondchats-api.railway.app/api
# VITE_API_URL=https://beyondchats-api.onrender.com/api

# ==========================================
# 6. NETLIFY FRONTEND DEPLOYMENT
# ==========================================
# Instructions:
# 1. Go to your Netlify site settings
# 2. Build & Deploy → Environment
# 3. Add this variable:
#
# VITE_API_URL=https://your-backend-domain.com/api

# ==========================================
# API KEY SOURCES
# ==========================================
#
# OpenAI:
#   - Visit: https://platform.openai.com/api-keys
#   - Create API Key
#   - Format: sk-proj-XXXXXXXX...
#   - Cost: Pay-as-you-go (approximately $0.03 per 1K tokens for GPT-4)
#
# Anthropic Claude:
#   - Visit: https://console.anthropic.com/account/keys
#   - Create API Key
#   - Format: claude-XXXXXXXX...
#   - Cost: Pay-as-you-go
#
# Google Gemini:
#   - Visit: https://ai.google.dev
#   - Get API Key
#   - Free tier available
#   - Format: AIzaSyXXXXXX...
#
# Groq:
#   - Visit: https://console.groq.com
#   - Create API Key
#   - Free tier available
#   - Format: gsk_XXXXXXXX...

# ==========================================
# MONGODB ATLAS SETUP
# ==========================================
#
# 1. Visit: https://www.mongodb.com/cloud/atlas
# 2. Create free account
# 3. Create Organization & Project
# 4. Create M0 (free) Cluster
# 5. Allow IP address: 0.0.0.0/0
# 6. Create Database User:
#    - Username: beyondchats_user
#    - Password: Generate strong password
# 7. Get Connection String:
#    mongodb+srv://beyondchats_user:PASSWORD@cluster0.mongodb.net/beyondchats?retryWrites=true&w=majority
# 8. Replace PASSWORD with your actual password

# ==========================================
# SECURITY TIPS
# ==========================================
#
# ✓ DO:
#   - Use strong, random API keys
#   - Set different keys for each environment (dev, staging, prod)
#   - Rotate keys regularly
#   - Use hosting platform's secret management
#   - Never commit .env files to git
#
# ✗ DON'T:
#   - Hardcode secrets in source code
#   - Share API keys via email or chat
#   - Use same key for multiple projects
#   - Commit secrets to git (even if you delete later)
#   - Share .env files between projects

# ==========================================
# DOMAIN SETUP (OPTIONAL)
# ==========================================
#
# Frontend Domain Example:
#   - Register domain: yourdomain.com (or buy on GoDaddy, Namecheap)
#   - Point to Vercel/Netlify DNS servers
#   - Vercel/Netlify auto-generates SSL certificate
#
# Backend Custom Domain:
#   - Railway: Add custom domain in project settings
#   - Render: Add custom domain in service settings
#   - Heroku: Add domain in app settings
#   - Point DNS to provided service

# ==========================================
# QUICK REFERENCE
# ==========================================
#
# Getting Started:
# 1. Get MongoDB URI from MongoDB Atlas
# 2. Choose LLM provider and get API key
# 3. Copy variables above to each platform
# 4. Test: curl https://your-backend-url.com/api/articles
# 5. Verify frontend loads and can fetch articles

# ==========================================
# EXAMPLE COMPLETE SETUP
# ==========================================
#
# Production Setup:
# Backend: Railway.app
# Frontend: Vercel
# Database: MongoDB Atlas
# LLM: OpenAI
#
# Total Cost: FREE (or ~$10-20/month depending on usage)
# Setup Time: 30 minutes
#
