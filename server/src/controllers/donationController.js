const db = require('../config/db');
const AppError = require('../utils/AppError');
const { parsePagination, formatPaginatedResponse } = require('../utils/pagination');
const donationService = require('../services/donationService');
const { DONATION_CATEGORIES, DONATION_STATUSES } = require('../validators/donationValidator');

const createDonation = async (req, res, next) => {
  try {
    const donation = await donationService.createDonationPledge({
      donorId: req.user.id,
      data: req.body,
    });

    res.status(201).json({
      success: true,
      message: 'Donation pledge submitted successfully.',
      data: { donation },
    });
  } catch (err) {
    next(err);
  }
};

const getMyDonations = async (req, res, next) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const { status, category, search } = req.query;

    const conditions = ['d.donor_id = $1'];
    const params = [req.user.id];

    if (status && DONATION_STATUSES.includes(status)) {
      params.push(status);
      conditions.push(`d.status = $${params.length}`);
    }

    if (category && DONATION_CATEGORIES.includes(category)) {
      params.push(category);
      conditions.push(`d.category = $${params.length}`);
    }

    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      conditions.push(`d.item_name ILIKE $${params.length}`);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    const countRes = await db.query(
      `SELECT COUNT(*)::int AS total FROM donations d ${whereClause}`,
      params
    );
    const total = countRes.rows[0].total;

    params.push(limit, offset);
    const listRes = await db.query(
      `SELECT d.*
       FROM donations d
       ${whereClause}
       ORDER BY d.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    res.status(200).json({
      success: true,
      data: formatPaginatedResponse(listRes.rows, total, page, limit),
    });
  } catch (err) {
    next(err);
  }
};

const getDonations = async (req, res, next) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const { status, category, search } = req.query;

    const conditions = [];
    const params = [];

    if (status && DONATION_STATUSES.includes(status)) {
      params.push(status);
      conditions.push(`d.status = $${params.length}`);
    }

    if (category && DONATION_CATEGORIES.includes(category)) {
      params.push(category);
      conditions.push(`d.category = $${params.length}`);
    }

    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      conditions.push(`(d.item_name ILIKE $${params.length} OR u.full_name ILIKE $${params.length})`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countRes = await db.query(
      `SELECT COUNT(*)::int AS total
       FROM donations d
       JOIN users u ON d.donor_id = u.id
       ${whereClause}`,
      params
    );
    const total = countRes.rows[0].total;

    params.push(limit, offset);
    const listRes = await db.query(
      `SELECT
        d.*,
        u.full_name AS donor_name,
        u.email AS donor_email,
        u.phone AS donor_phone
       FROM donations d
       JOIN users u ON d.donor_id = u.id
       ${whereClause}
       ORDER BY d.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    res.status(200).json({
      success: true,
      data: formatPaginatedResponse(listRes.rows, total, page, limit),
    });
  } catch (err) {
    next(err);
  }
};

const getDonationById = async (req, res, next) => {
  try {
    const donationId = parseInt(req.params.id, 10);
    if (Number.isNaN(donationId)) {
      return next(new AppError('Invalid donation ID.', 400));
    }

    const donationRes = await db.query(
      `SELECT
        d.*,
        u.full_name AS donor_name,
        u.email AS donor_email,
        u.phone AS donor_phone
       FROM donations d
       JOIN users u ON d.donor_id = u.id
       WHERE d.id = $1`,
      [donationId]
    );

    if (donationRes.rows.length === 0) {
      return next(new AppError('Donation pledge not found.', 404));
    }

    const donation = donationRes.rows[0];
    if (req.user.role === 'volunteer' && donation.donor_id !== req.user.id) {
      return next(new AppError('Access denied. You can only view your own donations.', 403));
    }

    const historyRes = await db.query(
      `SELECT
        h.*,
        u.full_name AS changed_by_name,
        u.role AS changed_by_role
       FROM donation_status_history h
       JOIN users u ON h.changed_by = u.id
       WHERE h.donation_id = $1
       ORDER BY h.changed_at ASC`,
      [donationId]
    );

    res.status(200).json({
      success: true,
      data: {
        donation,
        history: historyRes.rows,
        allowed_next_statuses: donationService.VALID_TRANSITIONS[donation.status] || [],
      },
    });
  } catch (err) {
    next(err);
  }
};

const updateDonationStatus = async (req, res, next) => {
  try {
    const donationId = parseInt(req.params.id, 10);
    if (Number.isNaN(donationId)) {
      return next(new AppError('Invalid donation ID.', 400));
    }

    const updated = await donationService.updateDonationStatus({
      donationId,
      newStatus: req.body.status,
      remarks: req.body.coordinator_remarks,
      actorId: req.user.id,
    });

    res.status(200).json({
      success: true,
      message: `Donation status updated to "${req.body.status}".`,
      data: { donation: updated },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createDonation,
  getMyDonations,
  getDonations,
  getDonationById,
  updateDonationStatus,
};
