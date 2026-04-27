const leaveService = require('../services/leave.service');

exports.apply = async (req, res) => {
  try {
    const id = await leaveService.apply({ ...req.body, user_id: req.user.user_id });
    res.status(201).json({ success: true, message: 'Leave applied', data: { leave_id: id } });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.getMyLeaves = async (req, res) => {
  try {
    const data = await leaveService.getMyLeaves(req.user.user_id, req.query);
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getPending = async (req, res) => {
  try {
    const data = await leaveService.getPending(req.query);
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.review = async (req, res) => {
  try {
    const io = req.app.get('io');
    await leaveService.review(req.params.id, req.body.action, req.user.user_id, io);
    res.json({ success: true, message: `Leave ${req.body.action}` });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};
