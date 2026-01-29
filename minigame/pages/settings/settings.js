const app = getApp();
const api = require('../../utils/api');

Page({
    data: {
        currentTheme: 'blue',
        userInfo: null,
        regDate: '',
        themes: [
            { value: 'blue', label: '极光蓝' },
            { value: 'purple', label: '暗夜紫' },
            { value: 'sunset', label: '落日粉' },
            { value: 'ocean', label: '清新绿' },
            { value: 'dark', label: '深邃灰' },
            { value: 'fire', label: '烈焰紫' }
        ]
    },

    onLoad: function () {
        const userInfo = app.globalData.userInfo;
        if (userInfo) {
            const date = new Date(userInfo.createdAt || Date.now());
            this.setData({
                userInfo,
                currentTheme: userInfo.theme || 'blue',
                regDate: `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
            });
        }
    },

    selectTheme: function (e) {
        const theme = e.currentTarget.dataset.theme;
        if (theme === this.data.currentTheme) return;

        this.setData({ currentTheme: theme });

        wx.showLoading({ title: '更新中...' });

        api.auth.updateTheme(theme)
            .then((updatedUser) => {
                wx.hideLoading();
                app.globalData.userInfo = updatedUser;
                wx.showToast({
                    title: '主题已应用',
                    icon: 'success'
                });

                // 发送事件通知其他页面更新主题
                // 在小程序中可以通过 globalData 或事件总线实现
            })
            .catch((err) => {
                wx.hideLoading();
                console.error('Update theme failed:', err);
                wx.showToast({
                    title: '设置失败',
                    icon: 'none'
                });
            });
    },

    handleLogout: function () {
        wx.showModal({
            title: '提示',
            content: '确定要退出登录吗？',
            success: (res) => {
                if (res.confirm) {
                    app.logout();
                }
            }
        });
    }
});
