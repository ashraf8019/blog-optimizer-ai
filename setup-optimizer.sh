#!/bin/bash

# AI Article Optimizer - Setup Script
# This script installs dependencies and sets up the environment

echo "=============================================="
echo "AI Article Optimizer - Setup"
echo "=============================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed!"
    echo ""
    echo "Please install Node.js first:"
    echo "  https://nodejs.org/"
    echo ""
    exit 1
fi

echo "✓ Node.js found: $(node --version)"
echo "✓ npm found: $(npm --version)"
echo ""

# Check if package.json exists
if [ ! -f "package.json" ]; then
    echo "❌ package.json not found!"
    echo "Please run this script from the project root directory."
    exit 1
fi

echo "Installing dependencies..."
echo ""

# Install dependencies
npm install

if [ $? -eq 0 ]; then
    echo ""
    echo "✓ Dependencies installed successfully!"
    echo ""
else
    echo ""
    echo "❌ Failed to install dependencies"
    exit 1
fi

# Setup .env file if it doesn't exist
if [ ! -f ".env" ]; then
    echo "Setting up .env file..."
    cp .env.example .env
    echo "✓ Created .env file from .env.example"
    echo ""
    echo "⚠️  IMPORTANT: Edit .env and add your API keys!"
    echo ""
else
    echo "✓ .env file already exists"
    echo ""
fi

# Create output directory
mkdir -p optimization-results
echo "✓ Created optimization-results directory"
echo ""

echo "=============================================="
echo "Setup Complete! 🎉"
echo "=============================================="
echo ""
echo "Next steps:"
echo ""
echo "1. Edit .env and add your API key:"
echo "   - Groq (free): https://console.groq.com/"
echo "   - OpenAI (paid): https://platform.openai.com/api-keys"
echo ""
echo "2. Start the server:"
echo "   npm start"
echo ""
echo "3. Run the optimizer (in new terminal):"
echo "   npm run optimize"
echo ""
echo "4. View results in:"
echo "   ./optimization-results/"
echo ""
echo "Documentation:"
echo "  - AI_OPTIMIZER_QUICKSTART.md (5-minute guide)"
echo "  - AI_OPTIMIZER_DOCUMENTATION.md (complete docs)"
echo ""
echo "=============================================="
