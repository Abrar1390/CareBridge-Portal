const { z } = require('zod');

const registerSchema = z.object({
  full_name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(120),
  email: z.string().trim().email('Please provide a valid email address').max(255),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100),
  phone: z.string().trim().min(7, 'Phone number must be at least 7 characters').max(30),
  address: z.string().trim().min(5, 'Address must be at least 5 characters').max(500),
  skills: z.string().trim().max(500).optional().default(''),
});

const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

module.exports = {
  registerSchema,
  loginSchema,
};
