// API 模块 - 统一管理所有API请求
const API_BASE_URL = 'http://localhost:3000/api';

class ApiClient {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // 获取存储的token - 延迟获取避免循环依赖
  getToken() {
    if (typeof getApp !== 'function') return null;
    try {
      const app = getApp();
      return app.globalData ? app.globalData.token : null;
    } catch (e) {
      return null;
    }
  }

  // 检查登录状态 - 延迟检查
  checkLogin() {
    const token = this.getToken();

    if (!token) {
      wx.showModal({
        title: '提示',
        content: '请先登录',
        showCancel: false,
        success: () => {
          wx.switchTab({
            url: '/pages/index/index'
          });
        }
      });
      return false;
    }
    return true;
  }

  // 通用请求方法
  request(options) {
    const { url, method = 'GET', data = {}, header = {}, needAuth = true } = options;

    // 如果需要认证，检查登录状态
    if (needAuth && !this.checkLogin()) {
      return Promise.reject(new Error('未登录'));
    }

    return new Promise((resolve, reject) => {
      const requestOptions = {
        url: `${this.baseURL}${url}`,
        method,
        data,
        header: {
          'Content-Type': 'application/json',
          ...header
        },
        success: (res) => {
          if (res.statusCode === 200) {
            resolve(res.data);
          } else if (res.statusCode === 401) {
            // Token 失效或未授权
            console.warn('Token expired or unauthorized');
            // 自动清理并跳转
            if (typeof getApp === 'function') {
              const app = getApp();
              if (app.logout) app.logout();
            }
            reject(new Error('登录已过期'));
          } else {
            reject(new Error(`请求失败: ${res.statusCode}`));
          }
        },
        fail: (err) => {
          wx.showToast({
            title: '网络错误',
            icon: 'none'
          });
          reject(err);
        }
      };

      // 如果需要认证，添加token
      if (needAuth) {
        const token = this.getToken();
        if (token) {
          requestOptions.header.Authorization = `Bearer ${token}`;
        }
      }

      wx.request(requestOptions);
    });
  }

  // 登录相关API
  auth = {
    login: (code) => {
      return this.request({
        url: '/auth/login',
        method: 'POST',
        data: { code },
        needAuth: false
      });
    },

    updateProfile: (userData) => {
      return this.request({
        url: '/auth/update-profile',
        method: 'POST',
        data: userData
      });
    },

    updateTheme: (theme) => {
      return this.request({
        url: '/auth/update-profile',
        method: 'POST',
        data: { theme }
      });
    }
  };

  // 用户相关API
  user = {
    getProfile: () => {
      return this.request({
        url: '/user/profile',
        method: 'GET'
      });
    },

    getLeaderboard: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return this.request({
        url: `/user/leaderboard${query ? '?' + query : ''}`,
        method: 'GET',
        needAuth: false
      });
    },

    checkin: () => {
      return this.request({
        url: '/user/checkin',
        method: 'POST'
      });
    }
  };

  // 游戏相关API
  game = {
    submitScore: (scoreData) => {
      return this.request({
        url: '/game/submit-score',
        method: 'POST',
        data: scoreData
      });
    },

    getHistory: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return this.request({
        url: `/game/history${query ? '?' + query : ''}`,
        method: 'GET'
      });
    }
  };

  // 成就相关API
  achievement = {
    getAll: () => {
      return this.request({
        url: '/achievement',
        method: 'GET'
      });
    }
  };

  // 朋友相关API
  friend = {
    getList: () => {
      return this.request({
        url: '/friend/list',
        method: 'GET'
      });
    },

    addFriend: (friendId) => {
      return this.request({
        url: '/friend/add',
        method: 'POST',
        data: { friendId }
      });
    }
  };

  // 对战相关API
  battle = {
    create: (opponentId) => {
      return this.request({
        url: '/battle/create',
        method: 'POST',
        data: { opponentId }
      });
    },

    submitScore: (battleId, score) => {
      return this.request({
        url: `/battle/${battleId}/submit`,
        method: 'POST',
        data: { score }
      });
    },

    getList: () => {
      return this.request({
        url: '/battle/history',
        method: 'GET'
      });
    }
  };
}

// 创建单例实例
const apiClient = new ApiClient();

// 导出API客户端
module.exports = apiClient;