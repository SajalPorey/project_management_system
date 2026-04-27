const router = require('express').Router();
const ctrl   = require('../controllers/project.controller');
const auth   = require('../middleware/authMiddleware');
const role   = require('../middleware/roleMiddleware');

router.get('/',                  auth, ctrl.getAll);
router.get('/my',                auth, ctrl.getMyProjects);
router.get('/:id',               auth, ctrl.getById);
router.post('/',                 auth, role('manager','hr'), ctrl.create);
router.put('/:id',               auth, role('manager','hr'), ctrl.update);
router.delete('/:id',            auth, role('manager','hr'), ctrl.remove);
router.post('/:id/members',      auth, role('manager'), ctrl.addMember);
router.delete('/:id/members',    auth, role('manager'), ctrl.removeMember);

module.exports = router;
