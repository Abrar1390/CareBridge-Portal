const db = require('../config/db');
const AppError = require('../utils/AppError');

const getMyProfile = async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT id, full_name, email, phone, address, skills, role, is_active, created_at
       FROM users WHERE id = $1`,
      [req.user.id]
    );
    if (!result.rows.length) return next(new AppError('User not found.', 404));
    res.status(200).json({ success: true, data: { user: result.rows[0] } });
  } catch (err) {
    next(err);
  }
};

const updateMyProfile = async (req, res, next) => {
  try {
    const { full_name, phone, address, skills } = req.body;
    const result = await db.query(
      `UPDATE users SET full_name = $1, phone = $2, address = $3, skills = $4
       WHERE id = $5
       RETURNING id, full_name, email, phone, address, skills, role, is_active, created_at, updated_at`,
      [full_name, phone, address, skills || '', req.user.id]
    );
    if (!result.rows.length) return next(new AppError('User not found.', 404));
    res.status(200).json({ success: true, message: 'Profile updated successfully.', data: { user: result.rows[0] } });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMyProfile, updateMyProfile };
