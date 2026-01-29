const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const GameScore = require('../models/GameScore');
const User = require('../models/User');
const Achievement = require('../models/Achievement');

router.post('/submit-score', authMiddleware, async (req, res) => {
  try {
    const { score, gameTime, coins } = req.body;

    await GameScore.create(req.userId, score, gameTime);
    await User.updateScore(req.userId, score);
    
    if (coins > 0) {
      await User.addCoins(req.userId, coins);
    }

    const user = await User.findById(req.userId);
    const gameCount = await User.getGameCount(req.userId);

    const userData = {
      ...user,
      gameCount
    };

    const unlockedAchievements = await Achievement.checkAndUnlockAchievements(req.userId, userData);

    res.json({
      success: true,
      user: userData,
      unlockedAchievements
    });
  } catch (error) {
    console.error('Submit score error:', error);
    res.status(500).json({ error: 'Failed to submit score' });
  }
});

router.get('/history', authMiddleware, async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    const history = await GameScore.getUserHistory(req.userId, parseInt(limit));
    res.json(history);
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ error: 'Failed to get history' });
  }
});

module.exports = router;