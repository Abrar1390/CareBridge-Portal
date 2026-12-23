const express = require('express');
const jwt = require('jsonwebtoken');
const opportunityController = require('../controllers/opportunityController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const {
  createOpportunitySchema,
  updateOpportunitySchema,
} = require('../validators/opportunityValidator');

const router = express.Router();

// Optional auth for public listing so ?mine=true can identify coordinator
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ') && process.env.JWT_SECRET) {
    try {
      const token = authHeader.split(' ')[1];
      req.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      // Ignore invalid optional token on public route
    }
  }
  next();
};

router.get('/', optionalAuth, opportunityController.getOpportunities);
router.get('/:id', opportunityController.getOpportunityById);

router.post(
  '/',
  authenticate,
  authorize('coordinator', 'admin'),
  validate(createOpportunitySchema),
  opportunityController.createOpportunity
);

router.put(
  '/:id',
  authenticate,
  authorize('coordinator', 'admin'),
  validate(updateOpportunitySchema),
  opportunityController.updateOpportunity
);

router.delete(
  '/:id',
  authenticate,
  authorize('coordinator', 'admin'),
  opportunityController.deleteOpportunity
);

module.exports = router;
