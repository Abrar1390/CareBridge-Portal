const db = require('../config/db');
const AppError = require('../utils/AppError');
const { parsePagination, formatPaginatedResponse } = require('../utils/pagination');

const getOpportunities = async (req, res, next) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const { search, location, skill, status, date, mine } = req.query;

    const conditions = [];
    const params = [];

    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      conditions.push(`(o.title ILIKE $${params.length} OR o.description ILIKE $${params.length})`);
    }

    if (location && location.trim()) {
      params.push(`%${location.trim()}%`);
      conditions.push(`o.location ILIKE $${params.length}`);
    }

    if (skill && skill.trim()) {
      params.push(`%${skill.trim()}%`);
      conditions.push(`o.required_skills ILIKE $${params.length}`);
    }

    if (status && ['Open', 'Full', 'In Progress', 'Completed', 'Cancelled'].includes(status)) {
      params.push(status);
      conditions.push(`o.status = $${params.length}`);
    }

    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      params.push(date);
      conditions.push(`o.event_date = $${params.length}`);
    }

    if (mine === 'true' && req.user && req.user.role === 'coordinator') {
      params.push(req.user.id);
      conditions.push(`o.coordinator_id = $${params.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countRes = await db.query(
      `SELECT COUNT(*)::int AS total FROM opportunities o ${whereClause}`,
      params
    );
    const total = countRes.rows[0].total;

    params.push(limit, offset);
    const listRes = await db.query(
      `SELECT
        o.*,
        u.full_name AS coordinator_name,
        u.email AS coordinator_email,
        COALESCE(COUNT(a.id) FILTER (WHERE a.status = 'Approved'), 0)::int AS approved_count,
        GREATEST(o.capacity - COALESCE(COUNT(a.id) FILTER (WHERE a.status = 'Approved'), 0), 0)::int AS available_seats
       FROM opportunities o
       JOIN users u ON o.coordinator_id = u.id
       LEFT JOIN applications a ON o.id = a.opportunity_id
       ${whereClause}
       GROUP BY o.id, u.full_name, u.email
       ORDER BY o.event_date ASC, o.created_at DESC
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

const getOpportunityById = async (req, res, next) => {
  try {
    const oppId = parseInt(req.params.id, 10);
    if (Number.isNaN(oppId)) {
      return next(new AppError('Invalid opportunity ID.', 400));
    }

    const result = await db.query(
      `SELECT
        o.*,
        u.full_name AS coordinator_name,
        u.email AS coordinator_email,
        u.phone AS coordinator_phone,
        COALESCE(COUNT(a.id) FILTER (WHERE a.status = 'Approved'), 0)::int AS approved_count,
        GREATEST(o.capacity - COALESCE(COUNT(a.id) FILTER (WHERE a.status = 'Approved'), 0), 0)::int AS available_seats
       FROM opportunities o
       JOIN users u ON o.coordinator_id = u.id
       LEFT JOIN applications a ON o.id = a.opportunity_id
       WHERE o.id = $1
       GROUP BY o.id, u.full_name, u.email, u.phone`,
      [oppId]
    );

    if (result.rows.length === 0) {
      return next(new AppError('Volunteering opportunity not found.', 404));
    }

    res.status(200).json({
      success: true,
      data: { opportunity: result.rows[0] },
    });
  } catch (err) {
    next(err);
  }
};

const createOpportunity = async (req, res, next) => {
  try {
    const {
      title,
      description,
      location,
      event_date,
      start_time,
      end_time,
      capacity,
      required_skills,
      status,
    } = req.body;

    const result = await db.query(
      `INSERT INTO opportunities (
        title, description, location, event_date, start_time, end_time,
        capacity, required_skills, status, coordinator_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *`,
      [
        title,
        description,
        location,
        event_date,
        start_time,
        end_time,
        capacity,
        required_skills || '',
        status || 'Open',
        req.user.id,
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Volunteering opportunity created successfully.',
      data: { opportunity: result.rows[0] },
    });
  } catch (err) {
    next(err);
  }
};

const updateOpportunity = async (req, res, next) => {
  try {
    const oppId = parseInt(req.params.id, 10);
    if (Number.isNaN(oppId)) {
      return next(new AppError('Invalid opportunity ID.', 400));
    }

    const existingRes = await db.query('SELECT * FROM opportunities WHERE id = $1', [oppId]);
    if (existingRes.rows.length === 0) {
      return next(new AppError('Volunteering opportunity not found.', 404));
    }

    const existing = existingRes.rows[0];
    if (req.user.role === 'coordinator' && existing.coordinator_id !== req.user.id) {
      return next(new AppError('You can only edit your own volunteering opportunities.', 403));
    }

    const approvedRes = await db.query(
      "SELECT COUNT(*)::int AS count FROM applications WHERE opportunity_id = $1 AND status = 'Approved'",
      [oppId]
    );
    const approvedCount = approvedRes.rows[0].count;

    const nextCapacity = req.body.capacity ?? existing.capacity;
    if (nextCapacity < approvedCount) {
      return next(
        new AppError(
          `Capacity cannot be less than the ${approvedCount} already approved volunteers.`,
          400
        )
      );
    }

    const nextStartTime = req.body.start_time ?? existing.start_time;
    const nextEndTime = req.body.end_time ?? existing.end_time;
    if (nextEndTime <= nextStartTime) {
      return next(new AppError('End time must be after start time.', 400));
    }

    let nextStatus = req.body.status ?? existing.status;
    if (nextCapacity === approvedCount && nextStatus === 'Open') {
      nextStatus = 'Full';
    } else if (nextCapacity > approvedCount && existing.status === 'Full' && !req.body.status) {
      nextStatus = 'Open';
    }

    const result = await db.query(
      `UPDATE opportunities
       SET title = $1, description = $2, location = $3, event_date = $4,
           start_time = $5, end_time = $6, capacity = $7, required_skills = $8, status = $9
       WHERE id = $10
       RETURNING *`,
      [
        req.body.title ?? existing.title,
        req.body.description ?? existing.description,
        req.body.location ?? existing.location,
        req.body.event_date ?? existing.event_date,
        nextStartTime,
        nextEndTime,
        nextCapacity,
        req.body.required_skills ?? existing.required_skills,
        nextStatus,
        oppId,
      ]
    );

    res.status(200).json({
      success: true,
      message: 'Volunteering opportunity updated successfully.',
      data: { opportunity: result.rows[0] },
    });
  } catch (err) {
    next(err);
  }
};

const deleteOpportunity = async (req, res, next) => {
  try {
    const oppId = parseInt(req.params.id, 10);
    if (Number.isNaN(oppId)) {
      return next(new AppError('Invalid opportunity ID.', 400));
    }

    const existingRes = await db.query('SELECT * FROM opportunities WHERE id = $1', [oppId]);
    if (existingRes.rows.length === 0) {
      return next(new AppError('Volunteering opportunity not found.', 404));
    }

    const existing = existingRes.rows[0];
    if (req.user.role === 'coordinator' && existing.coordinator_id !== req.user.id) {
      return next(new AppError('You can only delete your own volunteering opportunities.', 403));
    }

    await db.query('DELETE FROM opportunities WHERE id = $1', [oppId]);

    res.status(200).json({
      success: true,
      message: 'Volunteering opportunity deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getOpportunities,
  getOpportunityById,
  createOpportunity,
  updateOpportunity,
  deleteOpportunity,
};
