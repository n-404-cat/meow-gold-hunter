# 开发文档

## 开发环境设置

### 前置要求
- Node.js 14.0.0 或更高版本
- MySQL 5.7 或更高版本
- 微信开发者工具
- Git

### 本地开发设置

1. **克隆仓库**
   ```bash
   git clone <repository-url>
   cd coin-game
   ```

2. **数据库设置**
   ```bash
   # 安装并启动 MySQL
   # 创建数据库用户和数据库
   mysql -u root -p
   CREATE DATABASE coin_game DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'coin_game'@'localhost' IDENTIFIED BY 'password';
   GRANT ALL PRIVILEGES ON coin_game.* TO 'coin_game'@'localhost';
   FLUSH PRIVILEGES;
   EXIT;

   # 运行初始化脚本
   mysql -u coin_game -p coin_game < database/init.sql
   ```

3. **后端设置**
   ```bash
   cd server
   cp .env.example .env
   # 编辑 .env 文件
   npm install
   npm run dev  # 开发模式，支持热重载
   ```

4. **前端设置**
   ```bash
   # 使用微信开发者工具打开 minigame 目录
   # 或使用 CLI 工具（如果有）
   ```

### 环境变量说明

| 变量名 | 说明 | 示例 |
|--------|------|------|
| DB_HOST | 数据库主机 | localhost |
| DB_USER | 数据库用户名 | root |
| DB_PASSWORD | 数据库密码 | your_password |
| DB_NAME | 数据库名 | coin_game |
| DB_PORT | 数据库端口 | 3306 |
| JWT_SECRET | JWT 密钥 | random_secret_key |
| WECHAT_APPID | 微信小程序 AppID | wx1234567890 |
| WECHAT_SECRET | 微信小程序 AppSecret | abcdef123456 |
| PORT | 服务器端口 | 3000 |
| NODE_ENV | 环境 | development |

## 项目架构

### 后端架构

```
server/
├── app.js              # Express 应用主文件
├── routes/             # API 路由
│   ├── auth.js         # 认证路由
│   ├── user.js         # 用户路由
│   ├── game.js         # 游戏路由
│   ├── achievement.js  # 成就路由
│   ├── friend.js       # 朋友路由
│   └── battle.js       # 对战路由
├── models/             # 数据模型
│   ├── User.js         # 用户模型
│   ├── GameScore.js    # 游戏分数模型
│   ├── Achievement.js  # 成就模型
│   ├── Friend.js       # 朋友模型
│   └── Battle.js       # 对战模型
├── middleware/         # 中间件
│   └── auth.js         # JWT 认证中间件
├── config/             # 配置
│   └── database.js     # 数据库连接配置
├── .env.example        # 环境变量示例
├── package.json        # 依赖管理
└── README.md           # 后端说明
```

### 前端架构

```
minigame/
├── app.js              # 小程序主文件
├── app.json            # 小程序配置
├── app.wxss            # 全局样式
├── pages/              # 页面
│   ├── index/          # 首页
│   ├── game/           # 游戏页面
│   ├── leaderboard/    # 排行榜
│   ├── achievements/   # 成就
│   ├── friends/        # 朋友
│   └── battles/        # 对战
├── utils/              # 工具函数（未来扩展）
├── components/         # 组件（未来扩展）
└── images/             # 图片资源（未来扩展）
```

### 数据库架构

#### 用户表 (users)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 主键，自增 |
| openid | VARCHAR(100) | 微信 openid，唯一 |
| nickname | VARCHAR(50) | 用户昵称 |
| avatar_url | VARCHAR(255) | 头像 URL |
| score | INT | 最高分数 |
| coins | INT | 金币数量 |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

#### 游戏分数表 (game_scores)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 主键，自增 |
| user_id | INT | 用户ID，外键 |
| score | INT | 分数 |
| game_time | INT | 游戏时间(秒) |
| created_at | TIMESTAMP | 创建时间 |

#### 成就表 (achievements)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 主键，自增 |
| name | VARCHAR(50) | 成就名称 |
| description | VARCHAR(200) | 成就描述 |
| icon | VARCHAR(255) | 图标URL |
| condition_type | ENUM | 条件类型(score/coins/games) |
| condition_value | INT | 条件值 |
| reward_coins | INT | 奖励金币 |
| created_at | TIMESTAMP | 创建时间 |

#### 用户成就表 (user_achievements)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 主键，自增 |
| user_id | INT | 用户ID，外键 |
| achievement_id | INT | 成就ID，外键 |
| unlocked_at | TIMESTAMP | 解锁时间 |

#### 朋友表 (friends)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 主键，自增 |
| user_id | INT | 用户ID，外键 |
| friend_id | INT | 朋友ID，外键 |
| created_at | TIMESTAMP | 创建时间 |

#### 对战表 (battles)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 主键，自增 |
| challenger_id | INT | 挑战者ID，外键 |
| opponent_id | INT | 对手ID，外键 |
| challenger_score | INT | 挑战者得分 |
| opponent_score | INT | 对手得分 |
| status | ENUM | 状态(pending/completed) |
| winner_id | INT | 获胜者ID，外键 |
| created_at | TIMESTAMP | 创建时间 |
| completed_at | TIMESTAMP | 完成时间 |

## 开发工作流

### 代码规范

#### JavaScript 规范
- 使用 ESLint 进行代码检查
- 使用 Prettier 进行代码格式化
- 遵循 Airbnb JavaScript 风格指南

#### 提交规范
- 使用英文提交信息
- 格式: `type(scope): description`
- type: feat, fix, docs, style, refactor, test, chore

#### 分支策略
- main: 主分支，生产环境代码
- develop: 开发分支
- feature/*: 功能分支
- hotfix/*: 热修复分支

### 后端开发

#### 添加新路由
1. 在 `routes/` 目录创建新路由文件
2. 在 `app.js` 中注册路由
3. 编写相应的模型方法
4. 添加中间件验证（如需要）

#### 数据模型开发
1. 在 `models/` 目录创建模型文件
2. 使用连接池进行数据库操作
3. 处理错误和边界情况

#### API 开发原则
- RESTful 设计
- 统一的响应格式
- 完善的错误处理
- 输入验证

### 前端开发

#### 小程序配置
- 确保 `project.config.json` 中的 `compileType` 为 `"miniprogram"`
- 避免在小程序根目录安装 NPM 包
- 所有页面需要包含完整的 `.js`, `.wxml`, `.wxss`, `.json` 文件

#### API 封装使用
小程序使用统一的API封装模块 (`utils/api.js`) 进行网络请求：

```javascript
// 获取用户信息
app.api.user.getProfile()
  .then(userData => {
    // 处理用户数据
  })
  .catch(err => {
    // 处理错误
  });

// 提交游戏分数
app.api.game.submitScore({
  score: 150,
  gameTime: 30,
  coins: 15
}).then(result => {
  // 处理结果
});
```

API模块特性：
- 自动处理JWT认证
- 统一的错误处理
- 登录状态检查
- Promise-based接口

#### 页面开发
1. 在 `pages/` 目录创建页面文件夹
2. 包含 js、wxml、wxss、json 文件
3. 在 `app.json` 中注册页面

#### 组件开发
1. 在 `components/` 目录创建组件
2. 使用微信小程序组件规范
3. 支持属性传递和事件通信

#### 状态管理
- 使用 Page 实例管理页面状态
- 使用 App 实例管理全局状态
- 必要时使用第三方状态管理库

## 测试

### 后端测试
```bash
cd server
npm test  # 如果配置了测试
```

### 前端测试
- 使用微信开发者工具进行真机调试
- 检查各页面功能正常
- 验证 API 调用正确

## 部署

### 后端部署
1. 设置生产环境变量
2. 构建应用（如果需要）
3. 使用 PM2 或其他进程管理器运行
4. 配置反向代理 (Nginx)

### 前端部署
1. 在微信开发者工具中构建
2. 提交审核
3. 发布到微信小程序平台

## 常见问题

### 数据库连接问题
- 检查 MySQL 服务是否启动
- 验证环境变量配置
- 确认数据库和用户权限

### 微信登录问题
- 检查 AppID 和 AppSecret 配置
- 确认小程序域名白名单
- 验证微信开发者工具设置

### 前端渲染问题
- 检查 Canvas 兼容性
- 验证触摸事件处理
- 确认页面生命周期

## 贡献指南

1. Fork 项目
2. 创建功能分支
3. 提交代码前运行测试
4. 提交 Pull Request
5. 等待代码审查

## 版本历史

- v1.0.0: 初始版本，支持基本游戏功能
- v1.1.0: 添加社交功能
- v1.2.0: 添加成就系统
- v1.3.0: 添加对战系统

## 联系与支持

- 项目维护者: [Your Name]
- 邮箱: your.email@example.com
- 项目主页: [GitHub URL]