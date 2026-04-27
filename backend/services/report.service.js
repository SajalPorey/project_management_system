const pool = require('../db/pool');

/* ── Monthly Attendance Report ─────────────────────────────────────────── */
const monthlyAttendance = async ({ month, year }) => {
  const [rows] = await pool.query(
    `SELECT
       u.user_id, u.name, d.name AS department,
       COUNT(a.attendance_id)                                      AS working_days_recorded,
       SUM(CASE WHEN a.status = 'present'  THEN 1 ELSE 0 END)    AS present,
       SUM(CASE WHEN a.status = 'absent'   THEN 1 ELSE 0 END)    AS absent,
       SUM(CASE WHEN a.status = 'half_day' THEN 1 ELSE 0 END)    AS half_day,
       SUM(CASE WHEN a.status = 'remote'   THEN 1 ELSE 0 END)    AS remote,
       ROUND(SUM(a.hours_worked), 2)                              AS total_hours,
       ROUND(AVG(a.hours_worked), 2)                             AS avg_hours,
       ROUND(
         SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END)
         / NULLIF(COUNT(a.attendance_id), 0) * 100, 1
       )                                                           AS attendance_pct
     FROM Users u
     LEFT JOIN Departments d  ON u.department_id = d.department_id
     LEFT JOIN Attendance a   ON u.user_id = a.user_id
                              AND MONTH(a.date) = ? AND YEAR(a.date) = ?
     WHERE u.is_active = 1
     GROUP BY u.user_id
     ORDER BY attendance_pct DESC`,
    [month, year]
  );
  return rows;
};

/* ── Project Efficiency Report ─────────────────────────────────────────── */
const projectEfficiency = async () => {
  const [rows] = await pool.query(
    `SELECT
       p.project_id, p.name, p.status, p.priority,
       p.start_date, p.end_date, p.budget,
       u.name AS manager_name,
       COUNT(t.task_id)                                           AS total_tasks,
       SUM(CASE WHEN t.status = 'done'        THEN 1 ELSE 0 END) AS done_tasks,
       SUM(CASE WHEN t.status = 'in_progress' THEN 1 ELSE 0 END) AS in_progress_tasks,
       SUM(CASE WHEN t.status = 'todo'        THEN 1 ELSE 0 END) AS todo_tasks,
       SUM(CASE WHEN t.status = 'cancelled'   THEN 1 ELSE 0 END) AS cancelled_tasks,
       ROUND(
         SUM(CASE WHEN t.status = 'done' THEN 1 ELSE 0 END)
         / NULLIF(COUNT(t.task_id), 0) * 100, 1
       )                                                          AS completion_pct,
       DATEDIFF(IFNULL(p.end_date, CURDATE()), p.start_date)     AS planned_days,
       COUNT(DISTINCT pm.user_id)                                 AS team_size
     FROM Projects p
     LEFT JOIN Users u          ON p.manager_id   = u.user_id
     LEFT JOIN Tasks t          ON p.project_id   = t.project_id
     LEFT JOIN Project_Members pm ON p.project_id = pm.project_id
     GROUP BY p.project_id
     ORDER BY completion_pct DESC`
  );
  return rows;
};

/* ── Task Completion Trends (last 6 months) ────────────────────────────── */
const taskCompletionTrends = async () => {
  const [rows] = await pool.query(
    `SELECT
       DATE_FORMAT(t.updated_at, '%Y-%m') AS month,
       COUNT(*)                           AS total_tasks_completed,
       COUNT(DISTINCT t.project_id)       AS projects_active,
       ROUND(AVG(DATEDIFF(t.updated_at, t.created_at)), 1) AS avg_days_to_complete
     FROM Tasks t
     WHERE t.status = 'done'
       AND t.updated_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
     GROUP BY DATE_FORMAT(t.updated_at, '%Y-%m')
     ORDER BY month ASC`
  );
  return rows;
};

/* ── Employee Workload Analysis ────────────────────────────────────────── */
const employeeWorkload = async () => {
  const [rows] = await pool.query(
    `SELECT
       u.user_id, u.name, u.role, d.name AS department,
       COUNT(DISTINCT pm.project_id) AS total_projects,
       COUNT(DISTINCT t.task_id)     AS total_tasks,
       SUM(CASE WHEN t.status = 'todo'        THEN 1 ELSE 0 END) AS todo_tasks,
       SUM(CASE WHEN t.status = 'in_progress' THEN 1 ELSE 0 END) AS in_progress_tasks,
       SUM(CASE WHEN t.status = 'done'        THEN 1 ELSE 0 END) AS done_tasks,
       SUM(CASE WHEN t.priority = 'critical'  THEN 1 ELSE 0 END) AS critical_tasks,
       (SELECT COUNT(*) FROM Tasks t2
        WHERE t2.assigned_to = u.user_id
          AND t2.due_date < CURDATE()
          AND t2.status NOT IN ('done','cancelled')
       ) AS overdue_tasks,
       ROUND(AVG(a.hours_worked), 2) AS avg_daily_hours_this_month
     FROM Users u
     LEFT JOIN Departments d    ON u.department_id = d.department_id
     LEFT JOIN Project_Members pm ON u.user_id   = pm.user_id
     LEFT JOIN Tasks t          ON u.user_id      = t.assigned_to
     LEFT JOIN Attendance a     ON u.user_id      = a.user_id
                                AND MONTH(a.date) = MONTH(CURDATE())
                                AND YEAR(a.date)  = YEAR(CURDATE())
     WHERE u.is_active = 1
     GROUP BY u.user_id
     ORDER BY total_tasks DESC`
  );
  return rows;
};

/* ── Dashboard KPIs ────────────────────────────────────────────────────── */
const dashboardStats = async (role, user_id) => {
  if (role === 'employee') {
    const [[tasks]] = await pool.query(
      `SELECT
         COUNT(*) AS total,
         SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) AS done,
         SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) AS in_progress,
         SUM(CASE WHEN due_date < CURDATE() AND status NOT IN ('done','cancelled') THEN 1 ELSE 0 END) AS overdue
       FROM Tasks WHERE assigned_to = ?`, [user_id]
    );
    const [[projects]] = await pool.query(
      `SELECT COUNT(DISTINCT project_id) AS total FROM Project_Members WHERE user_id = ?`, [user_id]
    );
    const today = new Date().toISOString().split('T')[0];
    const [[attendance]] = await pool.query(
      `SELECT attendance_id, status FROM Attendance WHERE user_id = ? AND date = ?`, [user_id, today]
    );
    const [[leaves]] = await pool.query(
      `SELECT COUNT(*) AS pending FROM Leave_Requests WHERE user_id = ? AND status = 'pending'`, [user_id]
    );
    return { tasks, projects, attendance: attendance || null, leaves };
  }

  if (role === 'manager') {
    const [[projects]] = await pool.query(
      `SELECT
         COUNT(*) AS total,
         SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active,
         SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed
       FROM Projects WHERE manager_id = ?`, [user_id]
    );
    const [[tasks]] = await pool.query(
      `SELECT
         COUNT(t.task_id) AS total,
         SUM(CASE WHEN t.status = 'in_progress' THEN 1 ELSE 0 END) AS in_progress,
         SUM(CASE WHEN t.due_date < CURDATE() AND t.status NOT IN ('done','cancelled') THEN 1 ELSE 0 END) AS overdue
       FROM Tasks t JOIN Projects p ON t.project_id = p.project_id WHERE p.manager_id = ?`, [user_id]
    );
    const [[leaves]] = await pool.query(
      `SELECT COUNT(*) AS pending FROM Leave_Requests WHERE status = 'pending'`
    );
    return { projects, tasks, leaves };
  }

  // HR
  const [[employees]] = await pool.query(
    `SELECT COUNT(*) AS total, SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) AS active FROM Users`
  );
  const [[payroll]] = await pool.query(
    `SELECT COUNT(*) AS pending FROM Payroll WHERE status = 'pending' AND month = MONTH(CURDATE()) AND year = YEAR(CURDATE())`
  );
  const [[leaves]] = await pool.query(
    `SELECT COUNT(*) AS pending FROM Leave_Requests WHERE status = 'pending'`
  );
  const [[projects]] = await pool.query(
    `SELECT COUNT(*) AS total, SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active FROM Projects`
  );
  return { employees, payroll, leaves, projects };
};

module.exports = { monthlyAttendance, projectEfficiency, taskCompletionTrends, employeeWorkload, dashboardStats };
