#!/bin/bash

echo "🚀 Starting MindCare Backend Deployment..."

# Set environment
ENV=${1:-development}
echo "📊 Environment: $ENV"

# Build and start services
if [ "$ENV" = "production" ]; then
    echo "🏭 Production deployment"
    docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
else
    echo "🔧 Development deployment"
    docker-compose up -d --build
fi

# Wait for services to be ready
echo "⏳ Waiting for services to start..."
sleep 10

# Check health
echo "🏥 Checking service health..."
curl -f http://localhost:3000/api/health || exit 1

# Run database setup
echo "💾 Setting up database..."
docker-compose exec backend npm run setup

echo "✅ Deployment completed successfully!"
echo "🔗 API available at: http://localhost:3000/api"
echo "📊 Health check: http://localhost:3000/api/health"