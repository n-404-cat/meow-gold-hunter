// pages/friends/friends.js
const app = getApp();

Page({
  data: {
    friends: [],
    friendId: ''
  },

  onLoad: function () {
    this.loadFriends();
  },

  loadFriends: function () {
    const token = app.globalData.token;
    wx.request({
      url: 'http://localhost:3000/api/friend/list',
      method: 'GET',
      header: {
        'Authorization': `Bearer ${token}`
      },
      success: (res) => {
        if (res.data) {
          this.setData({
            friends: res.data
          });
        }
      }
    });
  },

  inputFriendId: function (e) {
    this.setData({
      friendId: e.detail.value
    });
  },

  addFriend: function () {
    if (!this.data.friendId) {
      wx.showToast({
        title: '请输入朋友ID',
        icon: 'none'
      });
      return;
    }

    const token = app.globalData.token;
    wx.request({
      url: 'http://localhost:3000/api/friend/add',
      method: 'POST',
      header: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      data: {
        friendId: parseInt(this.data.friendId)
      },
      success: (res) => {
        if (res.data.success) {
          wx.showToast({
            title: '添加成功',
            icon: 'success'
          });
          this.loadFriends();
          this.setData({
            friendId: ''
          });
        } else {
          wx.showToast({
            title: res.data.error || '添加失败',
            icon: 'none'
          });
        }
      }
    });
  }
});