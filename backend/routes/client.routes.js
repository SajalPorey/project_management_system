const express = require('express');
const router = express.Router();
const clientController = require('../controllers/client.controller');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Protect all client routes
router.use(authMiddleware);

router.get('/', clientController.getAll);
router.get('/:id', clientController.getById);

// Only manager and HR can create/update/delete clients
router.post('/', roleMiddleware('manager', 'hr'), clientController.create);
router.put('/:id', roleMiddleware('manager', 'hr'), clientController.update);
router.delete('/:id', roleMiddleware('manager', 'hr'), clientController.remove);

module.exports = router;
