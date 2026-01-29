# Coin Game API 文档

## 概述

Coin Game API 提供完整的游戏后端服务，包括用户认证、游戏数据、成就系统、社交功能等。

**Base URL**: `http://localhost:3000/api`

**认证方式**: JWT Bearer Token (除登录接口外)

## 认证接口

### 微信登录

**POST** `/auth/login`

用户通过微信授权登录。

**请求参数**:
```json
{
  "code": "string"  // 微信授权码
}
```

**响应**:
```json
{
  "token": "string",  // JWT token
  "user": {
    "id": "number",
    "nickname": "string",
    "avatar_url": "string",
    "score": "number",
    "coins": "number"
  }
}
```

### 更新用户资料

**POST** `/auth/update-profile`

更新用户昵称和头像。

**请求头**:
```
Authorization: Bearer <token>
```

**请求参数**:
```json
{
  "userId": "number",
  "nickname": "string",
  "avatarUrl": "string"
}
```

**响应**:
```json
{
  "id": "number",
  "openid": "string",
  "nickname": "string",
  "avatar_url": "string",
  "score": "number",
  "coins": "number",
  "created_at": "string",
  "updated_at": "string"
}
```

## 用户接口

### 获取用户资料

**GET** `/user/profile`

获取当前用户信息。

**请求头**:
```
Authorization: Bearer <token>
```

**响应**:
```json
{
  "id": "number",
  "openid": "string",
  "nickname": "string",
  "avatar_url": "string",
  "score": "number",
  "coins": "number",
  "gameCount": "number"
}
```

### 获取排行榜

**GET** `/user/leaderboard?limit=10`

获取玩家排行榜。

**请求参数**:
- `limit` (可选): 返回数量，默认10

**响应**:
```json
[
  {
    "id": "number",
    "nickname": "string",
    "avatar_url": "string",
    "score": "number"
  }
]
```

## 游戏接口

### 提交游戏分数

**POST** `/game/submit-score`

提交游戏分数并更新成就。

**请求头**:
```
Authorization: Bearer <token>
```

**请求参数**:
```json
{
  "score": "number",      // 游戏得分
  "gameTime": "number",   // 游戏时间(秒)
  "coins": "number"       // 收集的金币数
}
```

**响应**:
```json
{
  "success": true,
  "user": {
    "id": "number",
    "nickname": "string",
    "avatar_url": "string",
    "score": "number",
    "coins": "number",
    "gameCount": "number"
  },
  "unlockedAchievements": [
    {
      "id": "number",
      "name": "string",
      "description": "string",
      "reward_coins": "number"
    }
  ]
}
```

### 获取游戏历史

**GET** `/game/history?limit=20`

获取用户的游戏历史记录。

**请求头**:
```
Authorization: Bearer <token>
```

**请求参数**:
- `limit` (可选): 返回数量，默认20

**响应**:
```json
[
  {
    "id": "number",
    "score": "number",
    "game_time": "number",
    "created_at": "string"
  }
]
```

## 成就接口

### 获取用户成就

**GET** `/achievement`

获取用户的成就列表及解锁状态。

**请求头**:
```
Authorization: Bearer <token>
```

**响应**:
```json
[
  {
    "id": "number",
    "name": "string",
    "description": "string",
    "icon": "string",
    "condition_type": "score|coins|games",
    "condition_value": "number",
    "reward_coins": "number",
    "unlocked_at": "string|null"  // 解锁时间，未解锁为null
  }
]
```

## 朋友接口

### 添加朋友

**POST** `/friend/add`

添加新朋友。

**请求头**:
```
Authorization: Bearer <token>
```

**请求参数**:
```json
{
  "friendId": "number"  // 朋友的用户ID
}
```

**响应**:
```json
{
  "success": true,
  "message": "Friend added successfully"
}
```

**错误响应**:
```json
{
  "error": "Cannot add yourself as friend" | "Friend ID is required"
}
```

### 获取朋友列表

**GET** `/friend/list`

获取当前用户的好友列表。

**请求头**:
```
Authorization: Bearer <token>
```

**响应**:
```json
[
  {
    "id": "number",
    "nickname": "string",
    "avatar_url": "string",
    "score": "number"
  }
]
```

## 对战接口

### 创建挑战

**POST** `/battle/create`

创建对战挑战。

**请求头**:
```
Authorization: Bearer <token>
```

**请求参数**:
```json
{
  "opponentId": "number"  // 对手的用户ID
}
```

**响应**:
```json
{
  "success": true,
  "battle": {
    "id": "number",
    "challenger_id": "number",
    "opponent_id": "number",
    "status": "pending",
    "created_at": "string"
  }
}
```

**错误响应**:
```json
{
  "error": "Can only challenge friends" | "Cannot challenge yourself"
}
```

### 提交对战结果

**POST** `/battle/:battleId/submit`

提交对战分数。

**请求头**:
```
Authorization: Bearer <token>
```

**路径参数**:
- `battleId`: 对战ID

**请求参数**:
```json
{
  "challengerScore": "number",  // 挑战者得分
  "opponentScore": "number"     // 对手得分
}
```

**响应**:
```json
{
  "success": true,
  "battle": {
    "id": "number",
    "challenger_id": "number",
    "opponent_id": "number",
    "challenger_score": "number",
    "opponent_score": "number",
    "status": "completed",
    "winner_id": "number|null",
    "completed_at": "string"
  }
}
```

### 获取对战历史

**GET** `/battle/history`

获取用户的对战历史。

**请求头**:
```
Authorization: Bearer <token>
```

**响应**:
```json
[
  {
    "id": "number",
    "challenger_id": "number",
    "opponent_id": "number",
    "challenger_score": "number|null",
    "opponent_score": "number|null",
    "status": "pending|completed",
    "winner_id": "number|null",
    "created_at": "string",
    "completed_at": "string|null",
    "challenger_nickname": "string",
    "opponent_nickname": "string"
  }
]
```

## 错误处理

所有API在出错时都会返回相应的HTTP状态码和错误信息：

- `400`: 请求参数错误
- `401`: 未授权 (缺少token)
- `403`: 禁止访问 (token无效)
- `404`: 资源不存在
- `500`: 服务器内部错误

**错误响应格式**:
```json
{
  "error": "错误描述"
}
```

## 健康检查

**GET** `/health`

检查服务器状态。

**响应**:
```json
{
  "status": "ok",
  "message": "Coin Game Server is running"
}
```