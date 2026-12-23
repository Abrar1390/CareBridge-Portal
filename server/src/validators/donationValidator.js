const { z } = require('zod');

const DONATION_CATEGORIES = [
  'Food',
  'Clothing',
  'Books',
  'Stationery',
  'Hygiene Products',
  'Medical Supplies',
  'Other',
];

const DONATION_STATUSES = [
  'Pledged',
  'Confirmed',
  'Collection Scheduled',
  'Collected',
  'Distributed',
  'Cancelled',
];

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const createDonationSchema = z.object({
  item_name: z.string().trim().min(2, 'Item name is required').max(200),
  category: z.enum(DONATION_CATEGORIES),
  description: z.string().trim().max(2000).optional().default(''),
  quantity: z.coerce.number().positive('Quantity must be greater than zero').max(1000000),
  unit: z.string().trim().min(1, 'Unit of measurement is required').max(40),
  collection_location: z.string().trim().min(3, 'Collection location is required').max(255),
  preferred_collection_date: z
    .string()
    .regex(dateRegex, 'Preferred collection date must be in YYYY-MM-DD format'),
});

const updateDonationStatusSchema = z.object({
  status: z.enum(DONATION_STATUSES),
  coordinator_remarks: z.string().trim().max(1000).optional().default(''),
});

module.exports = {
  DONATION_CATEGORIES,
  DONATION_STATUSES,
  createDonationSchema,
  updateDonationStatusSchema,
};
