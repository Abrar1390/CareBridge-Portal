const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/admin', authorize('admin'), dashboardController.getAdminDashboard);
router.get('/coordinator', authorize('coordinator'), dashboardController.getCoordinatorDashboard);
router.get('/volunteer', authorize('volunteer'), dashboardController.getVolunteerDashboard);

module.exports = router;
