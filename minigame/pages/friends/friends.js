const app = getApp();
const api = require('../../utils/api');

Page({
  data: {
    currentTheme: 'blue',
    friends: [],
    searchKeyword: '',
    showInvite: false,
    myId: 0
  },

  onLoad: function () {
    const userInfo = app.globalData.userInfo;
    this.setData({
      currentTheme: userInfo?.theme || 'blue',
      myId: userInfo?.id || 0
    });
    this.loadFriends();
  },

  loadFriends: function () {
    wx.showLoading({ title: '加载中...' });
    api.friend.getList()
      .then((friends) => {
        wx.hideLoading();
        this.setData({ friends });
      })
      .catch((err) => {
        wx.hideLoading();
        console.error('Load friends failed:', err);
      });
  },

  inputFriendId: function (e) {
    this.setData({ searchKeyword: e.detail.value });
  },

  addFriend: function () {
    const friendId = this.data.searchKeyword;
    if (!friendId) {
      wx.showToast({ title: '请输入朋友ID', icon: 'none' });
      return;
    }

    if (parseInt(friendId) === this.data.myId) {
      wx.showToast({ title: '不能添加自己哦', icon: 'none' });
      return;
    }

    api.friend.addFriend(friendId)
      .then(() => {
        wx.showToast({ title: '添加成功', icon: 'success' });
        this.setData({ searchKeyword: '' });
        this.loadFriends();
      })
      .catch((err) => {
        wx.showToast({ title: '添加失败', icon: 'none' });
      });
  },

  challengeFriend: function (e) {
    const friend = e.currentTarget.dataset.friend;
    wx.showModal({
      title: '发起对战',
      content: `要挑战 ${friend.nickname} 吗？`,
      success: (res) => {
        if (res.confirm) {
          api.battle.create(friend.id)
            .then((res) => {
              wx.showToast({ title: '邀请已发送', icon: 'success' });
              // 跳转到对战详情或直接开始游戏
              // 这里简化为直接进入游戏页面并标记是对战
              wx.navigateTo({
                url: `/pages/play/play?battleId=${res.battleId}&opponentId=${friend.id}`
              });
            })
            .catch(() => {
              wx.showToast({ title: '发起失败', icon: 'none' });
            });
        }
      }
    });
  }
});