const express = require('express');
const router = express.Router();
const axios = require('axios');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

router.post('/login', async (req, res) => {
  try {
    const { code, userInfo } = req.body;

    if (!code) {
      return res.status(400).json({ error: 'Code is required' });
    }

    // 开发模式：跳过微信验证，直接使用测试用户或接收的用户信息
    if (process.env.NODE_ENV === 'development') {
      let user = await User.findByOpenid('test_openid');

      if (!user) {
        const userId = await User.create({
          openid: 'test_openid',
          nickname: userInfo?.nickName || '测试玩家',
          avatarUrl: userInfo?.avatarUrl || 'https://example.com/avatar.jpg'
        });
        user = await User.findById(userId);
      } else if (userInfo) {
        // 更新用户信息
        await User.updateProfile(user.id, {
          nickname: userInfo.nickName,
          avatarUrl: userInfo.avatarUrl
        });
        user = await User.findById(user.id);
      }

      const token = jwt.sign(
        { userId: user.id, openid: user.openid },
        process.env.JWT_SECRET,
        { expiresIn: '30d' }
      );

      return res.json({
        token,
        user: {
          id: user.id,
          nickname: user.nickname,
          avatarUrl: user.avatar_url,
          userCode: user.user_code,
          score: user.score,
          coins: user.coins,
          diamonds: user.diamonds,
          level: user.level,
          theme: user.theme,
          createdAt: user.created_at
        }
      });
    }

    // 生产模式：正常微信验证
    const response = await axios.get(
      `https://api.weixin.qq.com/sns/jscode2session?appid=${process.env.WECHAT_APPID}&secret=${process.env.WECHAT_SECRET}&js_code=${code}&grant_type=authorization_code`
    );

    const { openid, session_key } = response.data;

    if (!openid) {
      return res.status(400).json({ error: 'Failed to get openid' });
    }

    let user = await User.findByOpenid(openid);

    if (!user) {
      const userId = await User.create({
        openid,
        nickname: '玩家',
        avatarUrl: ''
      });
      user = await User.findById(userId);
    }

    const token = jwt.sign(
      { userId: user.id, openid: user.openid },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        nickname: user.nickname,
        avatarUrl: user.avatar_url,
        userCode: user.user_code,
        score: user.score,
        coins: user.coins,
        diamonds: user.diamonds,
        level: user.level,
        theme: user.theme,
        createdAt: user.created_at
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

router.post('/update-profile', authMiddleware, async (req, res) => {
  try {
    const { nickname, avatarUrl, theme } = req.body;
    const userId = req.userId; // 从JWT中获取

    await User.updateProfile(userId, { nickname, avatarUrl, theme });

    const user = await User.findById(userId);

    res.json({
      id: user.id,
      nickname: user.nickname,
      avatarUrl: user.avatar_url,
      userCode: user.user_code,
      score: user.score,
      coins: user.coins,
      diamonds: user.diamonds,
      level: user.level,
      theme: user.theme,
      createdAt: user.created_at
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Update failed' });
  }
});

module.exports = router;