const router = require('express').Router();
const ctrl   = require('../controllers/user.controller');
const auth   = require('../middleware/authMiddleware');
const role   = require('../middleware/roleMiddleware');

router.get('/',      auth, role('hr','manager'), ctrl.getAll);
router.post('/',     auth, role('hr'), ctrl.create);
router.post('/request-promotion', auth, ctrl.requestPromotion);
router.get('/:id',   auth, ctrl.getById);
router.put('/:id',   auth, role('hr'), ctrl.update);

module.exports = router;
