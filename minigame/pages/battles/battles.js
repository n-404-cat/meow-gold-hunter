const app = getApp();
const api = require('../../utils/api');

Page({
  data: {
    currentTheme: 'blue',
    battles: [],
    opponentId: '',
    myId: 0
  },

  onLoad: function () {
    const userInfo = app.globalData.userInfo;
    this.setData({
      currentTheme: userInfo?.theme || 'blue',
      myId: userInfo?.id || 0
    });
    this.loadBattles();
  },

  onShow: function () {
    this.loadBattles();
  },

  loadBattles: function () {
    wx.showLoading({ title: '加载中...' });
    api.battle.getList()
      .then((battles) => {
        wx.hideLoading();
        this.setData({ battles });
      })
      .catch((err) => {
        wx.hideLoading();
        console.error('Load battles failed:', err);
      });
  },

  inputOpponentId: function (e) {
    this.setData({ opponentId: e.detail.value });
  },

  createBattle: function () {
    const opponentId = this.data.opponentId;
    if (!opponentId) {
      wx.showToast({ title: '请输入对手ID', icon: 'none' });
      return;
    }

    if (parseInt(opponentId) === this.data.myId) {
      wx.showToast({ title: '不能挑战自己哦', icon: 'none' });
      return;
    }

    api.battle.create(opponentId)
      .then((res) => {
        wx.showToast({ title: '挑战已发起', icon: 'success' });
        this.setData({ opponentId: '' });
        this.loadBattles();
      })
      .catch(() => {
        wx.showToast({ title: '创建挑战失败', icon: 'none' });
      });
  }
});