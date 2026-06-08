#!/bin/bash

# PDF QR System - Railway Deployment Initialization Script

echo "🚀 Preparing PDF QR System for Railway Deployment..."

# Check if .env exists
if [ ! -f .env ]; then
    echo "📋 Creating .env file from .env.example..."
    cp .env.example .env
    echo "⚠️  Please update .env with your values"
fi

# Create upload directories if they don't exist
echo "📁 Creating upload directories..."
mkdir -p backend/uploads/originals
mkdir -p backend/uploads/processed
mkdir -p backend/uploads/qrcodes

# Create .gitkeep files to preserve empty directories
touch backend/uploads/originals/.gitkeep
touch backend/uploads/processed/.gitkeep
touch backend/uploads/qrcodes/.gitkeep

echo "✅ Backend setup complete!"

# Check if both package.json files exist
if [ -f "backend/package.json" ] && [ -f "frontend/package.json" ]; then
    echo "✅ Both package.json files found"
else
    echo "❌ Missing package.json files"
    exit 1
fi

echo ""
echo "📚 Next Steps:"
echo "1. Update .env with your Railway database URL and JWT secret"
echo "2. Push code to GitHub"
echo "3. Connect your GitHub repo to Railway"
echo "4. Select backend/Dockerfile.prod as the Dockerfile"
echo "5. Add environment variables in Railway dashboard"
echo ""
echo "🎉 Deployment ready!"
