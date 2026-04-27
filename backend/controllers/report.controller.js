const reportService = require('../services/report.service');

exports.monthlyAttendance = async (req, res) => {
  try {
    const { month = new Date().getMonth() + 1, year = new Date().getFullYear() } = req.query;
    const data = await reportService.monthlyAttendance({ month, year });
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.projectEfficiency = async (req, res) => {
  try {
    const data = await reportService.projectEfficiency();
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.taskTrends = async (req, res) => {
  try {
    const data = await reportService.taskCompletionTrends();
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.employeeWorkload = async (req, res) => {
  try {
    const data = await reportService.employeeWorkload();
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.dashboardStats = async (req, res) => {
  try {
    const data = await reportService.dashboardStats(req.user.role, req.user.user_id);
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
