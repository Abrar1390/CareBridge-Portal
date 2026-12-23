const db = require('../config/db');
const AppError = require('../utils/AppError');
const { parsePagination, formatPaginatedResponse } = require('../utils/pagination');
const applicationService = require('../services/applicationService');

const createApplication = async (req, res, next) => {
  try {
    const application = await applicationService.applyForOpportunity({
      volunteerId: req.user.id,
      opportunityId: req.body.opportunity_id,
      motivation: req.body.motivation,
    });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully.',
      data: { application },
    });
  } catch (err) {
    next(err);
  }
};

const getMyApplications = async (req, res, next) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const { status } = req.query;

    const conditions = ['a.volunteer_id = $1'];
    const params = [req.user.id];

    if (status && ['Pending', 'Approved', 'Rejected', 'Cancelled'].includes(status)) {
      params.push(status);
      conditions.push(`a.status = $${params.length}`);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    const countRes = await db.query(
      `SELECT COUNT(*)::int AS total FROM applications a ${whereClause}`,
      params
    );
    const total = countRes.rows[0].total;

    params.push(limit, offset);
    const listRes = await db.query(
      `SELECT
        a.*,
        o.title AS opportunity_title,
        o.location AS opportunity_location,
        o.event_date,
        o.start_time,
        o.end_time,
        o.status AS opportunity_status,
        u.full_name AS coordinator_name
       FROM applications a
       JOIN opportunities o ON a.opportunity_id = o.id
       JOIN users u ON o.coordinator_id = u.id
       ${whereClause}
       ORDER BY a.applied_at DESC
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

const getApplications = async (req, res, next) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const { status, search, opportunity_id } = req.query;

    const conditions = [];
    const params = [];

    if (req.user.role === 'coordinator') {
      params.push(req.user.id);
      conditions.push(`o.coordinator_id = $${params.length}`);
    }

    if (status && ['Pending', 'Approved', 'Rejected', 'Cancelled'].includes(status)) {
      params.push(status);
      conditions.push(`a.status = $${params.length}`);
    }

    if (opportunity_id && !Number.isNaN(parseInt(opportunity_id, 10))) {
      params.push(parseInt(opportunity_id, 10));
      conditions.push(`a.opportunity_id = $${params.length}`);
    }

    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      conditions.push(`(v.full_name ILIKE $${params.length} OR v.email ILIKE $${params.length})`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countRes = await db.query(
      `SELECT COUNT(*)::int AS total
       FROM applications a
       JOIN opportunities o ON a.opportunity_id = o.id
       JOIN users v ON a.volunteer_id = v.id
       ${whereClause}`,
      params
    );
    const total = countRes.rows[0].total;

    params.push(limit, offset);
    const listRes = await db.query(
      `SELECT
        a.*,
        v.full_name AS volunteer_name,
        v.email AS volunteer_email,
        v.phone AS volunteer_phone,
        v.skills AS volunteer_skills,
        o.title AS opportunity_title,
        o.event_date,
        o.location AS opportunity_location,
        o.capacity AS opportunity_capacity,
        o.status AS opportunity_status,
        c.full_name AS coordinator_name
       FROM applications a
       JOIN opportunities o ON a.opportunity_id = o.id
       JOIN users v ON a.volunteer_id = v.id
       JOIN users c ON o.coordinator_id = c.id
       ${whereClause}
       ORDER BY a.applied_at DESC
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

const updateApplicationStatus = async (req, res, next) => {
  try {
    const applicationId = parseInt(req.params.id, 10);
    if (Number.isNaN(applicationId)) {
      return next(new AppError('Invalid application ID.', 400));
    }

    const updated = await applicationService.updateApplicationStatus({
      applicationId,
      status: req.body.status,
      remarks: req.body.coordinator_remarks,
      actor: req.user,
    });

    res.status(200).json({
      success: true,
      message: `Application ${req.body.status.toLowerCase()} successfully.`,
      data: { application: updated },
    });
  } catch (err) {
    next(err);
  }
};

const cancelApplication = async (req, res, next) => {
  try {
    const applicationId = parseInt(req.params.id, 10);
    if (Number.isNaN(applicationId)) {
      return next(new AppError('Invalid application ID.', 400));
    }

    const updated = await applicationService.cancelApplication({
      applicationId,
      volunteerId: req.user.id,
    });

    res.status(200).json({
      success: true,
      message: 'Application cancelled successfully.',
      data: { application: updated },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createApplication,
  getMyApplications,
  getApplications,
  updateApplicationStatus,
  cancelApplication,
};
