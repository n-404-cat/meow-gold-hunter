const pool = require('../config/database');

class Friend {
  static async addFriend(userId, friendId) {
    await pool.execute(
      'INSERT IGNORE INTO friends (user_id, friend_id) VALUES (?, ?)',
      [userId, friendId]
    );
    await pool.execute(
      'INSERT IGNORE INTO friends (user_id, friend_id) VALUES (?, ?)',
      [friendId, userId]
    );
  }

  static async getFriends(userId) {
    const [rows] = await pool.execute(
      `SELECT u.id, u.nickname, u.avatar_url, u.score 
       FROM friends f
       JOIN users u ON f.friend_id = u.id
       WHERE f.user_id = ?`,
      [userId]
    );
    return rows;
  }

  static async isFriend(userId, friendId) {
    const [rows] = await pool.execute(
      'SELECT * FROM friends WHERE user_id = ? AND friend_id = ?',
      [userId, friendId]
    );
    return rows.length > 0;
  }
}

module.exports = Friend;