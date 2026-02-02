#!/bin/bash

# Community App Setup Script
echo "🚀 Community App Setup Script"
echo "=============================="
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

echo "✓ Docker and Docker Compose are installed"
echo ""

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    
    # Generate random passwords/secrets
    DB_PASSWORD=$(openssl rand -base64 32 | tr -d "=+/" | cut -c1-25)
    JWT_SECRET=$(openssl rand -base64 64 | tr -d "=+/" | cut -c1-50)
    
    # Update .env with generated values (macOS/Linux compatible)
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        sed -i '' "s/your_secure_password_here/$DB_PASSWORD/" .env
        sed -i '' "s/your_jwt_secret_key_here_change_in_production/$JWT_SECRET/" .env
    else
        # Linux
        sed -i "s/your_secure_password_here/$DB_PASSWORD/" .env
        sed -i "s/your_jwt_secret_key_here_change_in_production/$JWT_SECRET/" .env
    fi
    
    echo "✓ .env file created with secure random credentials"
else
    echo "✓ .env file already exists"
fi
echo ""

# Create frontend .env.local
if [ ! -f frontend/.env.local ]; then
    echo "📝 Creating frontend/.env.local..."
    cp frontend/.env.local.example frontend/.env.local
    echo "✓ Frontend environment file created"
else
    echo "✓ Frontend .env.local already exists"
fi
echo ""

# Start Docker containers
echo "🐳 Starting Docker containers..."
docker-compose up -d

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
sleep 10

# Run migrations
echo "📊 Running database migrations..."
docker-compose exec -T backend npm run migrate

# Seed database
echo "🌱 Seeding database with demo data..."
docker-compose exec -T backend npm run seed

echo ""
echo "=============================="
echo "✅ Setup Complete!"
echo "=============================="
echo ""
echo "🌐 Application URLs:"
echo "  Frontend:  http://localhost:3000"
echo "  Backend:   http://localhost:5000"
echo "  Database:  localhost:5432"
echo ""
echo "👤 Demo Account:"
echo "  Email:     john@example.com"
echo "  Password:  demo123"
echo ""
echo "📚 Commands:"
echo "  View logs:     docker-compose logs -f"
echo "  Stop:          docker-compose down"
echo "  Restart:       docker-compose restart"
echo ""
echo "Happy coding! 🎉"
