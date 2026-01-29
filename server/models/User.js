const pool = require('../config/database');

class User {
  static async findByOpenid(openid) {
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE openid = ?',
      [openid]
    );
    return rows[0];
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      'SELECT id, openid, nickname, avatar_url, score, coins, diamonds, level, theme, user_code, created_at, last_checkin FROM users WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  static async create(user) {
    const userCode = Math.random().toString(36).substring(2, 10).toUpperCase();
    const [result] = await pool.execute(
      'INSERT INTO users (openid, nickname, avatar_url, theme, diamonds, level, user_code) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [user.openid, user.nickname, user.avatarUrl, user.theme || 'blue', 0, 1, userCode]
    );
    return result.insertId;
  }

  static async updateScore(userId, score) {
    const [result] = await pool.execute(
      'UPDATE users SET score = GREATEST(score, ?) WHERE id = ?',
      [score, userId]
    );
    return result.affectedRows > 0;
  }

  static async addCoins(userId, coins) {
    await pool.execute(
      'UPDATE users SET coins = coins + ? WHERE id = ?',
      [coins, userId]
    );
  }

  static async addDiamonds(userId, diamonds) {
    await pool.execute(
      'UPDATE users SET diamonds = diamonds + ? WHERE id = ?',
      [diamonds, userId]
    );
  }

  static async updateProfile(userId, profileData) {
    const updates = [];
    const params = [];

    if (profileData.nickname !== undefined) {
      updates.push('nickname = ?');
      params.push(profileData.nickname);
    }
    if (profileData.avatarUrl !== undefined) {
      updates.push('avatar_url = ?');
      params.push(profileData.avatarUrl);
    }
    if (profileData.theme !== undefined) {
      updates.push('theme = ?');
      params.push(profileData.theme);
    }

    if (updates.length === 0) return;

    const query = `UPDATE users SET ${updates.join(', ')} WHERE id = ?`;
    params.push(userId);

    await pool.execute(query, params);
  }

  static async updateTheme(userId, theme) {
    await pool.execute(
      'UPDATE users SET theme = ? WHERE id = ?',
      [theme, userId]
    );
  }

  static async getTopPlayers(limit = 10) {
    const [rows] = await pool.execute(
      `SELECT id, nickname, avatar_url, score FROM users ORDER BY score DESC LIMIT ${parseInt(limit)}`
    );
    return rows;
  }

  static async getGameCount(userId) {
    const [rows] = await pool.execute(
      'SELECT COUNT(*) as count FROM game_scores WHERE user_id = ?',
      [userId]
    );
    return rows[0].count;
  }
}

module.exports = User;