# API 使用示例

## 基本用法

小程序中所有API调用都通过统一的API模块进行：

```javascript
const app = getApp();

// 获取用户信息
app.api.user.getProfile()
  .then(userData => {
    console.log('用户信息:', userData);
    this.setData({
      userInfo: userData
    });
  })
  .catch(err => {
    console.error('获取用户信息失败:', err);
  });

// 登录
app.api.auth.login('wx_code_from_wechat')
  .then(result => {
    console.log('登录成功:', result);
    // result包含 { token, user }
  });

// 提交游戏分数
app.api.game.submitScore({
  score: 150,
  gameTime: 30,  // 秒
  coins: 15      // 收集的金币数
}).then(result => {
  console.log('分数提交成功:', result);
  // result包含用户信息和新解锁的成就
});

// 获取排行榜
app.api.user.getLeaderboard({ limit: 10 })
  .then(leaderboard => {
    console.log('排行榜:', leaderboard);
  });

// 获取成就列表
app.api.achievement.getAll()
  .then(achievements => {
    console.log('成就列表:', achievements);
  });

// 添加朋友
app.api.friend.addFriend(123)
  .then(result => {
    console.log('添加朋友成功');
  });

// 创建对战
app.api.battle.create(456)
  .then(result => {
    console.log('对战创建成功:', result.battle);
  });
```

## 错误处理

API模块会自动处理常见的错误情况：

- **未登录**: 自动跳转到登录页面
- **网络错误**: 显示Toast提示
- **服务器错误**: 显示相应的错误信息

## 认证管理

API模块自动处理JWT认证：

- 从 `app.globalData.token` 获取token
- 自动添加到请求头中
- token过期时会自动处理

## 开发模式

在开发模式下，API会跳过微信验证，使用测试用户数据。

## 完整API列表

### 认证相关
- `app.api.auth.login(code)` - 用户登录
- `app.api.auth.updateProfile(userData)` - 更新用户资料

### 用户相关
- `app.api.user.getProfile()` - 获取用户信息
- `app.api.user.getLeaderboard(params)` - 获取排行榜

### 游戏相关
- `app.api.game.submitScore(scoreData)` - 提交游戏分数
- `app.api.game.getHistory(params)` - 获取游戏历史

### 成就相关
- `app.api.achievement.getAll()` - 获取所有成就

### 朋友相关
- `app.api.friend.getList()` - 获取朋友列表
- `app.api.friend.addFriend(friendId)` - 添加朋友

### 对战相关
- `app.api.battle.create(opponentId)` - 创建对战
- `app.api.battle.submitResult(battleData)` - 提交对战结果
- `app.api.battle.getHistory()` - 获取对战历史