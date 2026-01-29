// pages/battles/battles.js
const app = getApp();

Page({
  data: {
    battles: [],
    opponentId: ''
  },

  onLoad: function () {
    this.loadBattles();
  },

  loadBattles: function () {
    const token = app.globalData.token;
    wx.request({
      url: 'http://localhost:3000/api/battle/history',
      method: 'GET',
      header: {
        'Authorization': `Bearer ${token}`
      },
      success: (res) => {
        if (res.data) {
          this.setData({
            battles: res.data
          });
        }
      }
    });
  },

  inputOpponentId: function (e) {
    this.setData({
      opponentId: e.detail.value
    });
  },

  createBattle: function () {
    if (!this.data.opponentId) {
      wx.showToast({
        title: '请输入对手ID',
        icon: 'none'
      });
      return;
    }

    const token = app.globalData.token;
    wx.request({
      url: 'http://localhost:3000/api/battle/create',
      method: 'POST',
      header: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      data: {
        opponentId: parseInt(this.data.opponentId)
      },
      success: (res) => {
        if (res.data.success) {
          wx.showToast({
            title: '挑战创建成功',
            icon: 'success'
          });
          this.loadBattles();
          this.setData({
            opponentId: ''
          });
        } else {
          wx.showToast({
            title: res.data.error || '创建失败',
            icon: 'none'
          });
        }
      }
    });
  }
});