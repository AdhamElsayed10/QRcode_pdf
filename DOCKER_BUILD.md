# Docker Build Instructions for Railway

## Build Backend
```bash
docker build -f backend/Dockerfile.prod -t pdf-qr-backend:latest .
```

## Build Frontend
```bash
docker build -f frontend/Dockerfile.prod -t pdf-qr-frontend:latest .
```

## Local Testing
```bash
# Test Backend
docker run -p 5000:5000 --env-file .env pdf-qr-backend:latest

# Test Frontend
docker run -p 5173:5173 --env-file .env pdf-qr-frontend:latest
```
