const pool = require('../db/pool');

const getAll = async ({ project_id, assigned_to, status, search, page = 1, limit = 20 }) => {
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  const lim = parseInt(limit, 10);
  let where = 'WHERE 1=1';
  const params = [];

  if (project_id) { where += ' AND t.project_id = ?'; params.push(project_id); }
  if (assigned_to) { where += ' AND t.assigned_to = ?'; params.push(assigned_to); }
  if (status) { where += ' AND t.status = ?'; params.push(status); }
  if (search) { where += ' AND t.title LIKE ?'; params.push(`%${search}%`); }

  const [rows] = await pool.query(
    `SELECT t.*, p.name AS project_name, u.name AS assignee_name, u.avatar AS assignee_avatar,
            c.name AS creator_name
     FROM Tasks t
     LEFT JOIN Projects p  ON t.project_id  = p.project_id
     LEFT JOIN Users u     ON t.assigned_to  = u.user_id
     LEFT JOIN Users c     ON t.created_by   = c.user_id
     ${where}
     ORDER BY FIELD(t.priority,'critical','high','medium','low'), t.due_date ASC
     LIMIT ${lim} OFFSET ${offset}`,
    params
  );

  const [[{ total }]] = await pool.execute(
    `SELECT COUNT(*) AS total FROM Tasks t ${where}`,
    params
  );

  return { tasks: rows, total, page: Number(page), limit: Number(limit) };
};

const getById = async (task_id) => {
  const [rows] = await pool.execute(
    `SELECT t.*, p.name AS project_name, u.name AS assignee_name,
            c.name AS creator_name
     FROM Tasks t
     LEFT JOIN Projects p ON t.project_id = p.project_id
     LEFT JOIN Users u    ON t.assigned_to = u.user_id
     LEFT JOIN Users c    ON t.created_by  = c.user_id
     WHERE t.task_id = ?`,
    [task_id]
  );
  if (rows.length === 0) throw new Error('Task not found');

  const [history] = await pool.execute(
    `SELECT ta.*, u.name AS assigned_to_name, ab.name AS assigned_by_name
     FROM Task_Assignments ta
     JOIN Users u  ON ta.user_id     = u.user_id
     LEFT JOIN Users ab ON ta.assigned_by = ab.user_id
     WHERE ta.task_id = ?
     ORDER BY ta.assigned_at DESC`,
    [task_id]
  );

  return { ...rows[0], assignment_history: history };
};

const create = async ({ project_id, title, description, status, priority, assigned_to, due_date }, created_by) => {
  const [result] = await pool.execute(
    `INSERT INTO Tasks (project_id, title, description, status, priority, assigned_to, due_date, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [project_id, title, description || null, status || 'todo', priority || 'medium',
     assigned_to || null, due_date || null, created_by]
  );
  return result.insertId;
};

// Uses transaction: Updates task + logs assignment + creates notification
const assign = async (task_id, user_id, assigned_by, io) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    await conn.execute(
      'UPDATE Tasks SET assigned_to = ? WHERE task_id = ?',
      [user_id, task_id]
    );

    await conn.execute(
      `INSERT INTO Task_Assignments (task_id, user_id, assigned_by) VALUES (?, ?, ?)`,
      [task_id, user_id, assigned_by]
    );

    // Get task info for notification
    const [[task]] = await conn.execute('SELECT title FROM Tasks WHERE task_id = ?', [task_id]);
    const [[assigner]] = await conn.execute('SELECT name FROM Users WHERE user_id = ?', [assigned_by]);

    const [notifResult] = await conn.execute(
      `INSERT INTO Notifications (user_id, title, message, type)
       VALUES (?, 'Task Assigned', ?, 'task')`,
      [user_id, `${assigner.name} assigned you: "${task.title}"`]
    );

    await conn.execute(
      `INSERT INTO Audit_Logs (user_id, action, entity, entity_id) VALUES (?, 'TASK_ASSIGNED', 'Tasks', ?)`,
      [assigned_by, task_id]
    );

    await conn.commit();

    // Emit real-time notification
    if (io) {
      io.to(`user_${user_id}`).emit('notification', {
        notification_id: notifResult.insertId,
        title: 'Task Assigned',
        message: `${assigner.name} assigned you: "${task.title}"`,
        type: 'task',
        created_at: new Date(),
      });
      io.to(`user_${user_id}`).emit('task_update', { task_id, assigned_to: user_id });
    }
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

const updateStatus = async (task_id, status, actor_id, io) => {
  await pool.execute('UPDATE Tasks SET status = ? WHERE task_id = ?', [status, task_id]);

  const [[task]] = await pool.execute(
    'SELECT title, assigned_to, project_id FROM Tasks WHERE task_id = ?', [task_id]
  );

  await pool.execute(
    `INSERT INTO Audit_Logs (user_id, action, entity, entity_id) VALUES (?, 'TASK_STATUS_UPDATED', 'Tasks', ?)`,
    [actor_id, task_id]
  );

  if (io) {
    io.to(`project_${task.project_id}`).emit('task_update', { task_id, status });
  }
};

const update = async (task_id, data, actor_id) => {
  const fields = [];
  const params = [];
  const allowed = ['title','description','status','priority','assigned_to','due_date'];
  for (const key of allowed) {
    if (data[key] !== undefined) { fields.push(`${key} = ?`); params.push(data[key]); }
  }
  if (fields.length === 0) throw new Error('No fields to update');
  params.push(task_id);

  await pool.execute(`UPDATE Tasks SET ${fields.join(', ')} WHERE task_id = ?`, params);
  await pool.execute(
    `INSERT INTO Audit_Logs (user_id, action, entity, entity_id) VALUES (?, 'TASK_UPDATED', 'Tasks', ?)`,
    [actor_id, task_id]
  );
};

const remove = async (task_id, actor_id) => {
  await pool.execute('DELETE FROM Tasks WHERE task_id = ?', [task_id]);
  await pool.execute(
    `INSERT INTO Audit_Logs (user_id, action, entity, entity_id) VALUES (?, 'TASK_DELETED', 'Tasks', ?)`,
    [actor_id, task_id]
  );
};

module.exports = { getAll, getById, create, assign, updateStatus, update, remove };
