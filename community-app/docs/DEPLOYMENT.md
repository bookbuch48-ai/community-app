# Deployment Guide

This guide covers various deployment options for the Community Web App.

## Prerequisites

- Server with Docker and Docker Compose installed
- Domain name (optional, for production)
- SSL certificates (for HTTPS in production)
- Minimum 2GB RAM, 2 CPU cores recommended

## Quick Deployment (Development)

### Using the Setup Script (Recommended)

```bash
# Clone the repository
git clone <repository-url>
cd community-app

# Run the automated setup script
./setup.sh
```

The script will:
1. Check Docker installation
2. Generate secure environment variables
3. Start all services
4. Run database migrations
5. Seed demo data

### Manual Docker Deployment

```bash
# 1. Set up environment
cp .env.example .env
# Edit .env with secure values

# 2. Start services
docker-compose up -d

# 3. Run migrations
docker-compose exec backend npm run migrate

# 4. Seed data (optional)
docker-compose exec backend npm run seed
```

## Production Deployment

### 1. Server Preparation

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

### 2. Application Setup

```bash
# Clone repository
git clone <repository-url>
cd community-app

# Set up production environment
cp .env.example .env
nano .env  # Edit with production values
```

**Important Production Environment Variables:**
```env
NODE_ENV=production
DB_PASSWORD=<strong-random-password>
JWT_SECRET=<strong-random-secret>
FRONTEND_URL=https://yourdomain.com
BACKEND_URL=https://api.yourdomain.com
```

### 3. SSL Certificates (Let's Encrypt)

```bash
# Install Certbot
sudo apt install certbot

# Obtain certificates
sudo certbot certonly --standalone -d yourdomain.com -d api.yourdomain.com

# Certificates will be at:
# /etc/letsencrypt/live/yourdomain.com/fullchain.pem
# /etc/letsencrypt/live/yourdomain.com/privkey.pem
```

### 4. Nginx Configuration

Create `nginx.conf`:

```nginx
events {
    worker_connections 1024;
}

http {
    upstream backend {
        server backend:5000;
    }

    upstream frontend {
        server frontend:3000;
    }

    # Redirect HTTP to HTTPS
    server {
        listen 80;
        server_name yourdomain.com api.yourdomain.com;
        return 301 https://$host$request_uri;
    }

    # Frontend
    server {
        listen 443 ssl http2;
        server_name yourdomain.com;

        ssl_certificate /etc/nginx/ssl/fullchain.pem;
        ssl_certificate_key /etc/nginx/ssl/privkey.pem;

        location / {
            proxy_pass http://frontend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_cache_bypass $http_upgrade;
        }
    }

    # Backend API
    server {
        listen 443 ssl http2;
        server_name api.yourdomain.com;

        ssl_certificate /etc/nginx/ssl/fullchain.pem;
        ssl_certificate_key /etc/nginx/ssl/privkey.pem;

        location / {
            proxy_pass http://backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_cache_bypass $http_upgrade;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Socket.IO specific
        location /socket.io/ {
            proxy_pass http://backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        }
    }
}
```

### 5. Deploy with Production Compose

```bash
# Copy SSL certificates
mkdir -p ssl
sudo cp /etc/letsencrypt/live/yourdomain.com/fullchain.pem ssl/
sudo cp /etc/letsencrypt/live/yourdomain.com/privkey.pem ssl/
sudo chmod 644 ssl/*.pem

# Build and start production services
docker-compose -f docker-compose.prod.yml up -d --build

# Run migrations
docker-compose -f docker-compose.prod.yml exec backend npm run migrate
```

### 6. Set Up Automatic Backups

Create backup script `backup.sh`:

```bash
#!/bin/bash
BACKUP_DIR="/var/backups/community-app"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

# Backup database
docker-compose exec -T postgres pg_dump -U postgres community_app > $BACKUP_DIR/db_$DATE.sql

# Compress
gzip $BACKUP_DIR/db_$DATE.sql

# Keep only last 30 days
find $BACKUP_DIR -name "*.sql.gz" -mtime +30 -delete

echo "Backup completed: $BACKUP_DIR/db_$DATE.sql.gz"
```

Add to crontab:
```bash
chmod +x backup.sh
crontab -e
# Add: 0 2 * * * /path/to/backup.sh
```

## Cloud Platform Deployments

### Deploy to DigitalOcean

1. **Create Droplet**
   - Ubuntu 22.04 LTS
   - Minimum: 2GB RAM, 2 vCPUs
   - Enable monitoring

2. **Set up Docker**
   ```bash
   curl -fsSL https://get.docker.com -o get-docker.sh
   sudo sh get-docker.sh
   ```

3. **Deploy Application**
   ```bash
   git clone <repo-url>
   cd community-app
   ./setup.sh
   ```

4. **Configure Firewall**
   ```bash
   sudo ufw allow 22/tcp
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   sudo ufw enable
   ```

### Deploy to AWS EC2

1. **Launch EC2 Instance**
   - Amazon Linux 2 or Ubuntu
   - t3.medium or larger
   - Configure security groups (ports 22, 80, 443)

2. **Install Dependencies**
   ```bash
   # Update system
   sudo yum update -y  # Amazon Linux
   # or
   sudo apt update && sudo apt upgrade -y  # Ubuntu

   # Install Docker
   sudo amazon-linux-extras install docker  # Amazon Linux
   # or
   curl -fsSL https://get.docker.com -o get-docker.sh && sudo sh get-docker.sh  # Ubuntu

   sudo systemctl start docker
   sudo systemctl enable docker
   sudo usermod -aG docker $USER
   ```

3. **Deploy Application**
   ```bash
   git clone <repo-url>
   cd community-app
   ./setup.sh
   ```

### Deploy to Heroku

**Note:** Heroku requires separate deployments for frontend and backend.

**Backend:**
```bash
cd backend
heroku create community-app-api
heroku addons:create heroku-postgresql:hobby-dev
heroku config:set JWT_SECRET=your_secret
git init
git add .
git commit -m "Deploy backend"
git push heroku master
heroku run npm run migrate
```

**Frontend:**
```bash
cd frontend
heroku create community-app-web
heroku config:set NEXT_PUBLIC_API_URL=https://community-app-api.herokuapp.com
git init
git add .
git commit -m "Deploy frontend"
git push heroku master
```

## Monitoring & Maintenance

### Health Checks

```bash
# Check service status
docker-compose ps

# View logs
docker-compose logs -f

# Check specific service
docker-compose logs -f backend
```

### Database Maintenance

```bash
# Access PostgreSQL
docker-compose exec postgres psql -U postgres -d community_app

# Create manual backup
docker-compose exec postgres pg_dump -U postgres community_app > backup.sql

# Restore from backup
cat backup.sql | docker-compose exec -T postgres psql -U postgres -d community_app
```

### Performance Monitoring

Install monitoring tools:

```bash
# Portainer for container management
docker volume create portainer_data
docker run -d -p 9000:9000 -v /var/run/docker.sock:/var/run/docker.sock -v portainer_data:/data portainer/portainer-ce
```

### Scaling

**Horizontal Scaling (Multiple Instances):**

Update `docker-compose.prod.yml`:
```yaml
backend:
  deploy:
    replicas: 3
  # ... other config
```

**Database Connection Pooling:**

Already configured in `backend/src/database/db.js` with:
- max: 20 connections
- idleTimeoutMillis: 30000
- connectionTimeoutMillis: 2000

## Troubleshooting

### Container Won't Start
```bash
# Check logs
docker-compose logs [service-name]

# Restart service
docker-compose restart [service-name]

# Rebuild and restart
docker-compose up -d --build [service-name]
```

### Database Connection Issues
```bash
# Check if database is ready
docker-compose exec postgres pg_isready

# Check environment variables
docker-compose exec backend env | grep DB_
```

### Memory Issues
```bash
# Check resource usage
docker stats

# Limit container memory
# Add to docker-compose.yml:
# mem_limit: 512m
```

## Security Checklist

- [ ] Strong, unique passwords for DB_PASSWORD and JWT_SECRET
- [ ] HTTPS enabled with valid SSL certificates
- [ ] Firewall configured (only ports 22, 80, 443 open)
- [ ] Regular security updates (`apt upgrade`)
- [ ] Database backups automated
- [ ] Rate limiting enabled (already in code)
- [ ] CORS properly configured
- [ ] Environment variables not committed to Git
- [ ] Default admin accounts removed or secured

## Updates & Rollbacks

### Update Application
```bash
# Pull latest code
git pull origin main

# Rebuild and restart
docker-compose up -d --build

# Run any new migrations
docker-compose exec backend npm run migrate
```

### Rollback
```bash
# Revert to previous version
git checkout <previous-commit>

# Rebuild
docker-compose up -d --build

# Restore database if needed
cat backup.sql | docker-compose exec -T postgres psql -U postgres -d community_app
```

## Cost Optimization

- Use smaller instances for development/staging
- Set up auto-shutdown for non-production environments
- Use managed databases for production (RDS, DigitalOcean Managed DB)
- Enable CDN for static assets
- Implement caching (Redis) for frequently accessed data

## Support

For deployment issues:
1. Check logs: `docker-compose logs -f`
2. Verify environment variables
3. Check database connectivity
4. Review firewall settings
5. Consult GitHub issues

---

**Remember:** Always test deployments in a staging environment first!
