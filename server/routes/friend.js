const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const Friend = require('../models/Friend');

router.post('/add', authMiddleware, async (req, res) => {
  try {
    const { friendId } = req.body;

    if (!friendId) {
      return res.status(400).json({ error: 'Friend ID is required' });
    }

    if (req.userId === friendId) {
      return res.status(400).json({ error: 'Cannot add yourself as friend' });
    }

    await Friend.addFriend(req.userId, friendId);

    res.json({ success: true, message: 'Friend added successfully' });
  } catch (error) {
    console.error('Add friend error:', error);
    res.status(500).json({ error: 'Failed to add friend' });
  }
});

router.get('/list', authMiddleware, async (req, res) => {
  try {
    const friends = await Friend.getFriends(req.userId);
    res.json(friends);
  } catch (error) {
    console.error('Get friends error:', error);
    res.status(500).json({ error: 'Failed to get friends' });
  }
});

module.exports = router;