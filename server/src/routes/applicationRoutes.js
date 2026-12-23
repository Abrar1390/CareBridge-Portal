const express = require('express');
const applicationController = require('../controllers/applicationController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const {
  createApplicationSchema,
  updateApplicationStatusSchema,
} = require('../validators/applicationValidator');

const router = express.Router();

router.use(authenticate);

router.post(
  '/',
  authorize('volunteer'),
  validate(createApplicationSchema),
  applicationController.createApplication
);

router.get('/my', authorize('volunteer'), applicationController.getMyApplications);

router.get('/', authorize('coordinator', 'admin'), applicationController.getApplications);

router.patch(
  '/:id/status',
  authorize('coordinator', 'admin'),
  validate(updateApplicationStatusSchema),
  applicationController.updateApplicationStatus
);

router.patch('/:id/cancel', authorize('volunteer'), applicationController.cancelApplication);

module.exports = router;
