const clientService = require('../services/client.service');

exports.getAll = async (req, res) => {
  try {
    const data = await clientService.getAll(req.query);
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getById = async (req, res) => {
  try {
    const data = await clientService.getById(req.params.id);
    res.json({ success: true, data });
  } catch (err) { res.status(404).json({ success: false, message: err.message }); }
};

exports.create = async (req, res) => {
  try {
    const id = await clientService.create(req.body, req.user.user_id);
    res.status(201).json({ success: true, message: 'Client created', data: { client_id: id } });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.update = async (req, res) => {
  try {
    await clientService.update(req.params.id, req.body, req.user.user_id);
    res.json({ success: true, message: 'Client updated' });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.remove = async (req, res) => {
  try {
    await clientService.remove(req.params.id, req.user.user_id);
    res.json({ success: true, message: 'Client deleted' });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};
