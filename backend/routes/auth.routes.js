const router = require('express').Router();
const ctrl   = require('../controllers/auth.controller');
const auth   = require('../middleware/authMiddleware');

router.post('/register', ctrl.register);
router.post('/login',    ctrl.login);
router.post('/logout',   auth, ctrl.logout);
router.get('/me',        auth, ctrl.me);

module.exports = router;
