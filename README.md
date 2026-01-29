# 喵金猎人 (Meow Gold Hunter)

![喵金猎人 Logo](./assets/logo.png)

## 小程序申请资料
- **小程序名称**：喵金猎人
- **开发者**：404的猫
- **服务类目**：游戏 > 休闲游戏
- **游戏简介**：一款极简却极具挑战性的接金币益智游戏。玩家需灵活操控可爱猫咪（或接币篮）避开致命炸弹，接取从天而降的金币与稀有钻石。内置多重主题切换与全球即时排行榜，快来与你的好友一决高下！

---

# Coin Game (接金币游戏)

一个基于微信小程序的接金币小游戏，支持社交功能、成就系统和对战模式。

## 功能特性

- 🎮 **游戏玩法**：通过移动篮子接住从天而降的金币，支持触摸控制
- ⚙️ **游戏设置**：难度选择（简单/普通/困难/专家）、金币掉落方式（随机/波浪/螺旋/雨点/混沌/BOSS）、背景主题
- ⏸️ **游戏控制**：开始/暂停/结束，支持实时游戏控制
- 🏰 **关卡系统**：5个关卡（新手村→金币镇→钻石城→传奇殿堂→无尽模式），自动升级
- 🔥 **连击系统**：连续接金币累积连击，10连击奖励50分
- ✨ **道具系统**：磁铁(吸引金币)、护盾(免疫炸弹)、双倍分数等
- 🪙 **多类型金币**：普通金币、金币、钻石、炸弹、磁铁、护盾等6种类型
- 💎 **钻石收集**：特殊钻石收集统计，解锁相关成就
- 👤 **用户系统**：微信授权登录，精美用户信息卡片
- 🏆 **成就系统**：6种成就解锁，金币奖励，进度可视化
- 👥 **社交功能**：添加朋友，查看好友列表，发起挑战
- ⚔️ **对战系统**：好友对战，实时分数比较
- 📊 **排行榜**：精美排行榜设计，支持前三名特殊标识
- 💰 **金币系统**：游戏得分换取金币，成就奖励金币
- 🎨 **现代化UI**：渐变背景、毛玻璃效果、流畅动画
- 📱 **响应式设计**：适配不同屏幕尺寸
- 🔄 **动态导航栏**：根据登录状态动态显示导航项，支持图标切换
- 📡 **API封装**：统一的API请求模块，自动处理认证和错误
- 🎯 **新手引导**：4步骤引导，帮助新用户快速上手

## 技术栈

### 后端
- Node.js + Express.js
- MySQL 数据库
- JWT 认证
- 微信小程序 API 集成

### 前端
- 微信小程序框架
- Canvas 游戏渲染
- 微信原生 API

## 快速开始

### 环境要求
- Node.js >= 14.0.0
- MySQL >= 5.7
- 微信开发者工具

### 安装步骤

1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd coin-game
   ```

2. **设置数据库**
   ```bash
   # 创建数据库
   mysql -u root -p < database/init.sql
   ```

3. **配置后端环境**
   ```bash
   cd server
   cp .env.example .env
   # 编辑 .env 文件，填入数据库和微信配置
   npm install
   npm start
   ```

4. **运行前端**
   - 使用微信开发者工具打开 `minigame` 目录
   - 确保项目配置正确（project.config.json 中的 compileType 为 "miniprogram"）
   - 如果遇到 NPM 包错误，请确保 minigame 目录下没有 node_modules 文件夹
   - 如果遇到 game.json 错误，请清除微信开发者工具缓存后重新导入项目
   - 编译运行

### 环境变量配置

在 `server/.env` 文件中配置：

```env
DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=ServBay.dev
DB_NAME=coin_game
DB_PORT=3306

JWT_SECRET=coin-game-jwt-secret-key-2024
WECHAT_APPID=test_appid
WECHAT_SECRET=test_secret

PORT=3000
NODE_ENV=development
```

### 数据库初始化

```bash
# 创建数据库
mysql -h127.0.0.1 -uroot -pServBay.dev -e "CREATE DATABASE IF NOT EXISTS coin_game;"

# 导入初始化脚本
mysql -h127.0.0.1 -uroot -pServBay.dev coin_game < database/init.sql
```

### 测试API

```bash
# 健康检查
curl http://localhost:3000/health

# 排行榜
curl http://localhost:3000/api/user/leaderboard

# 登录测试（开发模式）
curl -X POST -H "Content-Type: application/json" \
  -d '{"code":"test_code"}' \
  http://localhost:3000/api/auth/login
```

## 使用指南

### 游戏玩法
1. 登录微信账号
2. 点击"开始游戏"
3. 使用手指拖动篮子接金币
4. 金币掉出屏幕或被接住都会消失
5. 游戏结束后自动提交分数

### 社交功能
- 在"朋友"页面输入好友ID添加朋友
- 在"对战"页面创建挑战或查看对战历史

### 成就系统
- 达到特定条件自动解锁成就
- 成就奖励金币

## 常见问题

### 微信小程序 NPM 包错误
如果遇到 "NPM packages not found" 错误：
1. 删除 `minigame` 目录下的 `node_modules` 文件夹和 `yarn.lock` 文件
2. 确保 `project.config.json` 中的 `packNpmManually` 设置为 `true`
3. 重新启动微信开发者工具

### 微信小程序编译错误 (game.json 未找到)
如果遇到 "编译 game.json 未找到 game.json 文件" 错误：
1. 删除 `minigame` 目录下的 `project.private.config.json` 文件
2. 确保 `project.config.json` 中的 `compileType` 为 `"miniprogram"`
3. 将 `pages/game` 目录重命名为 `pages/play`（如果存在）
4. 清除微信开发者工具的缓存：
   - 关闭微信开发者工具
   - 删除项目目录下的 `.idea` 文件夹
   - 重新打开微信开发者工具并重新导入项目
5. 如果问题仍然存在，备份代码后删除整个 `minigame` 目录，重新创建项目

### 数据库连接问题
- 检查 MySQL 服务是否启动
- 验证环境变量配置
- 确认数据库用户权限

### 微信登录问题
- 检查 AppID 和 AppSecret 配置
- 确认小程序域名白名单
- 验证微信开发者工具设置

## 项目结构

```
coin-game/
├── server/                 # 后端代码
│   ├── routes/            # API路由
│   ├── models/            # 数据模型
│   ├── middleware/        # 中间件
│   ├── config/            # 配置文件
│   └── app.js             # 应用入口
├── minigame/              # 微信小程序前端
│   ├── pages/             # 页面
│   ├── app.js             # 小程序入口
│   └── app.json           # 小程序配置
├── database/              # 数据库脚本
│   └── init.sql           # 初始化SQL
└── docs/                  # 文档
```

## API 文档

详细的API文档请查看 [API文档](./docs/api.md)

## 开发文档

开发指南请查看 [开发文档](./docs/development.md)

## 设计文档

系统设计请查看 [设计文档](./docs/design.md)

## UI 设计文档

界面设计说明请查看 [UI 设计文档](./docs/ui-design.md)

## 数据库设置

数据库配置和API测试请查看 [数据库设置文档](./docs/database-setup.md)

## 游戏改进详情

游戏趣味性提升和新功能请查看 [游戏改进文档](./docs/game-improvements.md)

## API 使用指南

前端API封装使用方法请查看 [API使用指南](./docs/api-usage.md)

## 游戏增强功能

游戏新功能和设置说明请查看 [游戏增强文档](./docs/game-enhancement.md)

## 故障排除

遇到问题时请查看 [故障排除指南](./docs/troubleshooting.md)

## 部署文档

部署指南请查看 [部署文档](./docs/deployment.md)

## AI 助手配置

AI 助手工作流程请查看 [AGENTS.md](./AGENTS.md)

## 贡献指南

1. Fork 本项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 开发

### 代码质量

```bash
# 运行测试
npm test

# 运行 linting
npm run lint

# 自动修复 linting 问题
npm run lint:fix

# 格式化代码
npm run format
```

### 项目结构

```
coin-game/
├── server/                 # 后端代码
│   ├── __tests__/          # 测试文件
│   ├── routes/            # API 路由
│   ├── models/            # 数据模型
│   ├── middleware/        # 中间件
│   ├── config/            # 配置
│   └── app.js             # 应用入口
├── minigame/              # 微信小程序前端
│   └── pages/             # 页面
├── database/              # 数据库脚本
├── docs/                  # 文档
└── README.md              # 项目说明
```

## 联系方式

如有问题或建议，请提交 Issue 或 Pull Request。