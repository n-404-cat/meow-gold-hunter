# 部署指南

## 本地部署

### 使用 Docker Compose

1. **安装 Docker 和 Docker Compose**

2. **克隆项目**
   ```bash
   git clone <repository-url>
   cd coin-game
   ```

3. **配置环境变量**
   编辑 `docker-compose.yml` 中的环境变量，填入真实的微信小程序配置

4. **启动服务**
   ```bash
   docker-compose up -d
   ```

5. **检查服务状态**
   ```bash
   docker-compose ps
   ```

6. **查看日志**
   ```bash
   docker-compose logs -f app
   ```

7. **停止服务**
   ```bash
   docker-compose down
   ```

### 手动部署

1. **数据库设置**
   ```bash
   # 安装 MySQL
   # 创建数据库和用户
   mysql -u root -p < database/init.sql
   ```

2. **后端部署**
   ```bash
   cd server
   cp .env.example .env
   # 编辑 .env 文件
   npm install
   npm start
   ```

3. **前端部署**
   - 使用微信开发者工具打开 `minigame` 目录
   - 构建并提交审核

## 生产环境部署

### 服务器要求

- **操作系统**: Ubuntu 20.04 LTS 或更高版本
- **内存**: 至少 1GB RAM
- **存储**: 至少 10GB 可用空间
- **网络**: 稳定的互联网连接

### 使用 PM2 进程管理

1. **安装 PM2**
   ```bash
   npm install -g pm2
   ```

2. **创建 PM2 配置文件**
   ```javascript
   // ecosystem.config.js
   module.exports = {
     apps: [{
       name: 'coin-game',
       script: 'server/app.js',
       instances: 1,
       autorestart: true,
       watch: false,
       max_memory_restart: '1G',
       env: {
         NODE_ENV: 'production',
         PORT: 3000
       }
     }]
   };
   ```

3. **启动应用**
   ```bash
   pm2 start ecosystem.config.js
   pm2 save
   pm2 startup
   ```

### Nginx 配置

```nginx
# /etc/nginx/sites-available/coin-game
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### SSL 配置

1. **安装 Certbot**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   ```

2. **获取 SSL 证书**
   ```bash
   sudo certbot --nginx -d your-domain.com
   ```

### 数据库备份

```bash
# 创建备份脚本
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mysqldump -u coingame -p coin_game > backup_$DATE.sql

# 定期备份 (添加到 crontab)
0 2 * * * /path/to/backup-script.sh
```

## 监控和维护

### 应用监控

1. **PM2 监控**
   ```bash
   pm2 monit
   pm2 logs coin-game
   ```

2. **健康检查**
   ```bash
   curl http://localhost:3000/health
   ```

### 数据库监控

```sql
-- 检查连接数
SHOW PROCESSLIST;

-- 检查表大小
SELECT
  table_name,
  round(((data_length + index_length) / 1024 / 1024), 2) as size_mb
FROM information_schema.tables
WHERE table_schema = 'coin_game';
```

### 日志管理

```bash
# PM2 日志
pm2 logs coin-game

# 系统日志
sudo journalctl -u nginx -f
sudo journalctl -u mysql -f
```

## 故障排除

### 常见问题

1. **数据库连接失败**
   - 检查 MySQL 服务状态
   - 验证环境变量配置
   - 确认数据库用户权限

2. **应用无法启动**
   - 检查端口是否被占用
   - 验证环境变量
   - 查看 PM2 日志

3. **前端加载缓慢**
   - 检查网络连接
   - 验证 API 响应时间
   - 监控数据库查询性能

### 性能优化

1. **数据库优化**
   ```sql
   -- 添加索引
   CREATE INDEX idx_game_scores_user_score ON game_scores (user_id, score DESC);
   CREATE INDEX idx_users_score ON users (score DESC);
   ```

2. **应用优化**
   - 使用连接池
   - 实现缓存策略
   - 优化数据库查询

3. **服务器优化**
   ```bash
   # 增加文件描述符限制
   echo 'fs.file-max = 65536' | sudo tee -a /etc/sysctl.conf
   sudo sysctl -p
   ```

## 备份和恢复

### 数据备份

```bash
# 完整备份
mysqldump -u coingame -p coin_game > full_backup.sql

# 增量备份
mysqlbinlog --read-from-remote-server --host=localhost --user=coingame --password binlog.000001 > incremental.sql
```

### 数据恢复

```bash
# 恢复数据库
mysql -u coingame -p coin_game < backup.sql
```

## 版本升级

1. **备份当前版本**
   ```bash
   pm2 stop coin-game
   cp -r /path/to/app /path/to/app_backup
   ```

2. **部署新版本**
   ```bash
   git pull origin main
   npm install
   pm2 restart coin-game
   ```

3. **验证升级**
   ```bash
   curl http://localhost:3000/health
   ```

## 安全配置

### 防火墙设置

```bash
# 只开放必要端口
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw allow 3306/tcp  # MySQL (仅限内部访问)
sudo ufw --force enable
```

### 定期更新

```bash
# 更新系统包
sudo apt update && sudo apt upgrade

# 更新 Node.js 依赖
npm audit fix
```

### 密钥管理

- 使用强密码
- 定期轮换 JWT 密钥
- 保护微信小程序密钥
- 使用环境变量存储敏感信息