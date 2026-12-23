const express = require('express');
const { z } = require('zod');
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validateMiddleware');

const router = express.Router();
const profileSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(30),
  address: z.string().trim().min(5).max(500),
  skills: z.string().trim().max(500).optional().default(''),
});

router.use(authenticate);
router.get('/me', userController.getMyProfile);
router.put('/me', validate(profileSchema), userController.updateMyProfile);

module.exports = router;
