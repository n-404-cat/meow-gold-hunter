const app = getApp();

Page({
  data: {
    currentTheme: 'blue',
    coins: 0,
    diamonds: 0,
    activeTab: 'items',
    tabs: [
      { id: 'items', name: '道具' },
      { id: 'skins', name: '皮肤' },
      { id: 'effects', name: '特效' }
    ],
    items: [
      { id: 1, type: 'items', name: '磁铁之源', description: '永久增加磁铁持续时间1秒', icon: '🧲', price: 500, currency: 'coins', owned: false },
      { id: 2, type: 'items', name: '护盾核心', description: '永久增加护盾持续时间1秒', icon: '🛡️', price: 500, currency: 'coins', owned: false },
      { id: 3, type: 'skins', name: '黄金篮子', description: '尊贵的纯金打造', icon: '🧺', price: 2000, currency: 'coins', tag: '稀有', owned: false },
      { id: 4, type: 'skins', name: '赛博空间', description: '未来科技感的篮子', icon: '🛸', price: 50, currency: 'diamonds', tag: '史诗', owned: false },
      { id: 5, type: 'effects', name: '星辰拖尾', description: '篮子移动时留下星光', icon: '✨', price: 30, currency: 'diamonds', tag: '史诗', owned: false }
    ],
    filteredItems: []
  },

  onLoad: function () {
    const userInfo = app.globalData.userInfo || {};
    this.setData({
      currentTheme: userInfo.theme || 'blue',
      coins: userInfo.coins || 0,
      diamonds: userInfo.diamonds || 0
    });
    this.filterItems();
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ activeTab: tab });
    this.filterItems();
  },

  filterItems() {
    const filtered = this.data.items.filter(item => item.type === this.data.activeTab);
    this.setData({ filteredItems: filtered });
  },

  buyItem(e) {
    const item = e.currentTarget.dataset.item;
    if (item.owned) {
      wx.showToast({ title: '已拥有该物品', icon: 'none' });
      return;
    }

    const canAfford = item.currency === 'coins' ? this.data.coins >= item.price : this.data.diamonds >= item.price;

    if (!canAfford) {
      wx.showToast({ title: '余额不足', icon: 'none' });
      return;
    }

    wx.showModal({
      title: '确认购买',
      content: `确定要花费 ${item.price} ${item.currency === 'coins' ? '金币' : '钻石'} 购买 ${item.name} 吗？`,
      success: (res) => {
        if (res.confirm) {
          // 这里应该调用接口，现在先模拟成功
          wx.showToast({ title: '购买成功', icon: 'success' });

          // 更新本地状态
          const newItems = this.data.items.map(i => i.id === item.id ? { ...i, owned: true } : i);
          this.setData({
            items: newItems,
            coins: item.currency === 'coins' ? this.data.coins - item.price : this.data.coins,
            diamonds: item.currency === 'diamonds' ? this.data.diamonds - item.price : this.data.diamonds
          });
          this.filterItems();

          // 更新全局数据
          if (app.globalData.userInfo) {
            app.globalData.userInfo.coins = this.data.coins;
            app.globalData.userInfo.diamonds = this.data.diamonds;
          }
        }
      }
    });
  }
});