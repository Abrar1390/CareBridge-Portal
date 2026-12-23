const express = require('express');
const donationController = require('../controllers/donationController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const {
  createDonationSchema,
  updateDonationStatusSchema,
} = require('../validators/donationValidator');

const router = express.Router();

router.use(authenticate);

router.post('/', validate(createDonationSchema), donationController.createDonation);
router.get('/my', donationController.getMyDonations);
router.get('/', authorize('coordinator', 'admin'), donationController.getDonations);
router.get('/:id', donationController.getDonationById);
router.patch(
  '/:id/status',
  authorize('coordinator', 'admin'),
  validate(updateDonationStatusSchema),
  donationController.updateDonationStatus
);

module.exports = router;
