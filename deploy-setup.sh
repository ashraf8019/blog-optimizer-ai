#!/bin/bash

# 🚀 BeyondChats - One-Command Deployment Setup
# This script helps you configure everything needed for deployment

set -e

echo "🚀 BeyondChats Deployment Setup"
echo "================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Function to print colored output
print_step() {
    echo -e "${BLUE}▶ $1${NC}"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

# Check prerequisites
print_step "Checking prerequisites..."

if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 16+."
    exit 1
fi
print_success "Node.js is installed ($(node --version))"

if ! command -v npm &> /dev/null; then
    print_error "npm is not installed."
    exit 1
fi
print_success "npm is installed ($(npm --version))"

echo ""
print_step "Deployment Options:"
echo "1. Railway.app (Recommended - Free & Easy)"
echo "2. Render.com (Free but with cold starts)"
echo "3. Heroku (Paid - $5/month)"
echo "4. AWS EC2 (Free tier available)"
echo "5. Docker (Local development with Docker)"
echo ""

read -p "Choose deployment platform (1-5): " platform_choice

case $platform_choice in
    1)
        print_step "Setting up for Railway.app deployment..."
        echo ""
        echo "Next steps:"
        echo "1. Visit https://railway.app"
        echo "2. Sign up with GitHub"
        echo "3. Create new project → Deploy from GitHub repo"
        echo "4. Select BeyondChats repository"
        echo "5. Add these environment variables:"
        echo ""
        echo "   MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/beyondchats"
        echo "   LLM_PROVIDER=openai"
        echo "   OPENAI_API_KEY=sk-..."
        echo "   OPENAI_MODEL=gpt-4"
        echo ""
        echo "6. Click Deploy"
        echo ""
        print_success "Railway setup instructions created!"
        ;;
    2)
        print_step "Setting up for Render.com deployment..."
        echo ""
        echo "Next steps:"
        echo "1. Visit https://render.com"
        echo "2. Sign up with GitHub"
        echo "3. New Web Service → Connect repo"
        echo "4. Configure:"
        echo "   - Build Command: npm install"
        echo "   - Start Command: node src/server.js"
        echo "5. Add environment variables"
        echo "6. Deploy"
        echo ""
        print_success "Render setup instructions created!"
        ;;
    3)
        print_step "Setting up for Heroku deployment..."
        
        if ! command -v heroku &> /dev/null; then
            print_warning "Heroku CLI not found. Installing..."
            if [[ "$OSTYPE" == "darwin"* ]]; then
                brew tap heroku/brew && brew install heroku
            else
                curl https://cli-assets.heroku.com/install.sh | sh
            fi
        fi
        
        echo ""
        echo "Next steps:"
        echo "1. heroku login"
        echo "2. heroku create beyondchats-api"
        echo "3. heroku config:set MONGODB_URI=your_uri"
        echo "4. heroku config:set OPENAI_API_KEY=your_key"
        echo "5. git push heroku main"
        echo ""
        print_success "Ready for Heroku deployment!"
        ;;
    4)
        print_step "Setting up for AWS EC2 deployment..."
        echo ""
        echo "Next steps:"
        echo "1. Launch EC2 instance (Ubuntu 22.04, t2.micro)"
        echo "2. SSH into instance"
        echo "3. Install Node.js: curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash - && sudo apt install -y nodejs"
        echo "4. Install PM2: sudo npm install -g pm2"
        echo "5. Clone repo and configure .env"
        echo "6. pm2 start src/server.js --name 'beyondchats-api'"
        echo ""
        print_success "AWS EC2 setup instructions created!"
        ;;
    5)
        print_step "Setting up Docker..."
        
        if ! command -v docker &> /dev/null; then
            print_error "Docker is not installed. Please install Docker Desktop."
            exit 1
        fi
        
        print_success "Docker is installed ($(docker --version))"
        
        echo ""
        echo "Running with Docker:"
        echo "1. docker-compose up"
        echo "2. API: http://localhost:3000"
        echo "3. Frontend: http://localhost:5173"
        echo ""
        
        read -p "Start Docker Compose now? (y/n): " docker_start
        if [[ $docker_start == "y" ]]; then
            docker-compose up
        fi
        ;;
    *)
        print_error "Invalid choice."
        exit 1
        ;;
esac

echo ""
print_step "Setting up MongoDB Atlas..."
echo ""
echo "If you haven't created MongoDB Atlas cluster yet:"
echo "1. Visit https://www.mongodb.com/cloud/atlas"
echo "2. Sign up with email"
echo "3. Create Organization & Project"
echo "4. Create M0 (free) Cluster"
echo "5. Add IP Address: 0.0.0.0/0 (allow all)"
echo "6. Create Database User: beyondchats_user"
echo "7. Copy connection string"
echo ""

read -p "Do you have MongoDB URI? (y/n): " mongo_exists
if [[ $mongo_exists == "y" ]]; then
    read -p "Enter your MongoDB URI (or press Enter to skip): " mongo_uri
    if [ ! -z "$mongo_uri" ]; then
        # Update .env if it exists
        if [ -f ".env" ]; then
            sed -i '' "s|MONGODB_URI=.*|MONGODB_URI=$mongo_uri|g" .env
            print_success "Updated MONGODB_URI in .env"
        fi
    fi
fi

echo ""
print_step "Checking environment variables..."

if [ ! -f ".env" ]; then
    print_warning ".env file not found. Creating from .env.example..."
    cp .env.example .env
    print_success "Created .env file"
fi

echo ""
print_step "Required API Keys:"
echo "━━━━━━━━━━━━━━━━━━"
echo ""
echo "Choose your LLM provider and get API key:"
echo ""
echo "OpenAI (Recommended):"
echo "  1. Visit https://platform.openai.com/api-keys"
echo "  2. Create new API key"
echo "  3. Add to .env: OPENAI_API_KEY=sk-..."
echo ""
echo "Anthropic Claude:"
echo "  1. Visit https://console.anthropic.com"
echo "  2. Create API key"
echo "  3. Add to .env: ANTHROPIC_API_KEY=..."
echo ""
echo "Google Gemini:"
echo "  1. Visit https://ai.google.dev"
echo "  2. Get API key"
echo "  3. Add to .env: GEMINI_API_KEY=..."
echo ""
echo "Groq:"
echo "  1. Visit https://console.groq.com"
echo "  2. Create API key"
echo "  3. Add to .env: GROQ_API_KEY=..."
echo ""

echo ""
print_step "Quick deployment checklist:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Before deploying, make sure:"
echo "☐ All environment variables are set in .env"
echo "☐ MongoDB Atlas cluster is created"
echo "☐ LLM API key is obtained"
echo "☐ GitHub repository is set up"
echo "☐ No secrets are committed to git"
echo ""

print_success "Setup preparation complete!"
echo ""
echo "📚 For detailed deployment steps, see: DEPLOYMENT_GUIDE.md"
echo ""
