const pool = require('../config/database');

class Achievement {
  static async getAll() {
    const [rows] = await pool.execute(
      'SELECT * FROM achievements ORDER BY condition_value'
    );
    return rows;
  }

  static async getUserAchievements(userId) {
    const [rows] = await pool.execute(
      `SELECT a.*, ua.unlocked_at 
       FROM achievements a
       LEFT JOIN user_achievements ua ON a.id = ua.achievement_id AND ua.user_id = ?
       ORDER BY a.condition_value`,
      [userId]
    );
    return rows;
  }

  static async unlock(userId, achievementId) {
    await pool.execute(
      'INSERT IGNORE INTO user_achievements (user_id, achievement_id) VALUES (?, ?)',
      [userId, achievementId]
    );
  }

  static async checkAndUnlockAchievements(userId, userData) {
    const [achievements] = await pool.execute('SELECT * FROM achievements');
    const unlocked = [];

    for (const achievement of achievements) {
      const [existing] = await pool.execute(
        'SELECT * FROM user_achievements WHERE user_id = ? AND achievement_id = ?',
        [userId, achievement.id]
      );

      if (existing.length === 0) {
        let conditionMet = false;

        switch (achievement.condition_type) {
          case 'score':
            conditionMet = userData.score >= achievement.condition_value;
            break;
          case 'coins':
            conditionMet = userData.coins >= achievement.condition_value;
            break;
          case 'games':
            conditionMet = userData.gameCount >= achievement.condition_value;
            break;
        }

        if (conditionMet) {
          await this.unlock(userId, achievement.id);
          unlocked.push(achievement);

          if (achievement.reward_coins > 0) {
            const User = require('./User');
            await User.addCoins(userId, achievement.reward_coins);
          }
        }
      }
    }

    return unlocked;
  }
}

module.exports = Achievement;