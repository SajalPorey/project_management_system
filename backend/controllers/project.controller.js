const projectService = require('../services/project.service');

exports.getAll = async (req, res) => {
  try {
    const data = await projectService.getAll(req.query, req.user);
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getById = async (req, res) => {
  try {
    const data = await projectService.getById(req.params.id);
    res.json({ success: true, data });
  } catch (err) { res.status(404).json({ success: false, message: err.message }); }
};

exports.create = async (req, res) => {
  try {
    const id = await projectService.create(req.body, req.user.user_id);
    res.status(201).json({ success: true, message: 'Project created', data: { project_id: id } });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.update = async (req, res) => {
  try {
    await projectService.update(req.params.id, req.body, req.user.user_id);
    res.json({ success: true, message: 'Project updated' });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.remove = async (req, res) => {
  try {
    await projectService.remove(req.params.id, req.user.user_id);
    res.json({ success: true, message: 'Project deleted' });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.addMember = async (req, res) => {
  try {
    await projectService.addMember(req.params.id, req.body.user_id, req.body.role);
    res.json({ success: true, message: 'Member added' });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.removeMember = async (req, res) => {
  try {
    await projectService.removeMember(req.params.id, req.body.user_id);
    res.json({ success: true, message: 'Member removed' });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.getMyProjects = async (req, res) => {
  try {
    const data = await projectService.getMyProjects(req.user.user_id);
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
