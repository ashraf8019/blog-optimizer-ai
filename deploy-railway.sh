#!/bin/bash

# 🚀 Deploy to Railway.app (Recommended)
# This script helps you deploy quickly to Railway

set -e

echo "🚀 Railway.app Deployment Script"
echo "=================================="
echo ""

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "Initializing git repository..."
    git init
    git add .
    git commit -m "Initial commit"
fi

echo "✓ Prerequisites checked"
echo ""
echo "Next steps:"
echo "1. Visit https://railway.app"
echo "2. Sign up with GitHub account"
echo "3. Authorize Railway to access your repos"
echo "4. Click 'New Project'"
echo "5. Select 'Deploy from GitHub repo'"
echo "6. Select BeyondChats repository"
echo "7. Click 'Deploy'"
echo ""
echo "After deployment:"
echo "8. Go to Variables tab"
echo "9. Add these environment variables:"
echo ""
cat << 'EOF'
   PORT=3000
   NODE_ENV=production
   MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/beyondchats
   LLM_PROVIDER=openai
   OPENAI_API_KEY=sk-...
   OPENAI_MODEL=gpt-4
   OPENAI_TEMPERATURE=0.7
EOF
echo ""
echo "10. Your API will be live at: https://your-app-name.railway.app"
echo ""
