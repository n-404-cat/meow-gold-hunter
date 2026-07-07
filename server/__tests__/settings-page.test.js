const fs = require('fs');
const path = require('path');

function readPage(filePath) {
  return fs.readFileSync(path.join(__dirname, '..', '..', filePath), 'utf8');
}

describe('settings 页面结构契约', () => {
  test('设置页使用浅色竞技卡片壳层', () => {
    const wxml = readPage('minigame/pages/settings/settings.wxml');

    expect(wxml).toContain(
      'class="page-container settings-shell theme-{{currentTheme}}"'
    );
    expect(wxml).toContain('class="settings-header settings-hero fade-in"');
    expect(wxml).toContain('class="settings-section arena-card fade-in"');
    expect(wxml).toContain('class="footer-actions arena-footer fade-in"');
  });

  test('设置页保留原有功能文案与事件名', () => {
    const wxml = readPage('minigame/pages/settings/settings.wxml');

    expect(wxml).toContain('bindtap="selectTheme"');
    expect(wxml).toContain('bindtap="handleLogout"');
    expect(wxml).toContain('游戏设置');
    expect(wxml).toContain('界面主题');
    expect(wxml).toContain('账号信息');
    expect(wxml).toContain('其他设置');
    expect(wxml).toContain('退出当前账号');
  });
});
