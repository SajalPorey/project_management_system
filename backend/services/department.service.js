const pool = require('../db/pool');

const getAll = async () => {
  const [rows] = await pool.execute(
    `SELECT d.*, COUNT(u.user_id) AS employee_count
     FROM Departments d
     LEFT JOIN Users u ON d.department_id = u.department_id
     GROUP BY d.department_id ORDER BY d.name`
  );
  return rows;
};

const create = async ({ name, description }) => {
  const [result] = await pool.execute(
    'INSERT INTO Departments (name, description) VALUES (?, ?)',
    [name, description || null]
  );
  return result.insertId;
};

const update = async (department_id, { name, description }) => {
  await pool.execute(
    'UPDATE Departments SET name = ?, description = ? WHERE department_id = ?',
    [name, description || null, department_id]
  );
};

const remove = async (department_id) => {
  const [[{ count }]] = await pool.execute(
    'SELECT COUNT(*) AS count FROM Users WHERE department_id = ?', [department_id]
  );
  if (count > 0) throw new Error('Cannot delete department with active employees');
  await pool.execute('DELETE FROM Departments WHERE department_id = ?', [department_id]);
};

module.exports = { getAll, create, update, remove };
