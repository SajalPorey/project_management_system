const router = require('express').Router();
const ctrl   = require('../controllers/payroll.controller');
const auth   = require('../middleware/authMiddleware');
const role   = require('../middleware/roleMiddleware');

router.get('/my',    auth, ctrl.getMyPayroll);
router.get('/',      auth, role('hr'), ctrl.getAll);
router.post('/',     auth, role('hr'), ctrl.create);
router.put('/:id',   auth, role('hr'), ctrl.update);

module.exports = router;
