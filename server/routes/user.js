const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const User = require('../models/User');
const Achievement = require('../models/Achievement');
const pool = require('../config/database');

router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const gameCount = await User.getGameCount(req.userId);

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
      createdAt: user.created_at,
      lastCheckin: user.last_checkin,
      gameCount
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to get profile' });
  }
});

router.post('/checkin', authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;
    const user = await User.findById(userId);

    const now = new Date();
    const shanghaiTime = new Date(now.getTime() + (8 * 60 * 60 * 1000));
    const today = shanghaiTime.toISOString().split('T')[0];

    const rewardCoins = 50;
    const rewardDiamonds = 5;

    const [result] = await pool.execute(
      'UPDATE users SET coins = coins + ?, diamonds = diamonds + ?, last_checkin = ? WHERE id = ? AND (last_checkin IS NULL OR last_checkin < ?)',
      [rewardCoins, rewardDiamonds, today, userId, today]
    );

    if (result.affectedRows === 0) {
      return res.status(400).json({ error: 'Today already checked in' });
    }

    res.json({
      success: true,
      message: 'Check-in successful!',
      reward: { coins: rewardCoins, diamonds: rewardDiamonds }
    });
  } catch (error) {
    console.error('Checkin error:', error);
    res.status(500).json({ error: 'Failed to check in' });
  }
});

router.get('/leaderboard', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const leaderboard = await User.getTopPlayers(parseInt(limit));
    res.json(leaderboard);
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ error: 'Failed to get leaderboard' });
  }
});

module.exports = router;