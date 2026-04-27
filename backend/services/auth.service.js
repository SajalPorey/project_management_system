const pool = require('../db/pool');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const SALT_ROUNDS = 10;

const register = async ({ name, email, password, role, department_id, phone, designation, reports_to }) => {
  // Check duplicate
  const [existing] = await pool.execute(
    'SELECT user_id FROM Users WHERE email = ?',
    [email]
  );
  if (existing.length > 0) throw new Error('Email already registered');

  const hash = await bcrypt.hash(password, SALT_ROUNDS);
  
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [result] = await connection.execute(
      `INSERT INTO Users (name, email, password_hash, role, designation, reports_to, department_id, phone, is_active)
       VALUES (?, ?, ?, 'employee', ?, ?, ?, ?, 0)`,
      [name, email, hash, designation || null, reports_to || null, department_id || null, phone || null]
    );
    
    await connection.execute(
      `INSERT INTO User_Requests (user_id, request_type, requested_role) VALUES (?, 'signup', ?)`,
      [result.insertId, role || 'employee']
    );
    
    await connection.commit();
    return result.insertId;
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
};

const login = async ({ email, password }) => {
  const [rows] = await pool.execute(
    `SELECT user_id, name, email, password_hash, role, department_id, is_active
     FROM Users WHERE email = ?`,
    [email]
  );
  if (rows.length === 0) throw new Error('Invalid email or password');

  const user = rows[0];
  if (!user.is_active) throw new Error('Account is deactivated. Contact HR.');

  const match = await bcrypt.compare(password, user.password_hash);
  if (!match) throw new Error('Invalid email or password');

  // Audit log
  await pool.execute(
    `INSERT INTO Audit_Logs (user_id, action, entity, entity_id) VALUES (?, 'USER_LOGIN', 'Users', ?)`,
    [user.user_id, user.user_id]
  );

  const payload = {
    user_id: user.user_id,
    name:    user.name,
    email:   user.email,
    role:    user.role,
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

  return { token, user: payload };
};

const getMe = async (user_id) => {
  const [rows] = await pool.execute(
    `SELECT u.user_id, u.name, u.email, u.role, u.designation, u.reports_to, u.phone, u.avatar, u.created_at,
            d.name AS department_name,
            m.name AS manager_name
     FROM Users u
     LEFT JOIN Departments d ON u.department_id = d.department_id
     LEFT JOIN Users m ON u.reports_to = m.user_id
     WHERE u.user_id = ?`,
    [user_id]
  );
  if (rows.length === 0) throw new Error('User not found');
  return rows[0];
};

module.exports = { register, login, getMe };
