const pool = require('../config/database');

class GameScore {
  static async create(userId, score, gameTime) {
    const [result] = await pool.execute(
      'INSERT INTO game_scores (user_id, score, game_time) VALUES (?, ?, ?)',
      [userId, score, gameTime]
    );
    return result.insertId;
  }

  static async getUserHistory(userId, limit = 20) {
    const [rows] = await pool.execute(
      'SELECT id, score, game_time, created_at FROM game_scores WHERE user_id = ? ORDER BY created_at DESC LIMIT ?',
      [userId, limit]
    );
    return rows;
  }
}

module.exports = GameScore;