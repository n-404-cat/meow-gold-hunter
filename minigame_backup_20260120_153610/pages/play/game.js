// pages/game/game.js
const app = getApp();

Page({
  data: {
    canvasWidth: 375,
    canvasHeight: 600,
    score: 0,
    coins: 0,
    gameRunning: false,
    basketX: 150,
    coins: [],
    gameTime: 0
  },

  onLoad: function () {
    this.ctx = wx.createCanvasContext('gameCanvas', this);
    this.animationId = null;
  },

  onReady: function () {
    this.draw();
  },

  startGame: function () {
    this.setData({
      gameRunning: true,
      score: 0,
      coins: [],
      gameTime: 0
    });
    this.gameLoop();
  },

  stopGame: function () {
    this.setData({
      gameRunning: false
    });
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    this.submitScore();
  },

  gameLoop: function () {
    if (!this.data.gameRunning) return;

    this.update();
    this.draw();
    
    this.animationId = requestAnimationFrame(() => {
      this.gameLoop();
    });
  },

  update: function () {
    const { coins, basketX, canvasWidth, canvasHeight } = this.data;
    let newCoins = [...coins];
    let score = this.data.score;

    // Generate new coins
    if (Math.random() < 0.02) {
      newCoins.push({
        x: Math.random() * (canvasWidth - 30),
        y: 0,
        speed: 2 + Math.random() * 2
      });
    }

    // Update coin positions
    newCoins = newCoins.filter(coin => {
      coin.y += coin.speed;
      
      // Check collision with basket
      if (coin.y > canvasHeight - 60 && 
          coin.x > basketX - 15 && 
          coin.x < basketX + 65) {
        score += 10;
        return false; // Remove coin
      }
      
      // Remove coins that fell off screen
      return coin.y < canvasHeight;
    });

    this.setData({
      coins: newCoins,
      score: score,
      gameTime: this.data.gameTime + 1
    });
  },

  draw: function () {
    const ctx = this.ctx;
    const { canvasWidth, canvasHeight, basketX, coins } = this.data;

    // Clear canvas
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    // Draw basket
    ctx.setFillStyle('#8B4513');
    ctx.fillRect(basketX, canvasHeight - 40, 50, 30);

    // Draw coins
    ctx.setFillStyle('#FFD700');
    coins.forEach(coin => {
      ctx.beginPath();
      ctx.arc(coin.x + 15, coin.y + 15, 15, 0, 2 * Math.PI);
      ctx.fill();
    });

    ctx.draw();
  },

  moveBasket: function (e) {
    if (!this.data.gameRunning) return;
    
    const touch = e.touches[0];
    const basketX = Math.max(0, Math.min(this.data.canvasWidth - 50, touch.clientX - 25));
    
    this.setData({
      basketX: basketX
    });
  },

  submitScore: function () {
    const token = app.globalData.token;
    wx.request({
      url: 'http://localhost:3000/api/game/submit-score',
      method: 'POST',
      header: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      data: {
        score: this.data.score,
        gameTime: Math.floor(this.data.gameTime / 60), // Convert to seconds
        coins: Math.floor(this.data.score / 100) // 每100分获得1金币
      },
      success: (res) => {
        if (res.data.success) {
          wx.showToast({
            title: '分数提交成功',
            icon: 'success'
          });
          
          // Update global user info
          app.globalData.userInfo.score = res.data.user.score;
          app.globalData.userInfo.coins = res.data.user.coins;
          
          // Show unlocked achievements
          if (res.data.unlockedAchievements && res.data.unlockedAchievements.length > 0) {
            wx.showModal({
              title: '成就解锁',
              content: `恭喜解锁成就：${res.data.unlockedAchievements.map(a => a.name).join(', ')}`,
              showCancel: false
            });
          }
        }
      }
    });
  }
});