const attService = require('../services/attendance.service');

exports.checkIn = async (req, res) => {
  try {
    await attService.checkIn(req.user.user_id);
    res.json({ success: true, message: 'Checked in successfully' });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.checkOut = async (req, res) => {
  try {
    await attService.checkOut(req.user.user_id);
    res.json({ success: true, message: 'Checked out successfully' });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.getMyAttendance = async (req, res) => {
  try {
    const data = await attService.getMyAttendance(req.user.user_id, req.query);
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getReport = async (req, res) => {
  try {
    const data = await attService.getReport(req.query);
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getTodayStatus = async (req, res) => {
  try {
    const data = await attService.getTodayStatus(req.user.user_id);
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
