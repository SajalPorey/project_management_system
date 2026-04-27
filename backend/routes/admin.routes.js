const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Only HR can review user requests
router.get('/requests', authMiddleware, roleMiddleware('hr'), adminController.getRequests);
router.put('/requests/:id', authMiddleware, roleMiddleware('hr'), adminController.reviewRequest);

module.exports = router;
