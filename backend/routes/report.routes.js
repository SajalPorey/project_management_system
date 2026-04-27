const router = require('express').Router();
const ctrl   = require('../controllers/report.controller');
const auth   = require('../middleware/authMiddleware');
const role   = require('../middleware/roleMiddleware');

router.get('/dashboard',           auth, ctrl.dashboardStats);
router.get('/attendance-monthly',  auth, role('hr','manager'), ctrl.monthlyAttendance);
router.get('/project-efficiency',  auth, role('hr','manager'), ctrl.projectEfficiency);
router.get('/task-trends',         auth, role('hr','manager'), ctrl.taskTrends);
router.get('/employee-workload',   auth, role('hr','manager'), ctrl.employeeWorkload);

module.exports = router;
