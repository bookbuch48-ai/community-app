# Quick Start Guide 🚀

Get your Community Web App running in 5 minutes!

## Prerequisites Check

```bash
# Check Docker
docker --version
# Should show: Docker version 20.x.x or higher

# Check Docker Compose
docker-compose --version
# Should show: Docker Compose version 2.x.x or higher
```

If not installed, visit: https://docs.docker.com/get-docker/

## Installation (One Command!)

```bash
# 1. Clone the repository
git clone <your-github-url>
cd community-app

# 2. Run the magic setup script
./setup.sh
```

That's it! The script will:
- ✅ Create environment files with secure passwords
- ✅ Start Docker containers (PostgreSQL, Backend, Frontend)
- ✅ Run database migrations
- ✅ Seed demo data

## Access Your App

Open your browser:

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **Database:** localhost:5432 (if you need direct access)

## Login with Demo Account

```
Email:    john@example.com
Password: demo123
```

## What to Try First

1. **Login** → Use demo credentials above
2. **Explore Map** → See users plotted on the world map
3. **View Dashboard** → Check out events, groups, marketplace
4. **Send Message** → Try the real-time chat
5. **Create Event** → Host a community event
6. **List Item** → Add something to the marketplace

## Useful Commands

```bash
# View logs
docker-compose logs -f

# Stop everything
docker-compose down

# Restart a service
docker-compose restart backend

# Access database
docker-compose exec postgres psql -U postgres -d community_app

# Run migrations again
docker-compose exec backend npm run migrate

# Seed more data
docker-compose exec backend npm run seed
```

## Manual Setup (Without Docker)

**Prerequisites:** Node.js 18+, PostgreSQL 15+

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env
# Edit .env with your database credentials
npm run migrate
npm run seed
npm run dev

# 2. Frontend (in another terminal)
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

## Project Structure

```
community-app/
├── backend/          # Node.js API (Port 5000)
├── frontend/         # Next.js App (Port 3000)
├── docs/             # Documentation
├── setup.sh          # Automated setup
└── docker-compose.yml # Docker configuration
```

## Troubleshooting

### Port Already in Use

```bash
# Change ports in docker-compose.yml
# Frontend: 3000 → 3001
# Backend: 5000 → 5001
# Then restart: docker-compose up -d
```

### Database Connection Error

```bash
# Wait 10 seconds for database to start, then:
docker-compose restart backend
```

### Container Won't Start

```bash
# Check logs
docker-compose logs backend
# or
docker-compose logs frontend

# Rebuild
docker-compose up -d --build
```

### "Cannot connect to Docker daemon"

```bash
# Start Docker Desktop (Mac/Windows)
# or
sudo systemctl start docker  # Linux
```

## Development Mode

```bash
# Start in development mode (with hot reload)
docker-compose up

# Or without Docker:
cd backend && npm run dev    # Terminal 1
cd frontend && npm run dev   # Terminal 2
```

## Next Steps

1. ✅ Read the full [README.md](README.md)
2. ✅ Check [DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md)
3. ✅ Review [DEPLOYMENT.md](docs/DEPLOYMENT.md) for production
4. ✅ Explore the [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)

## Need Help?

- Check the [README.md](README.md) for detailed documentation
- Review logs: `docker-compose logs -f`
- Verify environment variables: `cat .env`

## Push to GitHub

```bash
# Initialize Git repository
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: Community Web App"

# Add remote (replace with your GitHub URL)
git remote add origin https://github.com/yourusername/community-app.git

# Push to GitHub
git push -u origin main
```

---

**You're all set! Enjoy building your community! 🎉**

For questions or issues, check the documentation in the `docs/` folder.
