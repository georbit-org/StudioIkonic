#!/usr/bin/env bash
set -euo pipefail

# One-time setup script for Ubuntu 22.04/24.04 GoDaddy Gen4 VPS (1 CPU)
echo "==> Updating system packages..."
sudo apt-get update && sudo apt-get upgrade -y

echo "==> Adding 2GB swapfile (protects 1-CPU VPS from OOM)..."
if [ ! -f /swapfile ]; then
  sudo fallocate -l 2G /swapfile
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
fi

echo "==> Installing Docker, Nginx, Certbot, Fail2Ban, UFW..."
sudo apt-get install -y ca-certificates curl gnupg nginx certbot python3-certbot-nginx fail2ban ufw

if ! command -v docker &> /dev/null; then
  curl -fsSL https://get.docker.com | sudo sh
  sudo usermod -aG docker "$USER"
fi

echo "==> Configuring UFW firewall (22, 80, 443)..."
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw --force enable

echo "==> Creating persistent data and backup directories..."
sudo mkdir -p /opt/studio-ikonic /var/data/ikonic/postgres /var/data/ikonic/uploads /var/backups/ikonic
sudo chown -R 1001:1001 /var/data/ikonic/uploads

echo "==> Setup complete! Next steps:"
echo "1. Copy repo files & frontend/.env.production to /opt/studio-ikonic"
echo "2. Configure /etc/nginx/sites-available/studio-ikonic and run certbot"
echo "3. Run: docker compose -f docker-compose.prod.yml up -d"
