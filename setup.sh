#!/bin/bash

# BeyondChats Scraper - Automated Setup Script
# This script automates the setup process

echo "🚀 BeyondChats Blog Scraper - Setup Script"
echo "=========================================="
echo ""

# Check Node.js installation
echo "📦 Checking Node.js installation..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed!"
    echo "   Please install Node.js from https://nodejs.org/"
    exit 1
fi
echo "✅ Node.js version: $(node --version)"
echo ""

# Check MongoDB installation
echo "🗄️  Checking MongoDB installation..."
if ! command -v mongosh &> /dev/null && ! command -v mongo &> /dev/null; then
    echo "⚠️  MongoDB CLI not found. Installing MongoDB..."
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        echo "   Installing MongoDB via Homebrew..."
        brew tap mongodb/brew
        brew install mongodb-community
    else
        echo "❌ Please install MongoDB manually from https://www.mongodb.com/"
        exit 1
    fi
else
    echo "✅ MongoDB is installed"
fi
echo ""

# Start MongoDB
echo "🔌 Starting MongoDB..."
if [[ "$OSTYPE" == "darwin"* ]]; then
    brew services start mongodb-community
    echo "✅ MongoDB started"
else
    echo "ℹ️  Please start MongoDB manually: sudo systemctl start mongod"
fi
echo ""

# Install npm dependencies
echo "📚 Installing npm dependencies..."
npm install
if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "⚙️  Creating .env file from template..."
    cp .env.example .env
    echo "✅ .env file created"
else
    echo "✅ .env file already exists"
fi
echo ""

# Test MongoDB connection
echo "🧪 Testing MongoDB connection..."
if command -v mongosh &> /dev/null; then
    mongosh --eval "db.version()" > /dev/null 2>&1
    if [ $? -eq 0 ]; then
        echo "✅ MongoDB connection successful"
    else
        echo "⚠️  MongoDB connection failed - make sure MongoDB is running"
    fi
else
    echo "ℹ️  Skipping MongoDB connection test"
fi
echo ""

echo "=========================================="
echo "✅ Setup Complete!"
echo "=========================================="
echo ""
echo "📖 Next Steps:"
echo ""
echo "1. Review configuration:"
echo "   nano .env"
echo ""
echo "2. Run the scraper:"
echo "   npm run scrape"
echo ""
echo "   OR start the API server:"
echo "   npm start"
echo ""
echo "3. View documentation:"
echo "   cat README.md"
echo "   cat QUICKSTART.md"
echo ""
echo "🎉 Happy Scraping!"
