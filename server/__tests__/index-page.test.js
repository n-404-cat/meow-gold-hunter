const fs = require('fs');
const path = require('path');

function readPage(filePath) {
  return fs.readFileSync(path.join(__dirname, '..', '..', filePath), 'utf8');
}

describe('index 页面结构契约', () => {
  test('首页登录与开局按钮使用紧凑操作区结构', () => {
    const wxml = readPage('minigame/pages/index/index.wxml');

    expect(wxml).toContain('class="login-actions compact-actions"');
    expect(wxml).toContain('class="action-button-row"');
    expect(wxml).toContain('class="login-btn compact-btn shimmer"');
    expect(wxml).toContain('class="play-btn compact-btn pulse"');
    expect(wxml).toContain('微信一键登录');
    expect(wxml).toContain('开始游戏');
  });

  test('首页内容区使用统一卡片堆叠结构', () => {
    const wxml = readPage('minigame/pages/index/index.wxml');

    expect(wxml).toContain('class="home-stack"');
    expect(wxml).toContain('class="action-grid section-card');
    expect(wxml).toContain('class="quick-access section-card');
    expect(wxml).toContain('class="daily-tip-card section-card');
  });
});
