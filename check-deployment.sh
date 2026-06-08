#!/bin/bash

echo "🔍 فحص تجهيز المشروع للنشر على Railway..."
echo ""

# Check Docker files
echo "📦 فحص ملفات Docker:"
[ -f "backend/Dockerfile.prod" ] && echo "✅ backend/Dockerfile.prod" || echo "❌ backend/Dockerfile.prod مفقود"
[ -f "frontend/Dockerfile.prod" ] && echo "✅ frontend/Dockerfile.prod" || echo "❌ frontend/Dockerfile.prod مفقود"

echo ""

# Check configuration files
echo "⚙️ فحص ملفات التكوين:"
[ -f ".env.example" ] && echo "✅ .env.example" || echo "❌ .env.example مفقود"
[ -f "railway.json" ] && echo "✅ railway.json" || echo "❌ railway.json مفقود"
[ -f ".dockerignore" ] && echo "✅ .dockerignore" || echo "❌ .dockerignore مفقود"

echo ""

# Check documentation
echo "📚 فحص الوثائق:"
[ -f "DEPLOYMENT.md" ] && echo "✅ DEPLOYMENT.md" || echo "❌ DEPLOYMENT.md مفقود"
[ -f "RAILWAY_DEPLOYMENT.md" ] && echo "✅ RAILWAY_DEPLOYMENT.md" || echo "❌ RAILWAY_DEPLOYMENT.md مفقود"
[ -f "RAILWAY_QUICK_START_AR.md" ] && echo "✅ RAILWAY_QUICK_START_AR.md" || echo "❌ RAILWAY_QUICK_START_AR.md مفقود"

echo ""

# Check package.json files
echo "📋 فحص package.json:"
[ -f "backend/package.json" ] && echo "✅ backend/package.json" || echo "❌ backend/package.json مفقود"
[ -f "frontend/package.json" ] && echo "✅ frontend/package.json" || echo "❌ frontend/package.json مفقود"

echo ""

# Check upload directories
echo "📁 فحص مجلدات الـ Uploads:"
[ -d "backend/uploads/originals" ] && echo "✅ backend/uploads/originals" || echo "❌ مجلد originals مفقود"
[ -d "backend/uploads/processed" ] && echo "✅ backend/uploads/processed" || echo "❌ مجلد processed مفقود"
[ -d "backend/uploads/qrcodes" ] && echo "✅ backend/uploads/qrcodes" || echo "❌ مجلد qrcodes مفقود"

echo ""

# Check git
echo "🔗 فحص Git:"
if git rev-parse --git-dir > /dev/null 2>&1; then
  echo "✅ Git Repository موجود"
  echo "📊 عدد التغييرات المحلية: $(git status -s | wc -l)"
else
  echo "❌ لم يتم العثور على Git repository"
fi

echo ""

# Summary
echo "=========================================="
echo "✨ الفحص اكتمل!"
echo ""
echo "الخطوات التالية:"
echo "1. اضغط git push origin main"
echo "2. اذهب إلى railway.app"
echo "3. انسخ Railway Quick Start Guide"
echo "=========================================="
