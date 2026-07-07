const fs = require('fs');
const path = require('path');

describe('battles 页面结构', () => {
  const battlesWxmlPath = path.join(
    __dirname,
    '../../minigame/pages/battles/battles.wxml'
  );

  test('keeps challenge copy, input row and empty state guidance', () => {
    const wxml = fs.readFileSync(battlesWxmlPath, 'utf8');

    expect(wxml).toContain('仅支持挑战已添加的好友');
    expect(wxml).toContain('输入对手好友码或数字ID');
    expect(wxml).toContain('发起挑战');
    expect(wxml).toContain('还没有参加过对战');
  });
});
