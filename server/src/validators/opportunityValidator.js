const { z } = require('zod');

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/;
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const opportunityBaseSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(200),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(3000),
  location: z.string().trim().min(2, 'Location is required').max(200),
  event_date: z.string().regex(dateRegex, 'Event date must be in YYYY-MM-DD format'),
  start_time: z.string().regex(timeRegex, 'Start time must be in HH:MM format'),
  end_time: z.string().regex(timeRegex, 'End time must be in HH:MM format'),
  capacity: z.coerce.number().int().min(1, 'Capacity must be at least 1').max(10000),
  required_skills: z.string().trim().max(500).optional().default(''),
  status: z
    .enum(['Open', 'Full', 'In Progress', 'Completed', 'Cancelled'])
    .optional()
    .default('Open'),
});

const createOpportunitySchema = opportunityBaseSchema.refine(
  (data) => data.end_time > data.start_time,
  {
    message: 'End time must be after start time',
    path: ['end_time'],
  }
);

const updateOpportunitySchema = opportunityBaseSchema.partial().refine(
  (data) => {
    if (data.start_time && data.end_time) {
      return data.end_time > data.start_time;
    }
    return true;
  },
  {
    message: 'End time must be after start time',
    path: ['end_time'],
  }
);

module.exports = {
  createOpportunitySchema,
  updateOpportunitySchema,
};
