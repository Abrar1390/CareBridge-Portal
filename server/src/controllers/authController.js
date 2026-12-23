const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const AppError = require('../utils/AppError');

const SALT_ROUNDS = 12;

const signToken = (user) => {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// Public registration is deliberately limited to volunteers. Coordinator and admin
// roles remain protected so a visitor cannot escalate privileges.
const register = async (req, res, next) => {
  try {
    const { full_name, email, password, phone, address, skills } = req.body;
    const normalizedEmail = email.toLowerCase();
    const existing = await db.query('SELECT id FROM users WHERE LOWER(email) = $1', [normalizedEmail]);
    if (existing.rows.length) return next(new AppError('An account with this email already exists.', 409));

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const result = await db.query(
      `INSERT INTO users (full_name, email, password_hash, phone, address, skills, role)
       VALUES ($1, $2, $3, $4, $5, $6, 'volunteer')
       RETURNING id, full_name, email, phone, address, skills, role, is_active, created_at`,
      [full_name, normalizedEmail, passwordHash, phone, address, skills || '']
    );
    const user = result.rows[0];
    res.status(201).json({ success: true, message: 'Volunteer account created successfully.', data: { user, token: signToken(user) } });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase();

    const result = await db.query(
      'SELECT id, full_name, email, password_hash, phone, address, skills, role, is_active, created_at FROM users WHERE LOWER(email) = $1',
      [normalizedEmail]
    );

    if (result.rows.length === 0) {
      return next(new AppError('Invalid email or password.', 401));
    }

    const userRecord = result.rows[0];
    if (!userRecord.is_active) {
      return next(new AppError('Your account has been deactivated. Please contact an administrator.', 403));
    }

    const isPasswordValid = await bcrypt.compare(password, userRecord.password_hash);
    if (!isPasswordValid) {
      return next(new AppError('Invalid email or password.', 401));
    }

    const { password_hash, ...user } = userRecord;
    const token = signToken(user);

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: { user, token },
    });
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
};

module.exports = {
  register,
  login,
  getMe,
};
