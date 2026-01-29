// pages/achievements/achievements.js
const app = getApp();

Page({
  data: {
    achievements: []
  },

  onLoad: function () {
    this.loadAchievements();
  },

  loadAchievements: function () {
    const token = app.globalData.token;
    wx.request({
      url: 'http://localhost:3000/api/achievement',
      method: 'GET',
      header: {
        'Authorization': `Bearer ${token}`
      },
      success: (res) => {
        if (res.data) {
          this.setData({
            achievements: res.data
          });
        }
      },
      fail: (err) => {
        console.error('Load achievements failed:', err);
      }
    });
  }
});