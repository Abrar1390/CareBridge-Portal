const db = require('../config/db');

const getAdminDashboard = async (req, res, next) => {
  try {
    const [usersStats, oppStats, appStats, donStats, categoryBreakdown, opportunityStatusBreakdown] =
      await Promise.all([
        db.query(`
          SELECT
            COUNT(*)::int AS total_users,
            COUNT(*) FILTER (WHERE role = 'volunteer')::int AS total_volunteers,
            COUNT(*) FILTER (WHERE role = 'coordinator')::int AS total_coordinators,
            COUNT(*) FILTER (WHERE is_active = TRUE)::int AS active_users
          FROM users
        `),
        db.query(`
          SELECT
            COUNT(*)::int AS total_opportunities,
            COUNT(*) FILTER (WHERE status = 'Open')::int AS open_opportunities
          FROM opportunities
        `),
        db.query(`
          SELECT
            COUNT(*)::int AS total_applications,
            COUNT(*) FILTER (WHERE status = 'Approved')::int AS approved_volunteers,
            COUNT(*) FILTER (WHERE status = 'Pending')::int AS pending_applications
          FROM applications
        `),
        db.query(`
          SELECT
            COUNT(*)::int AS total_donations,
            COUNT(*) FILTER (WHERE status = 'Collected')::int AS collected_donations,
            COUNT(*) FILTER (WHERE status = 'Distributed')::int AS distributed_donations,
            COUNT(*) FILTER (WHERE status IN ('Pledged', 'Confirmed', 'Collection Scheduled'))::int AS pending_collections
          FROM donations
        `),
        db.query(`
          SELECT category, COUNT(*)::int AS count
          FROM donations
          GROUP BY category
          ORDER BY count DESC
        `),
        db.query(`
          SELECT status, COUNT(*)::int AS count
          FROM opportunities
          GROUP BY status
          ORDER BY count DESC
        `),
      ]);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          ...usersStats.rows[0],
          ...oppStats.rows[0],
          ...appStats.rows[0],
          ...donStats.rows[0],
        },
        charts: {
          donationsByCategory: categoryBreakdown.rows,
          opportunitiesByStatus: opportunityStatusBreakdown.rows,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

const getCoordinatorDashboard = async (req, res, next) => {
  try {
    const coordinatorId = req.user.id;

    const [oppStats, appStats, donStats, appStatusBreakdown, donStatusBreakdown] = await Promise.all([
      db.query(
        `SELECT
          COUNT(*)::int AS total_opportunities,
          COUNT(*) FILTER (WHERE status = 'Open')::int AS open_opportunities
         FROM opportunities
         WHERE coordinator_id = $1`,
        [coordinatorId]
      ),
      db.query(
        `SELECT
          COUNT(*)::int AS total_applications,
          COUNT(*) FILTER (WHERE a.status = 'Pending')::int AS pending_applications,
          COUNT(*) FILTER (WHERE a.status = 'Approved')::int AS approved_volunteers,
          COUNT(*) FILTER (WHERE a.status = 'Rejected')::int AS rejected_applications
         FROM applications a
         JOIN opportunities o ON a.opportunity_id = o.id
         WHERE o.coordinator_id = $1`,
        [coordinatorId]
      ),
      db.query(`
        SELECT
          COUNT(*)::int AS total_donations,
          COUNT(*) FILTER (WHERE status IN ('Pledged', 'Confirmed', 'Collection Scheduled'))::int AS pending_collections,
          COUNT(*) FILTER (WHERE status = 'Collected')::int AS collected_donations,
          COUNT(*) FILTER (WHERE status = 'Distributed')::int AS distributed_donations
        FROM donations
      `),
      db.query(
        `SELECT a.status, COUNT(*)::int AS count
         FROM applications a
         JOIN opportunities o ON a.opportunity_id = o.id
         WHERE o.coordinator_id = $1
         GROUP BY a.status`,
        [coordinatorId]
      ),
      db.query(`
        SELECT status, COUNT(*)::int AS count
        FROM donations
        GROUP BY status
        ORDER BY count DESC
      `),
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          ...oppStats.rows[0],
          ...appStats.rows[0],
          ...donStats.rows[0],
        },
        charts: {
          applicationsByStatus: appStatusBreakdown.rows,
          donationsByStatus: donStatusBreakdown.rows,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

const getVolunteerDashboard = async (req, res, next) => {
  try {
    const volunteerId = req.user.id;

    const [appStats, donStats, recentApplications, recentDonations] = await Promise.all([
      db.query(
        `SELECT
          COUNT(*)::int AS total_applications,
          COUNT(*) FILTER (WHERE status = 'Pending')::int AS pending_applications,
          COUNT(*) FILTER (WHERE status = 'Approved')::int AS approved_applications,
          COUNT(*) FILTER (WHERE status = 'Rejected')::int AS rejected_applications
         FROM applications
         WHERE volunteer_id = $1`,
        [volunteerId]
      ),
      db.query(
        `SELECT
          COUNT(*)::int AS total_donations,
          COUNT(*) FILTER (WHERE status = 'Collected')::int AS collected_donations,
          COUNT(*) FILTER (WHERE status = 'Distributed')::int AS distributed_donations
         FROM donations
         WHERE donor_id = $1`,
        [volunteerId]
      ),
      db.query(
        `SELECT a.id, a.status, a.applied_at, o.title AS opportunity_title, o.event_date, o.location
         FROM applications a
         JOIN opportunities o ON a.opportunity_id = o.id
         WHERE a.volunteer_id = $1
         ORDER BY a.applied_at DESC
         LIMIT 5`,
        [volunteerId]
      ),
      db.query(
        `SELECT id, item_name, category, quantity, unit, status, created_at
         FROM donations
         WHERE donor_id = $1
         ORDER BY created_at DESC
         LIMIT 5`,
        [volunteerId]
      ),
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          ...appStats.rows[0],
          ...donStats.rows[0],
        },
        recentApplications: recentApplications.rows,
        recentDonations: recentDonations.rows,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAdminDashboard,
  getCoordinatorDashboard,
  getVolunteerDashboard,
};
