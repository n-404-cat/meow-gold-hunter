// pages/leaderboard/leaderboard.js
const app = getApp();
const api = require('../../utils/api');

Page({
  data: {
    leaderboard: [],
    myRank: null,
    myScore: 0,
    isLoading: true,
    currentTheme: 'blue'
  },

  onLoad: function () {
    this.loadLeaderboard();
  },

  onShow: function () {
    // 每次显示时刷新排行榜
    this.setData({
      currentTheme: app.globalData.userInfo?.theme || 'blue'
    });
    this.loadLeaderboard();
  },

  loadLeaderboard: function () {
    this.setData({ isLoading: true });

    api.user.getLeaderboard()
      .then((leaderboard) => {
        // 计算我的排名
        const userInfo = app.globalData.userInfo;
        let myRank = null;
        let myScore = 0;

        if (userInfo && userInfo.id) {
          const myIndex = leaderboard.findIndex(item => item.id === userInfo.id);
          if (myIndex !== -1) {
            myRank = myIndex + 1;
            myScore = leaderboard[myIndex].score;
          }
        }

        // 添加随机趋势（模拟）
        const leaderboardWithTrend = leaderboard.map((item, index) => ({
          ...item,
          streak: Math.random() > 0.7 ? Math.floor(Math.random() * 10) + 1 : 0,
          isVip: Math.random() > 0.8
        }));

        this.setData({
          leaderboard: leaderboardWithTrend,
          myRank,
          myScore,
          isLoading: false
        });
      })
      .catch((err) => {
        console.error('Load leaderboard failed:', err);
        this.setData({ isLoading: false });

        // 使用测试数据
        const testData = [
          { id: 1, nickname: '金币王者', score: 9999, avatar_url: '', isVip: true, streak: 8 },
          { id: 2, nickname: '接币达人', score: 8888, avatar_url: '', isVip: false, streak: 5 },
          { id: 3, nickname: '神手玩家', score: 7777, avatar_url: '', isVip: true, streak: 3 },
          { id: 4, nickname: '快手小子', score: 6666, avatar_url: '', isVip: false, streak: 0 },
          { id: 5, nickname: '金币猎人', score: 5555, avatar_url: '', isVip: false, streak: 2 }
        ];

        this.setData({
          leaderboard: testData,
          myRank: null,
          myScore: 0
        });
      });
  },

  // 查看玩家资料
  viewProfile: function (e) {
    const id = e.currentTarget.dataset.id;
    const player = this.data.leaderboard.find(item => item.id === id);

    if (player) {
      wx.showModal({
        title: player.nickname || '玩家',
        content: `最高分: ${player.score}\n${player.isVip ? '⭐ VIP玩家' : ''}${player.streak > 0 ? `\n🔥 ${player.streak}连胜` : ''}`,
        showCancel: false,
        confirmText: '知道了'
      });
    }
  },

  // 前往游戏页面
  goToPlay: function () {
    wx.switchTab({
      url: '/pages/play/play'
    });
  },

  // 下拉刷新
  onPullDownRefresh: function () {
    this.loadLeaderboard();
    wx.stopPullDownRefresh();
  },

  // 分享功能
  onShareAppMessage: function () {
    const { myRank, myScore } = this.data;
    const title = myRank
      ? `我在接金币游戏排名第${myRank}名，得分${myScore}分！快来挑战我！`
      : '🏆 接金币游戏排行榜 - 看看谁是最强玩家！';

    return {
      title,
      path: '/pages/leaderboard/leaderboard',
      imageUrl: ''
    };
  }
});