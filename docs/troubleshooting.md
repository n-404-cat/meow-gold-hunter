# 故障排除指南

## 小程序编译错误

### WXSS 文件编译错误
如果遇到 "unexpected token `*`" 错误：
1. 检查 `app.wxss` 中是否使用了全局选择器 `*`
2. 微信小程序不支持通配符选择器，请移除或替换

### game.json 文件找不到
如果遇到 "game.json 未找到" 错误：
1. 确保项目类型为"小程序"，而不是"小游戏"
2. 检查 `project.config.json` 中的 `compileType` 设置
3. 删除 `minigame` 目录重新导入项目

### NPM 包错误
如果遇到 "NPM packages not found" 错误：
1. 删除 `minigame` 目录下的 `node_modules` 文件夹
2. 确保 `packNpmManually` 设置为 `true`

## 常见解决方案

### 清理缓存重新导入
1. 关闭微信开发者工具
2. 删除项目目录
3. 重新导入项目
4. 选择正确的项目类型

### 检查配置文件
- `project.config.json`: `compileType` 应为 `"miniprogram"`
- `app.json`: 页面路径应正确
- 确保所有页面都有对应的 `.js`, `.wxml`, `.wxss`, `.json` 文件