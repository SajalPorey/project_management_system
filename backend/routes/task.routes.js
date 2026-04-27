const router = require('express').Router();
const ctrl   = require('../controllers/task.controller');
const auth   = require('../middleware/authMiddleware');
const role   = require('../middleware/roleMiddleware');

router.get('/my',           auth, ctrl.getMyTasks);
router.get('/',             auth, ctrl.getAll);
router.get('/:id',          auth, ctrl.getById);
router.post('/',            auth, role('manager'), ctrl.create);
router.put('/:id',          auth, ctrl.update);
router.patch('/:id/status', auth, ctrl.updateStatus);
router.post('/:id/assign',  auth, role('manager'), ctrl.assign);
router.delete('/:id',       auth, role('manager'), ctrl.remove);

module.exports = router;
