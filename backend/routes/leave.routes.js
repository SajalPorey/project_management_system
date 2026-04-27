const router = require('express').Router();
const ctrl   = require('../controllers/leave.controller');
const auth   = require('../middleware/authMiddleware');
const role   = require('../middleware/roleMiddleware');

router.post('/',          auth, ctrl.apply);
router.get('/my',         auth, ctrl.getMyLeaves);
router.get('/pending',    auth, role('manager','hr'), ctrl.getPending);
router.put('/:id/review', auth, role('manager','hr'), ctrl.review);

module.exports = router;
