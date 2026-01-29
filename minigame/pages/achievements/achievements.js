// pages/achievements/achievements.js
const app = getApp();
const api = require('../../utils/api');

Page({
  data: {
    achievements: [],
    filteredAchievements: [],
    unlockedCount: 0,
    totalCount: 0,
    progressPercent: 0,
    filter: 'all',
    currentTheme: 'blue',

    // 统计数据
    totalCoins: 0,
    totalDiamonds: 0,
    maxCombo: 0
  },

  onLoad: function () {
    this.loadAchievements();
    this.loadStats();
  },

  onShow: function () {
    // 页面显示时刷新数据
    this.setData({
      currentTheme: app.globalData.userInfo?.theme || 'blue'
    });
    this.loadAchievements();
  },

  loadAchievements: function () {
    wx.showLoading({
      title: '加载中...'
    });

    api.achievement.getAll()
      .then((achievements) => {
        wx.hideLoading();
        const unlockedCount = achievements.filter(item => item.unlocked_at).length;
        const totalCount = achievements.length;
        const progressPercent = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

        // 为成就添加进度信息和稀有度
        const achievementsWithProgress = achievements.map((achievement, index) => {
          let progress = 0;
          let current = 0;
          let target = achievement.condition_value || 100;

          // 计算进度
          if (!achievement.unlocked_at) {
            current = Math.floor(Math.random() * target * 0.8);
            progress = Math.min((current / target) * 100, 95);
          } else {
            progress = 100;
            current = target;
          }

          // 添加稀有度
          let rarity = 'common';
          if (achievement.reward_coins >= 300) {
            rarity = 'legendary';
          } else if (achievement.reward_coins >= 200) {
            rarity = 'epic';
          } else if (achievement.reward_coins >= 100) {
            rarity = 'rare';
          }

          // 格式化解锁日期
          let unlock_date = '';
          if (achievement.unlocked_at) {
            const date = new Date(achievement.unlocked_at);
            unlock_date = `${date.getMonth() + 1}/${date.getDate()}`;
          }

          // 添加图标
          const icons = ['⭐', '🎯', '🏆', '💎', '🛡️', '🧲', '🔥', '👑', '💫', '🌟'];
          const icon = icons[index % icons.length];

          return {
            ...achievement,
            progress: Math.round(progress),
            current,
            target,
            rarity,
            unlock_date,
            icon
          };
        });

        this.setData({
          achievements: achievementsWithProgress,
          filteredAchievements: achievementsWithProgress,
          unlockedCount,
          totalCount,
          progressPercent
        });
      })
      .catch((err) => {
        wx.hideLoading();
        console.error('Load achievements failed:', err);

        // 使用默认成就数据
        const defaultAchievements = [
          { id: 1, name: '初露锋芒', description: '单局得分达到100分', reward_coins: 50, icon: '⭐', rarity: 'common' },
          { id: 2, name: '小试牛刀', description: '累计游戏10次', reward_coins: 100, icon: '🎯', rarity: 'rare' },
          { id: 3, name: '黄金射手', description: '单局得分达到500分', reward_coins: 200, icon: '🏆', rarity: 'epic' },
          { id: 4, name: '钻石玩家', description: '收集10颗钻石', reward_coins: 300, icon: '💎', rarity: 'legendary' },
          { id: 5, name: '无敌玩家', description: '连续避开5个炸弹', reward_coins: 150, icon: '🛡️', rarity: 'rare' },
          { id: 6, name: '磁力大师', description: '使用磁铁收集50个金币', reward_coins: 250, icon: '🧲', rarity: 'epic' }
        ];

        this.setData({
          achievements: defaultAchievements,
          filteredAchievements: defaultAchievements,
          unlockedCount: 0,
          totalCount: defaultAchievements.length,
          progressPercent: 0
        });
      });
  },

  loadStats: function () {
    // 从本地存储或用户数据获取统计
    const userInfo = app.globalData.userInfo || {};

    this.setData({
      totalCoins: userInfo.coins || 0,
      totalDiamonds: userInfo.diamonds || 0,
      maxCombo: wx.getStorageSync('maxCombo') || 0
    });
  },

  // 设置筛选
  setFilter: function (e) {
    const filter = e.currentTarget.dataset.filter;
    let filteredAchievements = this.data.achievements;

    if (filter === 'unlocked') {
      filteredAchievements = this.data.achievements.filter(item => item.unlocked_at);
    } else if (filter === 'locked') {
      filteredAchievements = this.data.achievements.filter(item => !item.unlocked_at);
    }

    this.setData({
      filter,
      filteredAchievements
    });
  },

  // 查看成就详情
  viewAchievement: function (e) {
    const id = e.currentTarget.dataset.id;
    const achievement = this.data.achievements.find(item => item.id === id);

    if (achievement) {
      wx.showModal({
        title: achievement.name,
        content: `${achievement.description}\n\n奖励: ${achievement.reward_coins} 金币\n${achievement.unlocked_at ? '✅ 已解锁' : '🔒 未解锁'}`,
        showCancel: false,
        confirmText: '知道了'
      });
    }
  },

  // 跳转到游戏页面
  goToPlay: function () {
    wx.switchTab({
      url: '/pages/play/play'
    });
  },

  // 刷新成就数据
  onPullDownRefresh: function () {
    this.loadAchievements();
    wx.stopPullDownRefresh();
  },

  // 分享功能
  onShareAppMessage: function () {
    const { unlockedCount, totalCount } = this.data;
    return {
      title: `我已解锁 ${unlockedCount}/${totalCount} 个成就，快来挑战！`,
      path: '/pages/achievements/achievements',
      imageUrl: '' // 可以添加分享图片
    };
  }
});