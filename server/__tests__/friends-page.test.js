const fs = require('fs');
const path = require('path');

describe('friends 页面结构', () => {
  const friendsWxmlPath = path.join(
    __dirname,
    '../../minigame/pages/friends/friends.wxml'
  );

  test('renders friend code copy above a dedicated input row', () => {
    const wxml = fs.readFileSync(friendsWxmlPath, 'utf8');

    expect(wxml).toContain('我的好友码');
    expect(wxml).toContain('输入好友码或数字ID');
    expect(wxml).toContain('class="input-row"');
    expect(wxml).toContain('还没有好友');
  });
});
