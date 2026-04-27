const notifService = require('../services/notification.service');
const deptService = require('../services/department.service');

exports.getNotifications = async (req, res) => {
  try {
    const data = await notifService.getMyNotifications(req.user.user_id, req.query);
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.markRead = async (req, res) => {
  try {
    await notifService.markRead(req.params.id, req.user.user_id);
    res.json({ success: true, message: 'Notification marked as read' });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.markAllRead = async (req, res) => {
  try {
    await notifService.markAllRead(req.user.user_id);
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

// Departments
exports.getDepartments = async (req, res) => {
  try {
    const data = await deptService.getAll();
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.createDepartment = async (req, res) => {
  try {
    const id = await deptService.create(req.body);
    res.status(201).json({ success: true, message: 'Department created', data: { department_id: id } });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.updateDepartment = async (req, res) => {
  try {
    await deptService.update(req.params.id, req.body);
    res.json({ success: true, message: 'Department updated' });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.deleteDepartment = async (req, res) => {
  try {
    await deptService.remove(req.params.id);
    res.json({ success: true, message: 'Department deleted' });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};
