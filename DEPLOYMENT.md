# VODFLIX Deployment Guide

## 🚀 Quick Start

This guide will help you deploy VODFLIX to a production environment.

## Prerequisites

- A server with PHP 8.0+, MySQL 5.7+, and Node.js 18+
- A domain name (e.g., vodflix.com)
- SSL certificate (Let's Encrypt recommended)
- Access to server via SSH

---

## Step 1: Server Setup

### 1.1 Install Required Software

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install PHP 8.x and extensions
sudo apt install php8.1 php8.1-fpm php8.1-mysql php8.1-mbstring php8.1-xml php8.1-curl -y

# Install MySQL
sudo apt install mysql-server -y

# Install Nginx
sudo apt install nginx -y

# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install nodejs -y
```

### 1.2 Secure MySQL

```bash
sudo mysql_secure_installation
```

---

## Step 2: Database Setup

### 2.1 Create Database

```bash
sudo mysql -u root -p
```

```sql
CREATE DATABASE vodflix CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'vodflix_user'@'localhost' IDENTIFIED BY 'your_strong_password_here';
GRANT ALL PRIVILEGES ON vodflix.* TO 'vodflix_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 2.2 Import Schema

```bash
mysql -u vodflix_user -p vodflix < /path/to/database_schema.sql
```

### 2.3 Update Admin Password

```bash
mysql -u vodflix_user -p vodflix
```

```sql
UPDATE users 
SET password = '$2y$10$YOUR_NEW_HASHED_PASSWORD' 
WHERE email = 'admin@vod.com';
```

To generate a new password hash:
```php
<?php echo password_hash('your_new_password', PASSWORD_BCRYPT); ?>
```

---

## Step 3: Backend Deployment

### 3.1 Upload Backend Files

```bash
# Create directory
sudo mkdir -p /var/www/vodflix/backend
cd /var/www/vodflix/backend

# Upload files (use SCP, SFTP, or Git)
# Exclude dev-scripts folder
```

### 3.2 Configure Environment

```bash
# Create .env file
nano .env
```

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=vodflix
DB_USERNAME=vodflix_user
DB_PASSWORD=your_strong_password_here

# JWT Secret (generate a random 64-character string)
JWT_SECRET=your_very_long_random_secret_key_minimum_64_characters_recommended

# Application
APP_ENV=production
APP_DEBUG=false
```

### 3.3 Set Permissions

```bash
sudo chown -R www-data:www-data /var/www/vodflix/backend
sudo chmod -R 755 /var/www/vodflix/backend
```

### 3.4 Configure Nginx for Backend

```bash
sudo nano /etc/nginx/sites-available/vodflix-api
```

```nginx
server {
    listen 80;
    server_name api.vodflix.com;
    
    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.vodflix.com;
    
    root /var/www/vodflix/backend;
    index index.php;
    
    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/api.vodflix.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.vodflix.com/privkey.pem;
    
    # Security Headers
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    
    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }
    
    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.1-fpm.sock;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }
    
    location ~ /\.(?!well-known).* {
        deny all;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/vodflix-api /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

---

## Step 4: Frontend Deployment

### 4.1 Build Frontend Locally

```bash
cd frontend

# Install dependencies
npm install

# Create production environment file
nano .env.production
```

```env
NEXT_PUBLIC_API_URL=https://api.vodflix.com/api/v1
NEXT_PUBLIC_CDN_URL=https://cdn.vodflix.com
NEXT_PUBLIC_APP_ENV=production
```

```bash
# Build for production
npm run build
```

### 4.2 Deploy to Server

**Option A: Deploy to Vercel (Recommended)**

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Set environment variables in Vercel dashboard:
- `NEXT_PUBLIC_API_URL`: https://api.vodflix.com/api/v1
- `NEXT_PUBLIC_CDN_URL`: https://cdn.vodflix.com (if using CDN)

**Option B: Self-Host with PM2**

```bash
# Upload build to server
scp -r .next package.json package-lock.json user@server:/var/www/vodflix/frontend/

# On server
cd /var/www/vodflix/frontend
npm install --production
npm install -g pm2

# Start with PM2
pm2 start npm --name "vodflix-frontend" -- start
pm2 save
pm2 startup
```

Configure Nginx:

```bash
sudo nano /etc/nginx/sites-available/vodflix-frontend
```

```nginx
server {
    listen 80;
    server_name vodflix.com www.vodflix.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name vodflix.com www.vodflix.com;
    
    ssl_certificate /etc/letsencrypt/live/vodflix.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/vodflix.com/privkey.pem;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## Step 5: SSL Certificates

### 5.1 Install Certbot

```bash
sudo apt install certbot python3-certbot-nginx -y
```

### 5.2 Obtain Certificates

```bash
# For API
sudo certbot --nginx -d api.vodflix.com

# For Frontend (if self-hosting)
sudo certbot --nginx -d vodflix.com -d www.vodflix.com
```

### 5.3 Auto-Renewal

```bash
# Test renewal
sudo certbot renew --dry-run

# Certbot automatically sets up a cron job
```

---

## Step 6: Post-Deployment

### 6.1 Security Checklist

- [ ] Changed default admin password
- [ ] Set strong JWT secret
- [ ] Enabled HTTPS only
- [ ] Configured security headers
- [ ] Set proper file permissions
- [ ] Disabled PHP error display
- [ ] Configured firewall (UFW)

### 6.2 Configure Firewall

```bash
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### 6.3 Set Up Monitoring

**Install monitoring tools:**

```bash
# Install fail2ban for security
sudo apt install fail2ban -y

# Configure monitoring (optional)
# - Uptime monitoring: UptimeRobot, Pingdom
# - Error tracking: Sentry
# - Analytics: Google Analytics, Plausible
```

### 6.4 Set Up Backups

```bash
# Create backup script
sudo nano /usr/local/bin/backup-vodflix.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/var/backups/vodflix"
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup database
mysqldump -u vodflix_user -p'your_password' vodflix > $BACKUP_DIR/db_$DATE.sql

# Backup files
tar -czf $BACKUP_DIR/files_$DATE.tar.gz /var/www/vodflix

# Keep only last 7 days
find $BACKUP_DIR -type f -mtime +7 -delete
```

```bash
# Make executable
sudo chmod +x /usr/local/bin/backup-vodflix.sh

# Add to crontab (daily at 2 AM)
sudo crontab -e
```

```cron
0 2 * * * /usr/local/bin/backup-vodflix.sh
```

---

## Step 7: Testing

### 7.1 Test Checklist

- [ ] Homepage loads correctly
- [ ] User registration works
- [ ] User login works
- [ ] Video playback works
- [ ] Admin panel accessible
- [ ] Search functionality works
- [ ] Mobile responsiveness
- [ ] HTTPS enforced
- [ ] API endpoints responding

### 7.2 Performance Testing

```bash
# Test page load speed
curl -o /dev/null -s -w 'Total: %{time_total}s\n' https://vodflix.com

# Test API response
curl -o /dev/null -s -w 'Total: %{time_total}s\n' https://api.vodflix.com/api/v1/videos/featured
```

---

## Troubleshooting

### Common Issues

**1. 502 Bad Gateway**
- Check PHP-FPM status: `sudo systemctl status php8.1-fpm`
- Check Nginx error logs: `sudo tail -f /var/log/nginx/error.log`

**2. Database Connection Failed**
- Verify credentials in `.env`
- Check MySQL status: `sudo systemctl status mysql`

**3. CORS Errors**
- Update allowed origins in `backend/index.php`
- Ensure API URL matches in frontend `.env`

**4. Frontend Not Loading**
- Check PM2 status: `pm2 status`
- Check PM2 logs: `pm2 logs vodflix-frontend`

---

## Maintenance

### Regular Tasks

**Weekly:**
- Review error logs
- Check disk space
- Monitor traffic

**Monthly:**
- Update dependencies
- Review security patches
- Test backups

**Quarterly:**
- Performance audit
- Security audit
- User feedback review

---

## Support

For issues or questions:
- Check logs: `/var/log/nginx/` and `pm2 logs`
- Review documentation
- Check GitHub issues

---

## License

MIT License - See LICENSE file for details
