const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const Battle = require('../models/Battle');
const Friend = require('../models/Friend');

router.post('/create', authMiddleware, async (req, res) => {
  try {
    const { opponentId } = req.body;

    if (!opponentId) {
      return res.status(400).json({ error: 'Opponent ID is required' });
    }

    if (req.userId === opponentId) {
      return res.status(400).json({ error: 'Cannot challenge yourself' });
    }

    // Check if they are friends
    const isFriend = await Friend.isFriend(req.userId, opponentId);
    if (!isFriend) {
      return res.status(400).json({ error: 'Can only challenge friends' });
    }

    const battleId = await Battle.create(req.userId, opponentId);
    const battle = await Battle.getById(battleId);

    res.json({ success: true, battle });
  } catch (error) {
    console.error('Create battle error:', error);
    res.status(500).json({ error: 'Failed to create battle' });
  }
});

router.post('/:battleId/submit', authMiddleware, async (req, res) => {
  try {
    const { battleId } = req.params;
    const { score } = req.body;
    const userId = req.userId;

    const battle = await Battle.getById(battleId);
    if (!battle) {
      return res.status(404).json({ error: 'Battle not found' });
    }

    const updatedBattle = await Battle.submitScore(battleId, userId, score);
    res.json({ success: true, battle: updatedBattle });
  } catch (error) {
    console.error('Submit battle scores error:', error);
    res.status(500).json({ error: 'Failed to submit scores' });
  }
});

router.get('/history', authMiddleware, async (req, res) => {
  try {
    const battles = await Battle.getUserBattles(req.userId);
    res.json(battles);
  } catch (error) {
    console.error('Get battle history error:', error);
    res.status(500).json({ error: 'Failed to get battle history' });
  }
});

module.exports = router;