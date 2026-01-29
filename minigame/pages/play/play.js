// pages/play/play.js
const app = getApp();
const api = require('../../utils/api');

Page({
  data: {
    canvasWidth: 375,
    canvasHeight: 450, // 对应 900rpx
    score: 0,
    coinsCollected: 0,
    gameRunning: false,
    isPaused: false,
    basketX: 150,
    coins: [],
    gameTime: 0,
    formattedTime: '0s',
    showSettings: true,
    showRules: false,
    showGuide: false,
    isFirstTime: true,
    currentGuideStep: 0,
    currentTheme: 'blue',

    // 新增游戏数据
    currentLevel: 1,
    levelScore: 0,
    combo: 0,
    maxCombo: 0,
    diamonds: 0,
    bombsAvoided: 0,
    magnetCoins: 0,
    levelComplete: false,

    // 道具状态
    activePowerups: {},

    // 难度设置
    selectedDifficulty: 'normal',
    difficultyOptions: [
      { value: 'easy', label: '简单' },
      { value: 'normal', label: '普通' },
      { value: 'hard', label: '困难' },
      { value: 'expert', label: '专家' }
    ],

    // 金币掉落方式
    selectedDropMode: 'normal',
    dropModeOptions: [
      { value: 'normal', label: '普通模式' },
      { value: 'wave', label: '波浪挑战' },
      { value: 'spiral', label: '螺旋风暴' },
      { value: 'rain', label: '黄金雨' },
      { value: 'chaos', label: '混沌模式' },
      { value: 'boss', label: 'BOSS挑战' }
    ],

    // 金币类型系统
    coinTypes: {
      normal: { score: 10, color: '#FFD700', size: 15, rarity: 1 },
      gold: { score: 50, color: '#FFA500', size: 20, rarity: 0.3, special: true },
      diamond: { score: 100, color: '#B0E0E6', size: 18, rarity: 0.1, special: true },
      bomb: { score: -20, color: '#FF4500', size: 16, rarity: 0.2, danger: true },
      magnet: { score: 0, color: '#9370DB', size: 14, rarity: 0.15, powerup: 'magnet' },
      shield: { score: 0, color: '#32CD32', size: 14, rarity: 0.15, powerup: 'shield' }
    },

    // 道具系统
    powerups: {
      magnet: { active: false, duration: 5000, effect: '吸引金币' },
      shield: { active: false, duration: 3000, effect: '免疫炸弹' },
      multiplier: { active: false, duration: 10000, effect: '双倍分数', multiplier: 2 }
    },

    // 背景主题
    selectedTheme: 'blue',
    themeOptions: [
      { value: 'blue', label: '天空蓝' },
      { value: 'purple', label: '紫色梦' },
      { value: 'green', label: '森林绿' },
      { value: 'dark', label: '暗色调' }
    ],

    // 难度配置
    difficultyConfig: {
      easy: {
        coinSpeed: 1,
        coinFrequency: 80,
        basketSpeed: 8,
        specialCoinRate: 0.1,
        bombRate: 0.05
      },
      normal: {
        coinSpeed: 2,
        coinFrequency: 50,
        basketSpeed: 6,
        specialCoinRate: 0.2,
        bombRate: 0.1
      },
      hard: {
        coinSpeed: 3,
        coinFrequency: 35,
        basketSpeed: 5,
        specialCoinRate: 0.3,
        bombRate: 0.15
      },
      expert: {
        coinSpeed: 4,
        coinFrequency: 25,
        basketSpeed: 4,
        specialCoinRate: 0.4,
        bombRate: 0.2
      }
    },

    // 关卡系统
    levelConfig: {
      1: { name: '新手村', targetScore: 100, timeLimit: 60, bgColor: '#87CEEB' },
      2: { name: '金币镇', targetScore: 300, timeLimit: 90, bgColor: '#FFD700' },
      3: { name: '钻石城', targetScore: 600, timeLimit: 120, bgColor: '#B0E0E6' },
      4: { name: '传奇殿堂', targetScore: 1000, timeLimit: 180, bgColor: '#9370DB' },
      5: { name: '无尽模式', targetScore: -1, timeLimit: -1, bgColor: '#FF6B6B' }
    },

    // 成就系统增强
    achievements: [
      { id: 1, name: '初露锋芒', desc: '单局得分达到100分', icon: '⭐', reward: 50 },
      { id: 2, name: '小试牛刀', desc: '累计游戏10次', icon: '🎯', reward: 100 },
      { id: 3, name: '黄金射手', desc: '单局得分达到500分', icon: '🏆', reward: 200 },
      { id: 4, name: '钻石玩家', desc: '收集10颗钻石', icon: '💎', reward: 300 },
      { id: 5, name: '无敌玩家', desc: '连续避开5个炸弹', icon: '🛡️', reward: 150 },
      { id: 6, name: '磁力大师', desc: '使用磁铁收集50个金币', icon: '🧲', reward: 250 }
    ],

    // 主题配置
    themeConfig: {
      blue: { bgColor: '#87CEEB', basketColor: '#8B4513', coinColor: '#FFD700' },
      purple: { bgColor: '#9370DB', basketColor: '#4B0082', coinColor: '#FFD700' },
      green: { bgColor: '#32CD32', basketColor: '#228B22', coinColor: '#FFD700' },
      dark: { bgColor: '#2F2F2F', basketColor: '#666666', coinColor: '#FFD700' }
    },

    // 游戏规则
    gameRules: {
      title: '游戏规则',
      content: [
        '🎮 游戏目标：移动篮子接住从天而降的金币',
        '👆 操作方法：手指在屏幕上滑动移动篮子',
        '💰 得分规则：每个金币10分，金币掉落到底部消失',
        '⏱️ 时间限制：游戏时间越长，难度越大',
        '🏆 目标：尽可能获得高分，解锁成就！'
      ]
    },

    // 新手引导
    guideSteps: [
      {
        title: '🎮 欢迎来到接金币游戏！',
        content: '这是一个考验反应速度的小游戏，快来挑战吧！'
      },
      {
        title: '⚙️ 选择游戏难度',
        content: '简单/普通/困难/专家，不同难度影响金币速度和掉落频率'
      },
      {
        title: '💫 选择掉落方式',
        content: '随机/波浪/螺旋/雨点，每种掉落方式都有独特的游戏体验'
      },
      {
        title: '🎯 开始游戏',
        content: '手指在屏幕上滑动移动篮子，接住金币获得分数！'
      }
    ]
  },

  onLoad: function (options) {
    this.ctx = wx.createCanvasContext('gameCanvas', this);
    this.timer = null;
    this.touchStartX = 0;
    this.lastCoinTime = 0;
    this.waveOffset = 0;
    this.battleId = options.battleId || null;

    // 检查登录状态
    if (!app.globalData.token || !app.globalData.userInfo) {
      wx.showModal({
        title: '提示',
        content: '请先登录后再开始游戏',
        showCancel: false,
        success: () => {
          wx.switchTab({
            url: '/pages/index/index'
          });
        }
      });
      return;
    }

    // 检查是否是第一次使用
    const isFirstTime = wx.getStorageSync('game_first_time');
    this.setData({
      currentTheme: app.globalData.userInfo?.theme || 'blue'
    });
    if (!isFirstTime) {
      this.setData({
        showGuide: true,
        isFirstTime: true
      });
    }
  },

  onReady: function () {
    console.log('Canvas ready, drawing initial state');

    // 获取canvas的实际尺寸
    const query = wx.createSelectorQuery();
    query.select('#gameCanvas').boundingClientRect((rect) => {
      if (rect) {
        console.log('Canvas actual size:', rect.width, rect.height);
        // 更新canvas逻辑尺寸
        this.setData({
          canvasWidth: rect.width,
          canvasHeight: rect.height
        });
      }
    }).exec();

    this.draw();
  },

  // 设置选择方法
  selectDifficulty: function (e) {
    const difficulty = e.currentTarget.dataset.difficulty;
    this.setData({
      selectedDifficulty: difficulty
    });
  },

  selectDropMode: function (e) {
    const mode = e.currentTarget.dataset.mode;
    this.setData({
      selectedDropMode: mode
    });
  },

  selectTheme: function (e) {
    const theme = e.currentTarget.dataset.theme;
    this.setData({
      selectedTheme: theme
    });
    this.draw(); // 重新绘制背景
  },

  // 触摸事件处理
  onTouchStart: function (e) {
    this.touchStartX = e.touches[0].clientX;
  },

  onTouchEnd: function (e) {
    // 可以在这里添加手势识别
  },

  // 暂停和恢复
  pauseGame: function () {
    this.setData({
      isPaused: !this.data.isPaused
    });
    if (this.data.isPaused) {
      if (this.timer) {
        clearTimeout(this.timer);
        this.timer = null;
      }
    } else {
      this.gameLoop();
    }
  },

  resumeGame: function () {
    this.setData({
      isPaused: false
    });
    this.gameLoop();
  },

  // 游戏规则相关方法
  showGameRules: function () {
    this.setData({
      showRules: true
    });
  },

  hideGameRules: function () {
    this.setData({
      showRules: false
    });
  },

  // 引导相关方法
  nextGuide: function () {
    const currentStep = this.data.currentGuideStep || 0;
    const nextStep = currentStep + 1;

    if (nextStep >= this.data.guideSteps.length) {
      // 引导完成
      this.setData({
        showGuide: false,
        currentGuideStep: 0
      });
      wx.setStorageSync('game_first_time', true);
    } else {
      this.setData({
        currentGuideStep: nextStep
      });
    }
  },

  skipGuide: function () {
    this.setData({
      showGuide: false,
      currentGuideStep: 0
    });
    wx.setStorageSync('game_first_time', true);
  },

  startGame: function () {
    console.log('Starting game...');
    // 标记已不是第一次使用
    wx.setStorageSync('game_first_time', true);

    this.setData({
      gameRunning: true,
      isPaused: false,
      score: 0,
      coinsCollected: 0,
      coins: [],
      gameTime: 0,
      formattedTime: '0s',
      combo: 0,
      maxCombo: 0,
      diamonds: 0,
      bombsAvoided: 0,
      magnetCoins: 0,
      levelScore: 0,
      levelComplete: false,
      activePowerups: {},
      showSettings: false,
      showGuide: false
    }, () => {
      console.log('Game state set, initializing canvas');

      const query = wx.createSelectorQuery();
      query.select('#gameCanvas').boundingClientRect((rect) => {
        if (rect) {
          console.log('Canvas actual size:', rect.width, rect.height);
          this.setData({
            canvasWidth: rect.width,
            canvasHeight: rect.height
          });

          this.ctx = wx.createCanvasContext('gameCanvas', this);
          this.draw();
          this.gameLoop();
        } else {
          this.ctx = wx.createCanvasContext('gameCanvas', this);
          this.draw();
          this.gameLoop();
        }
      }).exec();
    });
  },

  stopGame: function () {
    this.setData({
      gameRunning: false
    });
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.submitScore();
  },

  gameLoop: function () {
    if (!this.data.gameRunning) return;

    this.update();
    this.draw();

    // 使用 setTimeout 实现游戏循环，每16ms更新一次（约60FPS）
    this.timer = setTimeout(() => {
      this.gameLoop();
    }, 16);
  },

  update: function () {
    if (this.data.isPaused) return;

    const { coins, basketX, canvasWidth, canvasHeight, selectedDifficulty, selectedDropMode, gameTime } = this.data;
    const config = this.data.difficultyConfig[selectedDifficulty];
    let newCoins = [...coins];
    let score = this.data.score;
    let coinsCollected = this.data.coinsCollected;

    // Generate new coins based on difficulty and drop mode
    this.lastCoinTime++;
    if (this.lastCoinTime >= config.coinFrequency) {
      this.generateCoins(newCoins, canvasWidth, config.coinSpeed, selectedDropMode, gameTime);
      this.lastCoinTime = 0;
    }

    // Update coin positions and handle collisions
    newCoins = newCoins.filter(coin => {
      coin.y += coin.speed;

      // Check collision with basket
      const basketLeft = basketX - 15;
      const basketRight = basketX + 65;
      const basketTop = canvasHeight - 60;

      if (coin.y > basketTop &&
        coin.x + coin.size > basketLeft &&
        coin.x < basketRight) {

        // 处理不同类型的金币
        if (coin.danger) {
          // 炸弹
          if (!this.data.activePowerups.shield?.active) {
            score -= Math.abs(coin.score);
            this.showEffect('💥', coin.x, coin.y, '#FF4500');
          } else {
            this.showEffect('🛡️', coin.x, coin.y, '#32CD32');
          }
        } else if (coin.powerup) {
          // 道具
          this.activatePowerup(coin.powerup);
          this.showEffect('✨', coin.x, coin.y, coin.color);
        } else {
          // 普通金币 - 连击系统
          const multiplier = this.data.activePowerups.multiplier?.active ? this.data.activePowerups.multiplier.multiplier : 1;
          score += coin.score * multiplier;

          // 更新连击
          const newCombo = this.data.combo + 1;
          const newMaxCombo = Math.max(this.data.maxCombo, newCombo);

          if (coin.type === 'diamond') {
            this.setData({
              diamonds: this.data.diamonds + 1,
              combo: newCombo,
              maxCombo: newMaxCombo
            });
          } else {
            this.setData({
              combo: newCombo,
              maxCombo: newMaxCombo
            });
          }

          // 连击奖励
          if (newCombo >= 10) {
            score += 50; // 10连击奖励
            this.showEffect('🔥连击!', coin.x, coin.y, '#FF6B6B');
          }

          this.showEffect('+' + (coin.score * multiplier), coin.x, coin.y, coin.color);
        }

        coinsCollected += 1;
        return false; // Remove coin
      }

      // 磁力效果
      if (this.data.activePowerups.magnet?.active && coin.y > canvasHeight - 150) {
        const basketCenter = basketX + 25;
        const attraction = 2;
        if (coin.x < basketCenter - 10) {
          coin.x += attraction;
        } else if (coin.x > basketCenter + 10) {
          coin.x -= attraction;
        }
        this.setData({ magnetCoins: this.data.magnetCoins + 1 });
      }

      // Remove coins that fell off screen
      if (coin.y >= canvasHeight) {
        if (coin.danger) {
          // 成功避开炸弹
          this.setData({ bombsAvoided: this.data.bombsAvoided + 1 });
        }
        return false;
      }

      return true;
    });

    const newGameTime = gameTime + 1;
    const formattedTime = Math.floor(newGameTime / 60) + 's';

    // 检查关卡升级
    const currentLevel = this.data.currentLevel;
    const levelConfig = this.data.levelConfig[currentLevel];
    const newLevelScore = score;

    let levelComplete = false;
    if (levelConfig.targetScore > 0 && newLevelScore >= levelConfig.targetScore) {
      levelComplete = true;
      // 自动升级到下一关
      const nextLevel = Math.min(currentLevel + 1, Object.keys(this.data.levelConfig).length);
      if (nextLevel !== currentLevel) {
        wx.showToast({
          title: `恭喜进入${this.data.levelConfig[nextLevel].name}！`,
          icon: 'success',
          duration: 2000
        });
      }
    }

    this.setData({
      coins: newCoins,
      score: score,
      coinsCollected: coinsCollected,
      gameTime: newGameTime,
      formattedTime: formattedTime,
      levelScore: newLevelScore,
      levelComplete: levelComplete,
      currentLevel: levelComplete ? Math.min(currentLevel + 1, Object.keys(this.data.levelConfig).length) : currentLevel
    });
  },

  // 生成金币的方法，支持多种类型和掉落方式
  generateCoins: function (coins, canvasWidth, baseSpeed, dropMode, gameTime) {
    const config = this.data.difficultyConfig[this.data.selectedDifficulty];

    // 决定金币类型
    const rand = Math.random();
    let coinType = 'normal';

    if (rand < config.specialCoinRate * 0.3) {
      coinType = 'diamond';
    } else if (rand < config.specialCoinRate * 0.6) {
      coinType = 'gold';
    } else if (rand < config.specialCoinRate + config.bombRate) {
      coinType = 'bomb';
    } else if (rand < config.specialCoinRate + config.bombRate + 0.1) {
      coinType = 'magnet';
    } else if (rand < config.specialCoinRate + config.bombRate + 0.2) {
      coinType = 'shield';
    }

    const coinData = this.data.coinTypes[coinType];
    let coinX = 0;
    let coinY = 0;
    let speed = baseSpeed + Math.random() * 2;

    // 根据掉落模式计算位置
    switch (dropMode) {
      case 'normal':
        coinX = Math.random() * (canvasWidth - coinData.size * 2);
        break;

      case 'wave':
        this.waveOffset += 0.2;
        coinX = (canvasWidth - coinData.size * 2) / 2 + Math.sin(this.waveOffset) * (canvasWidth - coinData.size * 2) / 4;
        break;

      case 'spiral':
        const angle = gameTime * 0.05;
        const radius = Math.min(gameTime, canvasWidth / 4);
        coinX = canvasWidth / 2 + Math.cos(angle) * radius;
        break;

      case 'rain':
        const columns = Math.max(3, Math.floor(gameTime / 30) + 3);
        const columnWidth = canvasWidth / columns;
        const column = Math.floor(Math.random() * columns);
        coinX = column * columnWidth + Math.random() * (columnWidth - coinData.size * 2);
        break;

      case 'chaos':
        // 随机方向和速度
        coinX = Math.random() * (canvasWidth - coinData.size * 2);
        speed = baseSpeed + Math.random() * 4;
        break;

      case 'boss':
        // BOSS模式：密集掉落
        const patterns = ['left', 'center', 'right'];
        const pattern = patterns[Math.floor(Math.random() * patterns.length)];
        switch (pattern) {
          case 'left': coinX = Math.random() * canvasWidth / 3; break;
          case 'center': coinX = canvasWidth / 3 + Math.random() * canvasWidth / 3; break;
          case 'right': coinX = 2 * canvasWidth / 3 + Math.random() * canvasWidth / 3; break;
        }
        speed = baseSpeed * 1.5;
        break;
    }

    coins.push({
      x: Math.max(0, Math.min(canvasWidth - coinData.size * 2, coinX)),
      y: 0,
      speed: speed,
      type: coinType,
      size: coinData.size,
      color: coinData.color,
      score: coinData.score,
      danger: coinData.danger,
      powerup: coinData.powerup
    });
  },

  draw: function () {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const { canvasWidth, canvasHeight, basketX, coins, selectedTheme, themeConfig } = this.data;
    const theme = themeConfig[selectedTheme];

    console.log('Drawing canvas:', canvasWidth, canvasHeight, basketX);

    // Clear canvas with theme background
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    // Fill background
    ctx.setFillStyle(theme.bgColor);
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);



    // Draw basket with theme color - make it more visible
    ctx.setFillStyle(theme.basketColor);
    ctx.fillRect(basketX, canvasHeight - 60, 80, 40); // 增大篮子尺寸

    // Draw basket handle
    ctx.setFillStyle(theme.basketColor);
    ctx.fillRect(basketX + 35, canvasHeight - 80, 10, 20);

    // Draw coins with different types and effects
    coins.forEach(coin => {
      ctx.setFillStyle(coin.color);
      ctx.beginPath();
      ctx.arc(coin.x + coin.size, coin.y + coin.size, coin.size, 0, 2 * Math.PI);
      ctx.fill();

      // Add shine effect
      ctx.setFillStyle('#FFFFFF');
      ctx.beginPath();
      ctx.arc(coin.x + coin.size * 0.7, coin.y + coin.size * 0.7, coin.size * 0.2, 0, 2 * Math.PI);
      ctx.fill();

      // Special effects for different coin types
      if (coin.type === 'bomb') {
        // 炸弹特效：红色闪烁
        const time = Date.now() * 0.01;
        if (Math.sin(time) > 0) {
          ctx.setStrokeStyle('#FF0000');
          ctx.setLineWidth(2);
          ctx.strokeRect(coin.x, coin.y, coin.size * 2, coin.size * 2);
        }
      } else if (coin.powerup) {
        // 道具特效：光晕
        ctx.setStrokeStyle(coin.color);
        ctx.setLineWidth(3);
        ctx.beginPath();
        ctx.arc(coin.x + coin.size, coin.y + coin.size, coin.size + 5, 0, 2 * Math.PI);
        ctx.stroke();
      }
    });

    // Draw active powerups
    this.drawActivePowerups(ctx);

    ctx.draw();
  },

  // 激活道具
  activatePowerup: function (type) {
    const powerups = { ...this.data.activePowerups };

    switch (type) {
      case 'magnet':
        powerups.magnet = {
          active: true,
          duration: 5000,
          startTime: Date.now()
        };
        this.showEffect('🧲激活', this.data.basketX + 25, this.data.canvasHeight - 80, '#9370DB');
        break;

      case 'shield':
        powerups.shield = {
          active: true,
          duration: 3000,
          startTime: Date.now()
        };
        this.showEffect('🛡️激活', this.data.basketX + 25, this.data.canvasHeight - 80, '#32CD32');
        break;
    }

    this.setData({ activePowerups: powerups });
  },

  // 绘制活跃道具状态
  drawActivePowerups: function (ctx) {
    const powerups = this.data.activePowerups;
    let yOffset = 50;

    Object.entries(powerups).forEach(([type, data]) => {
      if (data.active) {
        const remaining = Math.max(0, (data.startTime + data.duration - Date.now()) / data.duration);
        const barWidth = 100;
        const barHeight = 8;

        // 道具图标
        let icon = '';
        switch (type) {
          case 'magnet': icon = '🧲'; break;
          case 'shield': icon = '🛡️'; break;
          case 'multiplier': icon = '✨'; break;
        }

        // 绘制道具状态
        ctx.setFillStyle('#FFFFFF');
        ctx.fillText(icon + ' ' + data.effect, 10, yOffset);

        // 绘制持续时间条
        ctx.setFillStyle('#333333');
        ctx.fillRect(10, yOffset + 5, barWidth, barHeight);

        ctx.setFillStyle('#4CAF50');
        ctx.fillRect(10, yOffset + 5, barWidth * remaining, barHeight);

        yOffset += 40;
      }
    });
  },

  // 显示特效
  showEffect: function (text, x, y, color) {
    // 这里可以实现更复杂的特效动画
    console.log(`Effect: ${text} at (${x}, ${y})`);

    // 简单的分数提示（可以扩展为动画）
    const ctx = this.ctx;
    ctx.setFillStyle(color);
    ctx.setFontSize(16);
    ctx.fillText(text, x, y);
  },

  moveBasket: function (e) {
    if (!this.data.gameRunning || this.data.isPaused) return;

    const touch = e.touches[0];
    const config = this.data.difficultyConfig[this.data.selectedDifficulty];
    const sensitivity = config.basketSpeed / 6; // 归一化灵敏度

    const newBasketX = Math.max(0, Math.min(this.data.canvasWidth - 50, touch.clientX - 25));

    this.setData({
      basketX: newBasketX
    });
  },

  submitScore: function () {
    const scoreData = {
      score: this.data.score,
      gameTime: Math.floor(this.data.gameTime / 60), // Convert to seconds
      coins: this.data.coinsCollected // 实际收集的金币数量
    };

    wx.showLoading({
      title: '提交中...'
    });

    api.game.submitScore(scoreData)
      .then((res) => {
        // 如果是处于对战模式，同时提交对战分数
        if (this.battleId) {
          api.battle.submitScore(this.battleId, this.data.score)
            .then(() => {
              console.log('Battle score submitted');
            });
        }

        wx.hideLoading();
        if (res.success) {
          wx.showToast({
            title: '分数提交成功',
            icon: 'success'
          });

          // Update global user info
          if (app.globalData.userInfo) {
            app.globalData.userInfo.score = res.user.score;
            app.globalData.userInfo.coins = res.user.coins;
          }

          // Show unlocked achievements
          if (res.unlockedAchievements && res.unlockedAchievements.length > 0) {
            wx.showModal({
              title: '成就解锁',
              content: `恭喜解锁成就：${res.unlockedAchievements.map(a => a.name).join(', ')}`,
              showCancel: false
            });
          }
        }
      })
      .catch((err) => {
        wx.hideLoading();
        console.error('Submit score failed:', err);
        wx.showToast({
          title: '提交失败',
          icon: 'none'
        });
      });
  }
});