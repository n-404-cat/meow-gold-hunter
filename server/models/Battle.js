const pool = require('../config/database');

class Battle {
  static async create(challengerId, opponentId) {
    const [result] = await pool.execute(
      'INSERT INTO battles (challenger_id, opponent_id) VALUES (?, ?)',
      [challengerId, opponentId]
    );
    return result.insertId;
  }

  static async getById(battleId) {
    const [rows] = await pool.execute(
      `SELECT b.*, 
              u1.nickname as challenger_nickname,
              u2.nickname as opponent_nickname
       FROM battles b
       JOIN users u1 ON b.challenger_id = u1.id
       JOIN users u2 ON b.opponent_id = u2.id
       WHERE b.id = ?`,
      [battleId]
    );
    return rows[0];
  }

  static async submitScore(battleId, userId, score) {
    const [rows] = await pool.execute(
      'SELECT * FROM battles WHERE id = ?',
      [battleId]
    );

    if (rows.length === 0) return null;

    const battle = rows[0];
    let updateQuery = '';
    let params = [score, battleId];

    if (battle.challenger_id === userId) {
      updateQuery = 'UPDATE battles SET challenger_score = ? WHERE id = ?';
    } else if (battle.opponent_id === userId) {
      updateQuery = 'UPDATE battles SET opponent_score = ? WHERE id = ?';
    } else {
      return null;
    }

    await pool.execute(updateQuery, params);

    // 检查是否双方都已完成
    const [updatedRows] = await pool.execute(
      'SELECT * FROM battles WHERE id = ?',
      [battleId]
    );
    const updatedBattle = updatedRows[0];

    if (updatedBattle.challenger_score !== null && updatedBattle.opponent_score !== null) {
      let winnerId = null;
      if (updatedBattle.challenger_score > updatedBattle.opponent_score) {
        winnerId = updatedBattle.challenger_id;
      } else if (updatedBattle.opponent_score > updatedBattle.challenger_score) {
        winnerId = updatedBattle.opponent_id;
      }

      await pool.execute(
        "UPDATE battles SET status = 'completed', winner_id = ?, completed_at = NOW() WHERE id = ?",
        [winnerId, battleId]
      );
    }

    return await this.getById(battleId);
  }

  static async getUserBattles(userId) {
    const [rows] = await pool.execute(
      `SELECT b.*, 
              u1.nickname as challenger_nickname,
              u2.nickname as opponent_nickname
       FROM battles b
       JOIN users u1 ON b.challenger_id = u1.id
       JOIN users u2 ON b.opponent_id = u2.id
       WHERE b.challenger_id = ? OR b.opponent_id = ?
       ORDER BY b.created_at DESC`,
      [userId, userId]
    );
    return rows;
  }
}

module.exports = Battle;