const router = require('express').Router();
const ctrl   = require('../controllers/misc.controller');
const auth   = require('../middleware/authMiddleware');
const role   = require('../middleware/roleMiddleware');

router.get('/',      auth, ctrl.getDepartments);
router.post('/',     auth, role('hr'), ctrl.createDepartment);
router.put('/:id',   auth, role('hr'), ctrl.updateDepartment);
router.delete('/:id',auth, role('hr'), ctrl.deleteDepartment);

module.exports = router;
