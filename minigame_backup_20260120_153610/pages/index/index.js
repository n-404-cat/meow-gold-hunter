// pages/index/index.js
const app = getApp();

Page({
  data: {
    userInfo: null,
    isLoggedIn: false,
    score: 0,
    coins: 0
  },

  onLoad: function () {
    this.checkLoginStatus();
  },

  onShow: function () {
    if (this.data.isLoggedIn) {
      this.loadUserProfile();
    }
  },

  checkLoginStatus: function () {
    const token = wx.getStorageSync('token');
    if (token) {
      app.globalData.token = token;
      this.setData({
        isLoggedIn: true
      });
      this.loadUserProfile();
    }
  },

  login: function () {
    wx.login({
      success: (res) => {
        if (res.code) {
          this.requestLogin(res.code);
        } else {
          console.log('登录失败！' + res.errMsg);
        }
      }
    });
  },

  requestLogin: function (code) {
    wx.request({
      url: 'http://localhost:3000/api/auth/login',
      method: 'POST',
      data: {
        code: code
      },
      success: (res) => {
        if (res.data.token) {
          wx.setStorageSync('token', res.data.token);
          app.globalData.token = res.data.token;
          app.globalData.userInfo = res.data.user;
          this.setData({
            userInfo: res.data.user,
            isLoggedIn: true,
            score: res.data.user.score,
            coins: res.data.user.coins
          });
        }
      },
      fail: (err) => {
        console.error('Login failed:', err);
      }
    });
  },

  loadUserProfile: function () {
    const token = app.globalData.token;
    wx.request({
      url: 'http://localhost:3000/api/user/profile',
      method: 'GET',
      header: {
        'Authorization': `Bearer ${token}`
      },
      success: (res) => {
        if (res.data) {
          this.setData({
            userInfo: res.data,
            score: res.data.score,
            coins: res.data.coins
          });
        }
      }
    });
  },

  startGame: function () {
    if (!this.data.isLoggedIn) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      });
      return;
    }
    wx.navigateTo({
      url: '/pages/play/play'
    });
  },

  goToFriends: function () {
    wx.navigateTo({
      url: '/pages/friends/friends'
    });
  },

  goToBattles: function () {
    wx.navigateTo({
      url: '/pages/battles/battles'
    });
  }
});