# 使用 Node.js 官方镜像
FROM node:18-alpine

# 设置工作目录
WORKDIR /app

# 复制 package.json 和 package-lock.json
COPY server/package*.json ./

# 安装依赖
RUN npm ci --only=production

# 复制应用代码
COPY server/ .

# 创建非 root 用户
RUN addgroup -g 1001 -S nodejs
RUN adduser -S coinapp -u 1001

# 更改文件所有权
RUN chown -R coinapp:nodejs /app
USER coinapp

# 暴露端口
EXPOSE 3000

# 启动应用
CMD ["npm", "start"]