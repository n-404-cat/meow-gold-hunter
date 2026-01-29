// pages/leaderboard/leaderboard.js
Page({
  data: {
    leaderboard: []
  },

  onLoad: function () {
    this.loadLeaderboard();
  },

  loadLeaderboard: function () {
    wx.request({
      url: 'http://localhost:3000/api/user/leaderboard',
      method: 'GET',
      success: (res) => {
        if (res.data) {
          this.setData({
            leaderboard: res.data
          });
        }
      },
      fail: (err) => {
        console.error('Load leaderboard failed:', err);
      }
    });
  }
});