const router = require('express').Router();
const ctrl   = require('../controllers/misc.controller');
const auth   = require('../middleware/authMiddleware');
const role   = require('../middleware/roleMiddleware');

// Notifications
router.get('/',              auth, ctrl.getNotifications);
router.put('/:id/read',      auth, ctrl.markRead);
router.put('/read-all',      auth, ctrl.markAllRead);

module.exports = router;
