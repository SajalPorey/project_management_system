const pool = require('../db/pool');

const apply = async ({ user_id, leave_type, start_date, end_date, reason }) => {
  // Check overlap
  const [overlap] = await pool.execute(
    `SELECT leave_id FROM Leave_Requests
     WHERE user_id = ? AND status != 'rejected'
       AND NOT (end_date < ? OR start_date > ?)`,
    [user_id, start_date, end_date]
  );
  if (overlap.length > 0) throw new Error('Leave dates overlap with an existing request');

  const [result] = await pool.execute(
    `INSERT INTO Leave_Requests (user_id, leave_type, start_date, end_date, reason)
     VALUES (?, ?, ?, ?, ?)`,
    [user_id, leave_type, start_date, end_date, reason || null]
  );
  return result.insertId;
};

const getMyLeaves = async (user_id, { status, page = 1, limit = 10 }) => {
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  const lim = parseInt(limit, 10);
  let where = 'WHERE lr.user_id = ?';
  const params = [user_id];
  if (status) { where += ' AND lr.status = ?'; params.push(status); }

  const [rows] = await pool.query(
    `SELECT lr.*, u.name AS reviewed_by_name
     FROM Leave_Requests lr
     LEFT JOIN Users u ON lr.reviewed_by = u.user_id
     ${where} ORDER BY lr.created_at DESC LIMIT ${lim} OFFSET ${offset}`,
    params
  );
  return rows;
};

const getPending = async ({ page = 1, limit = 20 }) => {
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  const lim = parseInt(limit, 10);
  const [rows] = await pool.query(
    `SELECT lr.*, u.name AS employee_name, u.email, d.name AS department
     FROM Leave_Requests lr
     JOIN Users u ON lr.user_id = u.user_id
     LEFT JOIN Departments d ON u.department_id = d.department_id
     WHERE lr.status = 'pending'
     ORDER BY lr.created_at ASC LIMIT ${lim} OFFSET ${offset}`
  );
  const [[{ total }]] = await pool.execute(
    "SELECT COUNT(*) AS total FROM Leave_Requests WHERE status = 'pending'"
  );
  return { leaves: rows, total };
};

const review = async (leave_id, action, reviewer_id, io) => {
  if (!['approved','rejected'].includes(action)) throw new Error('Invalid action');

  const [rows] = await pool.execute('SELECT * FROM Leave_Requests WHERE leave_id = ?', [leave_id]);
  if (rows.length === 0) throw new Error('Leave request not found');
  if (rows[0].status !== 'pending') throw new Error('Leave request already reviewed');

  const leave = rows[0];
  await pool.execute(
    `UPDATE Leave_Requests SET status = ?, reviewed_by = ?, reviewed_at = NOW() WHERE leave_id = ?`,
    [action, reviewer_id, leave_id]
  );

  await pool.execute(
    `INSERT INTO Audit_Logs (user_id, action, entity, entity_id) VALUES (?, ?, 'Leave_Requests', ?)`,
    [reviewer_id, `LEAVE_${action.toUpperCase()}`, leave_id]
  );

  // Notify employee
  const [[reviewer]] = await pool.execute('SELECT name FROM Users WHERE user_id = ?', [reviewer_id]);
  const msg = `Your leave request (${leave.start_date} to ${leave.end_date}) has been ${action} by ${reviewer.name}`;
  const [notif] = await pool.execute(
    `INSERT INTO Notifications (user_id, title, message, type) VALUES (?, ?, ?, 'leave')`,
    [leave.user_id, `Leave ${action.charAt(0).toUpperCase() + action.slice(1)}`, msg]
  );

  if (io) {
    io.to(`user_${leave.user_id}`).emit('notification', {
      notification_id: notif.insertId, title: `Leave ${action}`, message: msg, type: 'leave', created_at: new Date()
    });
  }
};

module.exports = { apply, getMyLeaves, getPending, review };
