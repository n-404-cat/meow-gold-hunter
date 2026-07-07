const mockApi = {
  user: {
    getLeaderboard: jest.fn(),
  },
};

function createPageInstance(pageConfig) {
  return {
    ...pageConfig,
    data: JSON.parse(JSON.stringify(pageConfig.data)),
    setData(update) {
      this.data = {
        ...this.data,
        ...update,
      };
    },
  };
}

function flushPromises() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function createDeferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
}

describe('leaderboard 页面契约', () => {
  const leaderboardWxmlPath = require('path').join(
    __dirname,
    '../../minigame/pages/leaderboard/leaderboard.wxml'
  );

  let pageConfig;
  let page;

  beforeEach(() => {
    jest.resetModules();
    pageConfig = null;

    global.Page = jest.fn((config) => {
      pageConfig = config;
    });
    global.getApp = jest.fn(() => ({
      globalData: {
        userInfo: {
          id: 88,
          score: 321,
          theme: 'blue',
        },
      },
    }));
    global.wx = {
      showToast: jest.fn(),
      stopPullDownRefresh: jest.fn(),
      navigateTo: jest.fn(),
      showModal: jest.fn(),
    };

    jest.doMock('../../minigame/utils/api', () => mockApi);

    require('../../minigame/pages/leaderboard/leaderboard');
    page = createPageInstance(pageConfig);
    mockApi.user.getLeaderboard.mockReset();
  });

  test('loadLeaderboard 显式请求前 50 名', async () => {
    mockApi.user.getLeaderboard.mockResolvedValue([]);

    page.loadLeaderboard.call(page);
    await flushPromises();

    expect(mockApi.user.getLeaderboard).toHaveBeenCalledWith({ limit: 50 });
  });

  test('排行榜页面保留前 50 和开始游戏入口文案', () => {
    const fs = require('fs');
    const wxml = fs.readFileSync(leaderboardWxmlPath, 'utf8');

    expect(wxml).toContain('前 50 名');
    expect(wxml).toContain('开始游戏');
    expect(wxml).toContain('刷新榜单');
    expect(wxml).toContain('不滚动也能看到自己');
  });

  test('排行榜加载失败时保留我的分数状态', async () => {
    mockApi.user.getLeaderboard.mockRejectedValue(new Error('boom'));

    page.loadLeaderboard.call(page);
    await flushPromises();

    expect(page.data.myRankText).toBe('排名暂不可得');
    expect(page.data.myScore).toBe(321);
    expect(page.data.errorMessage).toBe('boom');
    expect(global.wx.showToast).toHaveBeenCalledWith({
      title: 'boom',
      icon: 'none',
    });
  });

  test('首次进入时只在 onShow 阶段触发一次加载', () => {
    page.loadLeaderboard = jest.fn();

    page.onLoad.call(page);
    page.onShow.call(page);

    expect(page.loadLeaderboard).toHaveBeenCalledTimes(1);
  });

  test('viewProfile 支持 dataset 字符串 id', () => {
    page.data.leaderboard = [
      {
        id: 7,
        rank: 3,
        nickname: '第三名',
        score: 666,
      },
    ];

    page.viewProfile.call(page, {
      currentTarget: {
        dataset: {
          id: '7',
        },
      },
    });

    expect(global.wx.showModal).toHaveBeenCalledWith({
      title: '第三名',
      content: '排名：第 3 名\n最高分：666 分',
      showCancel: false,
      confirmText: '知道了',
    });
  });

  test('下拉刷新会等待排行榜请求完成后再结束刷新状态', async () => {
    const deferred = createDeferred();
    mockApi.user.getLeaderboard.mockReturnValue(deferred.promise);

    const refreshPromise = page.onPullDownRefresh.call(page);

    expect(global.wx.stopPullDownRefresh).not.toHaveBeenCalled();

    deferred.resolve([]);
    await refreshPromise;
    await flushPromises();

    expect(global.wx.stopPullDownRefresh).toHaveBeenCalledTimes(1);
  });
});
