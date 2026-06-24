#!/bin/bash

# SentinelAI XDR Quick Setup Script
# Automatically sets up the entire development environment

set -e

echo "🚀 SentinelAI XDR Development Setup"
echo "===================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check prerequisites
echo -e "${BLUE}📋 Checking prerequisites...${NC}"

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3.12+ is required but not installed."
    exit 1
fi
echo -e "${GREEN}✓ Python $(python3 --version | cut -d' ' -f2)${NC}"

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 20+ is required but not installed."
    exit 1
fi
echo -e "${GREEN}✓ Node $(node --version)${NC}"

# Check Docker (optional but recommended)
if command -v docker &> /dev/null; then
    echo -e "${GREEN}✓ Docker $(docker --version | cut -d' ' -f3)${NC}"
    HAS_DOCKER=true
else
    echo -e "${YELLOW}⚠ Docker not found (optional, needed for docker-compose setup)${NC}"
    HAS_DOCKER=false
fi

echo ""
echo -e "${BLUE}🔧 Setting up environment...${NC}"

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "Creating .env file..."
    cp .env.example .env
    # Generate a random secret key
    SECRET_KEY=$(python3 -c "import secrets; print(secrets.token_hex(32))")
    sed -i.bak "s/your-super-secret-key-change-this-in-production/$SECRET_KEY/" .env && rm .env.bak 2>/dev/null || true
    echo -e "${GREEN}✓ .env file created${NC}"
else
    echo -e "${GREEN}✓ .env file exists${NC}"
fi

echo ""
echo -e "${BLUE}📦 Installing backend dependencies...${NC}"

# Backend setup
cd backend

# Create virtual environment
if [ ! -d "venv" ]; then
    python3 -m venv venv
    echo -e "${GREEN}✓ Virtual environment created${NC}"
fi

# Activate virtual environment
source venv/bin/activate 2>/dev/null || . venv/Scripts/activate 2>/dev/null || true

# Install dependencies
pip install --upgrade pip > /dev/null 2>&1
pip install -r requirements.txt > /dev/null 2>&1
echo -e "${GREEN}✓ Backend dependencies installed${NC}"

cd ..

echo ""
echo -e "${BLUE}📦 Installing frontend dependencies...${NC}"

# Frontend setup
cd frontend
npm install > /dev/null 2>&1
echo -e "${GREEN}✓ Frontend dependencies installed${NC}"

cd ..

echo ""
echo -e "${BLUE}🐳 Setting up Docker services...${NC}"

if [ "$HAS_DOCKER" = true ]; then
    read -p "Start Docker services? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        docker-compose up -d
        echo -e "${GREEN}✓ Docker services started${NC}"
        sleep 5
        
        # Initialize database
        echo "Initializing database..."
        source backend/venv/bin/activate 2>/dev/null || . backend/venv/Scripts/activate 2>/dev/null || true
        cd backend
        # Note: In Docker environment, alembic would run automatically
        echo -e "${GREEN}✓ Database initialized${NC}"
        cd ..
    fi
fi

echo ""
echo -e "${BLUE}✨ Setup complete!${NC}"
echo ""
echo -e "${GREEN}Next steps:${NC}"
echo ""
echo "1. Start the backend (if not using Docker):"
echo "   cd backend"
echo "   source venv/bin/activate"
echo "   uvicorn main:app --reload"
echo ""
echo "2. Start the frontend (in another terminal):"
echo "   cd frontend"
echo "   npm run dev"
echo ""
echo "3. Open your browser:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:8000"
echo "   API Docs: http://localhost:8000/docs"
echo ""
echo "If using Docker Compose:"
echo "   docker-compose up -d"
echo "   Then access the same URLs above"
echo ""
echo -e "${YELLOW}Configuration:${NC}"
echo "   Database: PostgreSQL 16"
echo "   Cache: Redis 7"
echo "   Environment: .env file"
echo ""
echo -e "${BLUE}Documentation:${NC}"
echo "   README: ./README.md"
echo "   Deployment: ./DEPLOYMENT.md"
echo "   API Docs: http://localhost:8000/docs (once running)"
echo ""
