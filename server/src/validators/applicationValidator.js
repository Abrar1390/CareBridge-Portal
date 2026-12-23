const { z } = require('zod');

const createApplicationSchema = z.object({
  opportunity_id: z.coerce.number().int().positive('Valid opportunity ID is required'),
  motivation: z
    .string()
    .trim()
    .min(10, 'Please write at least 10 characters explaining your motivation')
    .max(2000),
});

const updateApplicationStatusSchema = z.object({
  status: z.enum(['Approved', 'Rejected']),
  coordinator_remarks: z.string().trim().max(1000).optional().default(''),
});

module.exports = {
  createApplicationSchema,
  updateApplicationStatusSchema,
};
