const db = require('../config/db');
const AppError = require('../utils/AppError');

const applyForOpportunity = async ({ volunteerId, opportunityId, motivation }) => {
  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    const oppRes = await client.query(
      'SELECT id, title, capacity, status FROM opportunities WHERE id = $1 FOR UPDATE',
      [opportunityId]
    );

    if (oppRes.rows.length === 0) {
      throw new AppError('Volunteering opportunity not found.', 404);
    }

    const opportunity = oppRes.rows[0];
    if (opportunity.status !== 'Open') {
      throw new AppError(
        `This opportunity is currently "${opportunity.status}" and is not accepting new applications.`,
        400
      );
    }

    const existingRes = await client.query(
      'SELECT id, status FROM applications WHERE volunteer_id = $1 AND opportunity_id = $2',
      [volunteerId, opportunityId]
    );

    if (existingRes.rows.length > 0) {
      throw new AppError('You have already applied for this volunteering opportunity.', 409);
    }

    const approvedRes = await client.query(
      "SELECT COUNT(*)::int AS count FROM applications WHERE opportunity_id = $1 AND status = 'Approved'",
      [opportunityId]
    );

    if (approvedRes.rows[0].count >= opportunity.capacity) {
      await client.query("UPDATE opportunities SET status = 'Full' WHERE id = $1", [opportunityId]);
      throw new AppError('This opportunity has reached its maximum volunteer capacity.', 400);
    }

    const insertRes = await client.query(
      `INSERT INTO applications (volunteer_id, opportunity_id, motivation, status)
       VALUES ($1, $2, $3, 'Pending')
       RETURNING *`,
      [volunteerId, opportunityId, motivation]
    );

    await client.query('COMMIT');
    return insertRes.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const updateApplicationStatus = async ({ applicationId, status, remarks, actor }) => {
  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    const appRes = await client.query(
      `SELECT a.*, o.coordinator_id, o.capacity, o.status AS opportunity_status
       FROM applications a
       JOIN opportunities o ON a.opportunity_id = o.id
       WHERE a.id = $1
       FOR UPDATE OF a, o`,
      [applicationId]
    );

    if (appRes.rows.length === 0) {
      throw new AppError('Application not found.', 404);
    }

    const application = appRes.rows[0];

    if (actor.role === 'coordinator' && application.coordinator_id !== actor.id) {
      throw new AppError('You can only review applications for your own opportunities.', 403);
    }

    if (application.status !== 'Pending') {
      throw new AppError(
        `Cannot change status of an application that is already "${application.status}".`,
        400
      );
    }

    if (status === 'Approved') {
      if (application.opportunity_status === 'Cancelled' || application.opportunity_status === 'Completed') {
        throw new AppError(
          `Cannot approve applications for a ${application.opportunity_status.toLowerCase()} opportunity.`,
          400
        );
      }

      const approvedRes = await client.query(
        "SELECT COUNT(*)::int AS count FROM applications WHERE opportunity_id = $1 AND status = 'Approved'",
        [application.opportunity_id]
      );

      const currentApproved = approvedRes.rows[0].count;
      if (currentApproved >= application.capacity) {
        await client.query("UPDATE opportunities SET status = 'Full' WHERE id = $1", [
          application.opportunity_id,
        ]);
        throw new AppError('Opportunity capacity is full. Cannot approve additional volunteers.', 409);
      }

      if (currentApproved + 1 >= application.capacity && application.opportunity_status === 'Open') {
        await client.query("UPDATE opportunities SET status = 'Full' WHERE id = $1", [
          application.opportunity_id,
        ]);
      }
    }

    const updatedRes = await client.query(
      `UPDATE applications
       SET status = $1, coordinator_remarks = $2
       WHERE id = $3
       RETURNING *`,
      [status, remarks || '', applicationId]
    );

    await client.query('COMMIT');
    return updatedRes.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const cancelApplication = async ({ applicationId, volunteerId }) => {
  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    const appRes = await client.query(
      'SELECT * FROM applications WHERE id = $1 FOR UPDATE',
      [applicationId]
    );

    if (appRes.rows.length === 0) {
      throw new AppError('Application not found.', 404);
    }

    const application = appRes.rows[0];
    if (application.volunteer_id !== volunteerId) {
      throw new AppError('You can only cancel your own applications.', 403);
    }

    if (application.status !== 'Pending') {
      throw new AppError('Only pending applications can be cancelled.', 400);
    }

    const updatedRes = await client.query(
      "UPDATE applications SET status = 'Cancelled' WHERE id = $1 RETURNING *",
      [applicationId]
    );

    await client.query('COMMIT');
    return updatedRes.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

module.exports = {
  applyForOpportunity,
  updateApplicationStatus,
  cancelApplication,
};
