const router = require('express').Router();
const ctrl   = require('../controllers/attendance.controller');
const auth   = require('../middleware/authMiddleware');
const role   = require('../middleware/roleMiddleware');

router.post('/checkin',  auth, ctrl.checkIn);
router.post('/checkout', auth, ctrl.checkOut);
router.get('/today',     auth, ctrl.getTodayStatus);
router.get('/my',        auth, ctrl.getMyAttendance);
router.get('/report',    auth, role('hr','manager'), ctrl.getReport);

module.exports = router;
