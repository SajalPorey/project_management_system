const userService = require('../services/user.service');

exports.getAll = async (req, res) => {
  try {
    const data = await userService.getAll(req.query);
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getById = async (req, res) => {
  try {
    const data = await userService.getById(req.params.id);
    res.json({ success: true, data });
  } catch (err) { res.status(404).json({ success: false, message: err.message }); }
};

exports.update = async (req, res) => {
  try {
    await userService.update(req.params.id, req.body, req.user.user_id);
    res.json({ success: true, message: 'Employee updated' });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.create = async (req, res) => {
  try {
    const id = await userService.create(req.body, req.user.user_id);
    res.status(201).json({ success: true, message: 'Employee created', data: { user_id: id } });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

const pool = require('../db/pool');
exports.requestPromotion = async (req, res) => {
  const { requested_role } = req.body;
  const user_id = req.user.user_id;

  if (!['manager', 'hr'].includes(requested_role)) {
    return res.status(400).json({ success: false, message: 'Invalid role requested' });
  }

  try {
    const [existing] = await pool.execute(
      'SELECT request_id FROM User_Requests WHERE user_id = ? AND status = "pending" AND request_type = "role_promotion"',
      [user_id]
    );
    if (existing.length > 0) return res.status(400).json({ success: false, message: 'You already have a pending promotion request' });

    await pool.execute(
      'INSERT INTO User_Requests (user_id, request_type, requested_role) VALUES (?, "role_promotion", ?)',
      [user_id, requested_role]
    );

    res.json({ success: true, message: 'Promotion request submitted to HR' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
