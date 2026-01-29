const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const Achievement = require('../models/Achievement');

router.get('/', authMiddleware, async (req, res) => {
  try {
    const achievements = await Achievement.getUserAchievements(req.userId);
    res.json(achievements);
  } catch (error) {
    console.error('Get achievements error:', error);
    res.status(500).json({ error: 'Failed to get achievements' });
  }
});

module.exports = router;