const pool = require('../db/pool');

const getAll = async ({ month, year, status, search, page = 1, limit = 20 }) => {
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  const lim = parseInt(limit, 10);
  let where = 'WHERE 1=1';
  const params = [];
  if (month)  { where += ' AND p.month = ?';  params.push(month); }
  if (year)   { where += ' AND p.year = ?';   params.push(year); }
  if (status) { where += ' AND p.status = ?'; params.push(status); }
  if (search) { where += ' AND u.name LIKE ?'; params.push(`%${search}%`); }

  const [rows] = await pool.query(
    `SELECT p.*, u.name, u.email, d.name AS department
     FROM Payroll p
     JOIN Users u ON p.user_id = u.user_id
     LEFT JOIN Departments d ON u.department_id = d.department_id
     ${where}
     ORDER BY p.year DESC, p.month DESC, u.name
     LIMIT ${lim} OFFSET ${offset}`,
    params
  );
  const [[{ total }]] = await pool.execute(
    `SELECT COUNT(*) AS total FROM Payroll p JOIN Users u ON p.user_id = u.user_id ${where}`,
    params
  );
  return { payroll: rows, total };
};

// Uses transaction: insert payroll + audit log atomically
const create = async ({ user_id, month, year, basic_salary, allowances, deductions }, processed_by) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.execute(
      `INSERT INTO Payroll (user_id, month, year, basic_salary, allowances, deductions, processed_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [user_id, month, year, basic_salary, allowances || 0, deductions || 0, processed_by]
    );
    const payroll_id = result.insertId;

    await conn.execute(
      `INSERT INTO Audit_Logs (user_id, action, entity, entity_id, metadata)
       VALUES (?, 'PAYROLL_CREATED', 'Payroll', ?, ?)`,
      [processed_by, payroll_id, JSON.stringify({ user_id, month, year, basic_salary })]
    );

    await conn.commit();
    return payroll_id;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

// Uses transaction: update payroll + audit log + notification
const update = async (payroll_id, data, processed_by, io) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const fields = [];
    const params = [];
    const allowed = ['basic_salary','allowances','deductions','status','paid_at'];
    for (const key of allowed) {
      if (data[key] !== undefined) { fields.push(`${key} = ?`); params.push(data[key]); }
    }
    if (data.status === 'paid') {
      fields.push('paid_at = NOW()');
      fields.push('processed_by = ?');
      params.push(processed_by);
    }
    if (fields.length === 0) throw new Error('No fields to update');
    params.push(payroll_id);

    await conn.execute(`UPDATE Payroll SET ${fields.join(', ')} WHERE payroll_id = ?`, params);

    const [[payroll]] = await conn.execute(
      'SELECT user_id, month, year, net_salary FROM Payroll WHERE payroll_id = ?', [payroll_id]
    );

    await conn.execute(
      `INSERT INTO Audit_Logs (user_id, action, entity, entity_id, metadata)
       VALUES (?, 'PAYROLL_UPDATED', 'Payroll', ?, ?)`,
      [processed_by, payroll_id, JSON.stringify(data)]
    );

    if (data.status === 'paid') {
      const [notif] = await conn.execute(
        `INSERT INTO Notifications (user_id, title, message, type) VALUES (?, 'Salary Credited', ?, 'payroll')`,
        [payroll.user_id, `Your salary for ${payroll.month}/${payroll.year} (₹${payroll.net_salary}) has been credited.`]
      );
      if (io) {
        io.to(`user_${payroll.user_id}`).emit('notification', {
          notification_id: notif.insertId,
          title: 'Salary Credited',
          message: `Your salary has been credited.`,
          type: 'payroll',
          created_at: new Date()
        });
      }
    }

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

const getMyPayroll = async (user_id) => {
  const [rows] = await pool.execute(
    `SELECT payroll_id, month, year, basic_salary, allowances, deductions, net_salary, status, paid_at
     FROM Payroll WHERE user_id = ? ORDER BY year DESC, month DESC`,
    [user_id]
  );
  return rows;
};

module.exports = { getAll, create, update, getMyPayroll };
