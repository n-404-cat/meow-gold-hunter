//app.js
const api = require('./utils/api');

App({
  onLaunch: function () {
    // 小程序启动时的初始化
    console.log('App Launch');
    console.log('API loaded:', !!api);

    // 检查本地存储的登录状态
    const token = wx.getStorageSync('token');
    if (token) {
      this.globalData.token = token;
      // 这里可以添加获取用户信息的逻辑，但暂时保持简单
    }

    this.initTabBar();
  },

  // 动态配置底部导航栏
  initTabBar: function () {
    // 暂时简化tabBar配置，避免可能的兼容性问题
    const tabBarConfig = {
      color: "#7A7E83",
      selectedColor: "#3cc51f",
      backgroundColor: "#ffffff",
      list: [
        {
          pagePath: "pages/index/index",
          text: "首页"
        },
        {
          pagePath: "pages/leaderboard/leaderboard",
          text: "排行榜"
        },
        {
          pagePath: "pages/achievements/achievements",
          text: "成就"
        }
      ]
    };

    // 暂时移除动态图标配置，避免SVG兼容性问题
    wx.setTabBarStyle({
      color: tabBarConfig.color,
      selectedColor: tabBarConfig.selectedColor,
      backgroundColor: tabBarConfig.backgroundColor
    });
  },

  // 更新tabBar配置
  updateTabBar: function () {
    this.initTabBar();
  },

  // 统一退出登录逻辑
  logout: function () {
    wx.removeStorageSync('token');
    this.globalData.token = null;
    this.globalData.userInfo = null;

    const pages = getCurrentPages();
    if (pages.length > 0) {
      const currentPage = pages[pages.length - 1].route;
      if (currentPage !== 'pages/index/index') {
        wx.switchTab({ url: '/pages/index/index' });
      } else {
        pages[pages.length - 1].setData({
          isLoggedIn: false,
          userInfo: null
        });
      }
    }
  },

  globalData: {
    userInfo: null,
    token: null
  }
});