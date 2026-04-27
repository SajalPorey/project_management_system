const taskService = require('../services/task.service');

exports.getAll = async (req, res) => {
  try {
    const data = await taskService.getAll(req.query);
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getById = async (req, res) => {
  try {
    const data = await taskService.getById(req.params.id);
    res.json({ success: true, data });
  } catch (err) { res.status(404).json({ success: false, message: err.message }); }
};

exports.create = async (req, res) => {
  try {
    const id = await taskService.create(req.body, req.user.user_id);
    res.status(201).json({ success: true, message: 'Task created', data: { task_id: id } });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.assign = async (req, res) => {
  try {
    const io = req.app.get('io');
    await taskService.assign(req.params.id, req.body.user_id, req.user.user_id, io);
    res.json({ success: true, message: 'Task assigned' });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.updateStatus = async (req, res) => {
  try {
    const io = req.app.get('io');
    await taskService.updateStatus(req.params.id, req.body.status, req.user.user_id, io);
    res.json({ success: true, message: 'Status updated' });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.update = async (req, res) => {
  try {
    await taskService.update(req.params.id, req.body, req.user.user_id);
    res.json({ success: true, message: 'Task updated' });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.remove = async (req, res) => {
  try {
    await taskService.remove(req.params.id, req.user.user_id);
    res.json({ success: true, message: 'Task deleted' });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.getMyTasks = async (req, res) => {
  try {
    const data = await taskService.getAll({ ...req.query, assigned_to: req.user.user_id });
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
