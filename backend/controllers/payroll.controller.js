const payrollService = require('../services/payroll.service');

exports.getAll = async (req, res) => {
  try {
    const data = await payrollService.getAll(req.query);
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.create = async (req, res) => {
  try {
    const id = await payrollService.create(req.body, req.user.user_id);
    res.status(201).json({ success: true, message: 'Payroll entry created', data: { payroll_id: id } });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.update = async (req, res) => {
  try {
    const io = req.app.get('io');
    await payrollService.update(req.params.id, req.body, req.user.user_id, io);
    res.json({ success: true, message: 'Payroll updated' });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.getMyPayroll = async (req, res) => {
  try {
    const data = await payrollService.getMyPayroll(req.user.user_id);
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
