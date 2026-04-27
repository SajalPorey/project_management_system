const pool = require('../db/pool');

const getAll = async ({ search = '', department_id, role, page = 1, limit = 20 }) => {
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  const lim = parseInt(limit, 10);
  let where = "WHERE u.role != 'hr'";
  const params = [];

  if (search) { where += ' AND (u.name LIKE ? OR u.email LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
  if (department_id) { where += ' AND u.department_id = ?'; params.push(department_id); }
  if (role) { where += ' AND u.role = ?'; params.push(role); }

  const [rows] = await pool.query(
    `SELECT u.user_id, u.name, u.email, u.role, u.designation, u.reports_to, u.phone, u.is_active, u.created_at, u.avatar,
            d.name AS department_name,
            m.name AS manager_name,
            COUNT(DISTINCT pm.project_id) AS project_count,
            COUNT(DISTINCT CASE WHEN t.status != 'done' THEN t.task_id END) AS active_tasks
     FROM Users u
     LEFT JOIN Departments d ON u.department_id = d.department_id
     LEFT JOIN Users m ON u.reports_to = m.user_id
     LEFT JOIN Project_Members pm ON u.user_id = pm.user_id
     LEFT JOIN Tasks t ON u.user_id = t.assigned_to
     ${where}
     GROUP BY u.user_id
     ORDER BY u.name
     LIMIT ${lim} OFFSET ${offset}`,
    params
  );

  const [[{ total }]] = await pool.execute(
    `SELECT COUNT(*) AS total FROM Users u ${where}`, params
  );

  return { employees: rows, total, page: Number(page), limit: Number(limit) };
};

const getById = async (user_id) => {
  const [rows] = await pool.execute(
    `SELECT u.user_id, u.name, u.email, u.role, u.designation, u.reports_to, u.phone, u.avatar, u.is_active, u.created_at,
            d.name AS department_name, d.department_id,
            m.name AS manager_name
     FROM Users u
     LEFT JOIN Departments d ON u.department_id = d.department_id
     LEFT JOIN Users m ON u.reports_to = m.user_id
     WHERE u.user_id = ?`,
    [user_id]
  );
  if (rows.length === 0) throw new Error('Employee not found');
  return rows[0];
};

const update = async (user_id, { name, phone, department_id, role, is_active, designation, reports_to }, actor_id) => {
  const fields = [];
  const params = [];
  if (name !== undefined)          { fields.push('name = ?');          params.push(name); }
  if (phone !== undefined)         { fields.push('phone = ?');         params.push(phone); }
  if (department_id !== undefined) { fields.push('department_id = ?'); params.push(department_id); }
  if (role !== undefined)          { fields.push('role = ?');          params.push(role); }
  if (is_active !== undefined)     { fields.push('is_active = ?');     params.push(is_active); }
  if (designation !== undefined)   { fields.push('designation = ?');   params.push(designation); }
  if (reports_to !== undefined)    { fields.push('reports_to = ?');    params.push(reports_to); }
  if (fields.length === 0) throw new Error('No fields to update');
  params.push(user_id);

  await pool.execute(`UPDATE Users SET ${fields.join(', ')} WHERE user_id = ?`, params);
  await pool.execute(
    `INSERT INTO Audit_Logs (user_id, action, entity, entity_id) VALUES (?, 'EMPLOYEE_UPDATED', 'Users', ?)`,
    [actor_id, user_id]
  );
};

const create = async ({ name, email, password, role, designation, department_id, phone, reports_to }, actor_id) => {
  const bcrypt = require('bcryptjs');

  // Check duplicate
  const [existing] = await pool.execute('SELECT user_id FROM Users WHERE email = ?', [email]);
  if (existing.length > 0) throw new Error('Email already registered');

  const hash = await bcrypt.hash(password, 10);
  const [result] = await pool.execute(
    `INSERT INTO Users (name, email, password_hash, role, designation, department_id, phone, reports_to, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
    [name, email, hash, role || 'employee', designation || null, department_id || null, phone || null, reports_to || null]
  );

  await pool.execute(
    `INSERT INTO Audit_Logs (user_id, action, entity, entity_id) VALUES (?, 'EMPLOYEE_CREATED', 'Users', ?)`,
    [actor_id, result.insertId]
  );

  return result.insertId;
};

module.exports = { getAll, getById, update, create };
