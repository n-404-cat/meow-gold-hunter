// pages/index/index.js
const app = getApp();
const api = require('../../utils/api');

Page({
  data: {
    userInfo: null,
    isLoggedIn: false,
    score: 0,
    coins: 0,
    currentTheme: 'blue',
    hasCheckedInToday: false
  },

  onLoad: function () {
    this.checkLoginStatus();
  },

  onShow: function () {
    // 每次页面显示时检查登录状态和刷新数据
    this.checkLoginStatus();
    if (this.data.isLoggedIn) {
      this.loadUserProfile();
      this.loadAchievementsCount();
    }
  },

  checkLoginStatus: function () {
    const token = wx.getStorageSync('token');
    if (token) {
      app.globalData.token = token;
      // 如果已经有用户信息，直接设置
      if (app.globalData.userInfo) {
        this.setData({
          userInfo: app.globalData.userInfo,
          isLoggedIn: true,
          score: app.globalData.userInfo.score || 0,
          coins: app.globalData.userInfo.coins || 0,
          currentTheme: app.globalData.userInfo.theme || 'blue'
        });
      } else {
        // 否则从服务器获取
        this.setData({
          isLoggedIn: true
        });
        this.loadUserProfile();
      }
    } else {
      // 没有token，清除状态
      this.setData({
        userInfo: null,
        isLoggedIn: false,
        score: 0,
        coins: 0
      });
    }
  },

  login: function () {
    wx.login({
      success: (loginRes) => {
        if (loginRes.code) {
          // 获取用户信息
          this.getUserProfile(loginRes.code);
        } else {
          console.log('登录失败！' + loginRes.errMsg);
          wx.showToast({
            title: '登录失败',
            icon: 'none'
          });
        }
      },
      fail: (err) => {
        console.log('wx.login失败:', err);
        wx.showToast({
          title: '登录失败',
          icon: 'none'
        });
      }
    });
  },

  getUserProfile: function (code) {
    wx.getUserProfile({
      desc: '用于完善个人资料',
      success: (userRes) => {
        console.log('获取用户信息成功:', userRes);
        // 将微信用户信息传递给登录API
        this.requestLogin(code, userRes.userInfo);
      },
      fail: (err) => {
        console.log('获取用户信息失败:', err);
        // 如果用户拒绝授权，使用默认信息
        this.requestLogin(code, null);
      }
    });
  },

  requestLogin: function (code, userInfo = null) {
    const loginData = { code };
    if (userInfo) {
      loginData.userInfo = userInfo;
    }

    wx.showLoading({ title: '登录中...' });

    api.auth.login(loginData)
      .then((res) => {
        wx.hideLoading();
        if (res && res.token && res.user) {
          wx.setStorageSync('token', res.token);
          app.globalData.token = res.token;
          app.globalData.userInfo = res.user;
          this.setData({
            userInfo: res.user,
            isLoggedIn: true,
            score: res.user.score || 0,
            coins: res.user.coins || 0,
            currentTheme: res.user.theme || 'blue'
          });

          wx.showToast({
            title: '欢迎回来！',
            icon: 'success'
          });

          // 加载成就数量
          this.loadAchievementsCount();
        } else {
          console.error('Invalid login response:', res);
          wx.showToast({
            title: '登录响应格式错误',
            icon: 'none'
          });
        }
      })
      .catch((err) => {
        wx.hideLoading();
        console.error('Login failed:', err);
        wx.showToast({
          title: '登录失败',
          icon: 'none'
        });
      });
  },

  loadUserProfile: function () {
    api.user.getProfile()
      .then((userData) => {
        if (userData && userData.id) {
          app.globalData.userInfo = userData;
          this.setData({
            userInfo: userData,
            score: userData.score || 0,
            coins: userData.coins || 0,
            hasCheckedInToday: this.checkIfCheckedIn(userData.lastCheckin)
          });
        } else {
          console.error('Invalid user data:', userData);
          this.logout();
        }
      })
      .catch((err) => {
        console.error('Load profile failed:', err);
        // 如果是因为未登录（token失效等），则执行退出并显示登录界面
        this.logout();
      });
  },

  loadAchievementsCount: function () {
    api.achievement.getAll()
      .then((achievements) => {
        const unlockedCount = achievements.filter(item => item.unlocked_at).length;
        this.setData({
          unlockedAchievements: unlockedCount
        });
      })
      .catch((err) => {
        console.error('Load achievements count failed:', err);
      });
  },

  logout: function () {
    wx.removeStorageSync('token');
    app.globalData.token = null;
    app.globalData.userInfo = null;
    this.setData({
      userInfo: null,
      isLoggedIn: false,
      score: 0,
      coins: 0,
      unlockedAchievements: 0
    });
  },

  updateProfile: function () {
    wx.getUserProfile({
      desc: '用于更新个人资料',
      success: (res) => {
        console.log('获取用户信息成功:', res);
        this.updateUserProfile(res.userInfo);
      },
      fail: (err) => {
        console.log('用户拒绝授权:', err);
        wx.showToast({
          title: '需要授权才能更新资料',
          icon: 'none'
        });
      }
    });
  },

  updateUserProfile: function (userInfo) {
    wx.showLoading({
      title: '更新中...'
    });

    api.auth.updateProfile({
      nickname: userInfo.nickName,
      avatarUrl: userInfo.avatarUrl
    })
      .then((updatedUser) => {
        wx.hideLoading();
        // 更新本地存储的用户信息
        app.globalData.userInfo = updatedUser;
        this.setData({
          userInfo: updatedUser
        });

        wx.showToast({
          title: '资料更新成功',
          icon: 'success'
        });
      })
      .catch((err) => {
        wx.hideLoading();
        console.error('Update profile failed:', err);
        wx.showToast({
          title: '更新失败',
          icon: 'none'
        });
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
  },

  goToShop: function () {
    wx.navigateTo({
      url: '/pages/shop/shop'
    });
  },

  goToDaily: function () {
    if (!this.data.isLoggedIn || this.data.isCheckingIn || this.data.hasCheckedInToday) {
      if (this.data.hasCheckedInToday) {
        wx.showToast({ title: '今天已经领过奖啦', icon: 'success' });
      }
      return;
    }

    this.setData({ isCheckingIn: true });

    api.user.checkin()
      .then((res) => {
        this.setData({ isCheckingIn: false });
        if (res.success) {
          wx.showModal({
            title: '签到成功',
            content: `奖励：🪙 ${res.reward.coins} 金币, 💎 ${res.reward.diamonds} 钻石`,
            showCancel: false
          });
          // 刷新用户信息
          this.loadUserProfile();
          this.setData({ hasCheckedInToday: true });
        }
      })
      .catch((err) => {
        this.setData({ isCheckingIn: false });
        console.error('Checkin failed:', err);
        wx.showToast({
          title: '今天已经签到过了哦',
          icon: 'none'
        });
      });
  },

  goToLeaderboard: function () {
    wx.navigateTo({
      url: '/pages/leaderboard/leaderboard'
    });
  },

  goToAchievements: function () {
    wx.navigateTo({
      url: '/pages/achievements/achievements'
    });
  },

  goToSettings: function () {
    wx.navigateTo({
      url: '/pages/settings/settings'
    });
  },

  checkIfCheckedIn: function (lastCheckin) {
    if (!lastCheckin) return false;
    const today = new Date(new Date().getTime() + (8 * 60 * 60 * 1000)).toISOString().split('T')[0];
    const lastDate = new Date(new Date(lastCheckin).getTime() + (8 * 60 * 60 * 1000)).toISOString().split('T')[0];
    return today === lastDate;
  },

  // 分享功能
  onShareAppMessage: function () {
    return {
      title: '🪙 接金币游戏 - 快来挑战你的极限！',
      path: '/pages/index/index',
      imageUrl: '' // 可以添加分享图片
    };
  }
});