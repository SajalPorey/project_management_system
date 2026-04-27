const pool = require('../db/pool');

const checkIn = async (user_id) => {
  const today = new Date().toISOString().split('T')[0];
  const [existing] = await pool.execute(
    'SELECT attendance_id, check_out FROM Attendance WHERE user_id = ? AND date = ?',
    [user_id, today]
  );
  if (existing.length > 0 && existing[0].check_out) throw new Error('Already checked out today');
  if (existing.length > 0) throw new Error('Already checked in today');

  await pool.execute(
    `INSERT INTO Attendance (user_id, date, check_in, status) VALUES (?, ?, NOW(), 'present')`,
    [user_id, today]
  );

  await pool.execute(
    `INSERT INTO Audit_Logs (user_id, action, entity) VALUES (?, 'ATTENDANCE_CHECKIN', 'Attendance')`,
    [user_id]
  );
};

const checkOut = async (user_id) => {
  const today = new Date().toISOString().split('T')[0];
  const [existing] = await pool.execute(
    'SELECT attendance_id, check_in, check_out FROM Attendance WHERE user_id = ? AND date = ?',
    [user_id, today]
  );
  if (existing.length === 0) throw new Error('No check-in record found for today');
  if (existing[0].check_out) throw new Error('Already checked out today');

  await pool.execute(
    'UPDATE Attendance SET check_out = NOW() WHERE user_id = ? AND date = ?',
    [user_id, today]
  );

  await pool.execute(
    `INSERT INTO Audit_Logs (user_id, action, entity) VALUES (?, 'ATTENDANCE_CHECKOUT', 'Attendance')`,
    [user_id]
  );
};

const getMyAttendance = async (user_id, { month, year }) => {
  let where = 'WHERE user_id = ?';
  const params = [user_id];

  if (month && year) {
    where += ' AND MONTH(date) = ? AND YEAR(date) = ?';
    params.push(month, year);
  }

  const [rows] = await pool.execute(
    `SELECT attendance_id, date, check_in, check_out, status, hours_worked, notes
     FROM Attendance ${where} ORDER BY date DESC`,
    params
  );

  // Summary
  const [[summary]] = await pool.execute(
    `SELECT
       COUNT(CASE WHEN status = 'present' THEN 1 END) AS present_days,
       COUNT(CASE WHEN status = 'absent' THEN 1 END) AS absent_days,
       COUNT(CASE WHEN status = 'half_day' THEN 1 END) AS half_days,
       COUNT(CASE WHEN status = 'remote' THEN 1 END) AS remote_days,
       ROUND(AVG(hours_worked), 2) AS avg_hours
     FROM Attendance ${where}`,
    params
  );

  return { records: rows, summary };
};

const getReport = async ({ month, year, department_id, page = 1, limit = 20 }) => {
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  const lim = parseInt(limit, 10);
  let having = [];
  const params = [];

  if (month) { having.push('MONTH(a.date) = ?'); params.push(month); }
  if (year)  { having.push('YEAR(a.date) = ?');  params.push(year); }
  if (department_id) { having.push('u.department_id = ?'); params.push(department_id); }

  const whereClause = having.length ? 'WHERE ' + having.join(' AND ') : '';

  const [rows] = await pool.query(
    `SELECT u.user_id, u.name, u.email, d.name AS department,
            COUNT(CASE WHEN a.status = 'present' THEN 1 END) AS present_days,
            COUNT(CASE WHEN a.status = 'absent'  THEN 1 END) AS absent_days,
            COUNT(CASE WHEN a.status = 'half_day' THEN 1 END) AS half_days,
            COUNT(CASE WHEN a.status = 'remote'  THEN 1 END) AS remote_days,
            ROUND(SUM(a.hours_worked), 2) AS total_hours,
            ROUND(AVG(a.hours_worked), 2) AS avg_daily_hours
     FROM Users u
     LEFT JOIN Attendance a ON u.user_id = a.user_id
     LEFT JOIN Departments d ON u.department_id = d.department_id
     ${whereClause}
     GROUP BY u.user_id
     ORDER BY u.name
     LIMIT ${lim} OFFSET ${offset}`,
    params
  );

  return rows;
};

const getTodayStatus = async (user_id) => {
  const today = new Date().toISOString().split('T')[0];
  const [rows] = await pool.execute(
    'SELECT attendance_id, check_in, check_out, status, hours_worked FROM Attendance WHERE user_id = ? AND date = ?',
    [user_id, today]
  );
  return rows[0] || null;
};

module.exports = { checkIn, checkOut, getMyAttendance, getReport, getTodayStatus };
