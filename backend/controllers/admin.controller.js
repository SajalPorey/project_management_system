const pool = require('../db/pool');

exports.getRequests = async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT r.request_id, r.request_type, r.requested_role, r.status, r.created_at,
             u.name AS user_name, u.email, d.name AS department_name
      FROM User_Requests r
      JOIN Users u ON r.user_id = u.user_id
      LEFT JOIN Departments d ON u.department_id = d.department_id
      WHERE r.status = 'pending'
      ORDER BY r.created_at DESC
    `);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.reviewRequest = async (req, res) => {
  const { id } = req.params;
  const { action } = req.body; // 'approved' or 'rejected'
  const reviewer_id = req.user.user_id;

  if (!['approved', 'rejected'].includes(action)) {
    return res.status(400).json({ success: false, message: 'Invalid action' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Get the request details
    const [requests] = await connection.execute(
      'SELECT user_id, request_type, requested_role FROM User_Requests WHERE request_id = ? AND status = "pending"',
      [id]
    );

    if (requests.length === 0) throw new Error('Request not found or already processed');
    const request = requests[0];

    // Update request status
    await connection.execute(
      'UPDATE User_Requests SET status = ?, reviewed_by = ? WHERE request_id = ?',
      [action, reviewer_id, id]
    );

    if (action === 'approved') {
      if (request.request_type === 'signup') {
        // Activate user and set role
        await connection.execute(
          'UPDATE Users SET is_active = 1, role = ? WHERE user_id = ?',
          [request.requested_role, request.user_id]
        );
      } else if (request.request_type === 'role_promotion') {
        // Update user role
        await connection.execute(
          'UPDATE Users SET role = ? WHERE user_id = ?',
          [request.requested_role, request.user_id]
        );
      }
    }

    await connection.commit();
    res.json({ success: true, message: `Request ${action} successfully` });
  } catch (err) {
    await connection.rollback();
    res.status(400).json({ success: false, message: err.message });
  } finally {
    connection.release();
  }
};
