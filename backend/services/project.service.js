const pool = require('../db/pool');

const getAll = async ({ search = '', status = '', page = 1, limit = 10 }, user = {}) => {
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  const lim = parseInt(limit, 10);
  let where = 'WHERE 1=1';
  const params = [];

  // Manager sees only their projects; HR sees all
  if (user.role === 'manager') {
    where += ' AND p.manager_id = ?';
    params.push(user.user_id);
  }

  if (search) {
    where += ' AND (p.name LIKE ? OR p.description LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }
  if (status) {
    where += ' AND p.status = ?';
    params.push(status);
  }

  const [rows] = await pool.query(
    `SELECT p.*,
            c.name AS client_name,
            u.name AS manager_name,
            COUNT(DISTINCT pm.user_id) AS member_count,
            COUNT(DISTINCT t.task_id) AS total_tasks,
            SUM(CASE WHEN t.status = 'done' THEN 1 ELSE 0 END) AS done_tasks
     FROM Projects p
     LEFT JOIN Clients c ON p.client_id = c.client_id
     LEFT JOIN Users u ON p.manager_id = u.user_id
     LEFT JOIN Project_Members pm ON p.project_id = pm.project_id
     LEFT JOIN Tasks t ON p.project_id = t.project_id
     ${where}
     GROUP BY p.project_id
     ORDER BY p.created_at DESC
     LIMIT ${lim} OFFSET ${offset}`,
    params
  );

  const [[{ total }]] = await pool.execute(
    `SELECT COUNT(*) AS total FROM Projects p ${where}`,
    params
  );

  return { projects: rows, total, page: Number(page), limit: Number(limit) };
};

const getById = async (project_id) => {
  const [rows] = await pool.query(
    `SELECT p.*,
            c.name AS client_name,
            u.name AS manager_name,
            COUNT(DISTINCT t.task_id) AS total_tasks,
            SUM(CASE WHEN t.status = 'done' THEN 1 ELSE 0 END) AS done_tasks,
            SUM(CASE WHEN t.status = 'in_progress' THEN 1 ELSE 0 END) AS in_progress_tasks,
            SUM(CASE WHEN t.status = 'todo' THEN 1 ELSE 0 END) AS todo_tasks
     FROM Projects p
     LEFT JOIN Clients c ON p.client_id = c.client_id
     LEFT JOIN Users u ON p.manager_id = u.user_id
     LEFT JOIN Tasks t ON p.project_id = t.project_id
     WHERE p.project_id = ?
     GROUP BY p.project_id`,
    [project_id]
  );
  if (rows.length === 0) throw new Error('Project not found');

  // Members
  const [members] = await pool.execute(
    `SELECT u.user_id, u.name, u.email, u.role, u.avatar, pm.role AS project_role, pm.joined_at
     FROM Project_Members pm
     JOIN Users u ON pm.user_id = u.user_id
     WHERE pm.project_id = ?`,
    [project_id]
  );

  return { ...rows[0], members };
};

const create = async ({ name, description, version, client_id, status, priority, start_date, end_date, budget, manager_id }, actor_id) => {
  const [result] = await pool.execute(
    `INSERT INTO Projects (name, description, version, client_id, status, priority, start_date, end_date, budget, manager_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [name, description || null, version || null, client_id || null, status || 'planning', priority || 'medium',
     start_date || null, end_date || null, budget || 0, manager_id]
  );
  const project_id = result.insertId;

  await pool.execute(
    `INSERT INTO Audit_Logs (user_id, action, entity, entity_id) VALUES (?, 'PROJECT_CREATED', 'Projects', ?)`,
    [actor_id, project_id]
  );

  // Auto-add manager as member
  await pool.execute(
    `INSERT IGNORE INTO Project_Members (project_id, user_id, role) VALUES (?, ?, 'manager')`,
    [project_id, manager_id]
  );

  return project_id;
};

const update = async (project_id, data, actor_id) => {
  const fields = [];
  const params = [];
  const allowed = ['name','description','version','client_id','status','priority','start_date','end_date','budget','manager_id'];
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      params.push(data[key]);
    }
  }
  if (fields.length === 0) throw new Error('No fields to update');
  params.push(project_id);

  await pool.execute(`UPDATE Projects SET ${fields.join(', ')} WHERE project_id = ?`, params);
  await pool.execute(
    `INSERT INTO Audit_Logs (user_id, action, entity, entity_id) VALUES (?, 'PROJECT_UPDATED', 'Projects', ?)`,
    [actor_id, project_id]
  );
};

const remove = async (project_id, actor_id) => {
  await pool.execute('DELETE FROM Projects WHERE project_id = ?', [project_id]);
  await pool.execute(
    `INSERT INTO Audit_Logs (user_id, action, entity, entity_id) VALUES (?, 'PROJECT_DELETED', 'Projects', ?)`,
    [actor_id, project_id]
  );
};

const addMember = async (project_id, user_id, role) => {
  await pool.execute(
    `INSERT IGNORE INTO Project_Members (project_id, user_id, role) VALUES (?, ?, ?)`,
    [project_id, user_id, role || 'member']
  );
};

const removeMember = async (project_id, user_id) => {
  await pool.execute(
    `DELETE FROM Project_Members WHERE project_id = ? AND user_id = ?`,
    [project_id, user_id]
  );
};

const getMyProjects = async (user_id) => {
  const [rows] = await pool.query(
    `SELECT p.*, c.name AS client_name, u.name AS manager_name, pm.role AS project_role,
            COUNT(DISTINCT t.task_id) AS total_tasks,
            SUM(CASE WHEN t.status = 'done' THEN 1 ELSE 0 END) AS done_tasks
     FROM Project_Members pm
     JOIN Projects p ON pm.project_id = p.project_id
     LEFT JOIN Clients c ON p.client_id = c.client_id
     LEFT JOIN Users u ON p.manager_id = u.user_id
     LEFT JOIN Tasks t ON p.project_id = t.project_id AND t.assigned_to = ?
     WHERE pm.user_id = ?
     GROUP BY p.project_id
     ORDER BY p.updated_at DESC`,
    [user_id, user_id]
  );
  return rows;
};

module.exports = { getAll, getById, create, update, remove, addMember, removeMember, getMyProjects };
