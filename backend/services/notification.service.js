const pool = require('../db/pool');

const getMyNotifications = async (user_id, { page = 1, limit = 20 }) => {
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  const lim = parseInt(limit, 10);
  const [rows] = await pool.query(
    `SELECT notification_id, title, message, type, is_read, created_at
     FROM Notifications WHERE user_id = ?
     ORDER BY created_at DESC LIMIT ${lim} OFFSET ${offset}`,
    [user_id]
  );
  const [[{ unread }]] = await pool.execute(
    `SELECT COUNT(*) AS unread FROM Notifications WHERE user_id = ? AND is_read = 0`,
    [user_id]
  );
  return { notifications: rows, unread };
};

const markRead = async (notification_id, user_id) => {
  await pool.execute(
    'UPDATE Notifications SET is_read = 1 WHERE notification_id = ? AND user_id = ?',
    [notification_id, user_id]
  );
};

const markAllRead = async (user_id) => {
  await pool.execute('UPDATE Notifications SET is_read = 1 WHERE user_id = ?', [user_id]);
};

module.exports = { getMyNotifications, markRead, markAllRead };
