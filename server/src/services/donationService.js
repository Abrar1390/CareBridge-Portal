const db = require('../config/db');
const AppError = require('../utils/AppError');

const VALID_TRANSITIONS = {
  Pledged: ['Confirmed', 'Cancelled'],
  Confirmed: ['Collection Scheduled', 'Cancelled'],
  'Collection Scheduled': ['Collected', 'Cancelled'],
  Collected: ['Distributed'],
  Distributed: [],
  Cancelled: [],
};

const createDonationPledge = async ({ donorId, data }) => {
  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    const donationRes = await client.query(
      `INSERT INTO donations (
        donor_id, item_name, category, description, quantity, unit,
        collection_location, preferred_collection_date, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Pledged')
      RETURNING *`,
      [
        donorId,
        data.item_name,
        data.category,
        data.description || '',
        data.quantity,
        data.unit,
        data.collection_location,
        data.preferred_collection_date,
      ]
    );

    const donation = donationRes.rows[0];

    await client.query(
      `INSERT INTO donation_status_history (donation_id, previous_status, new_status, changed_by, remarks)
       VALUES ($1, NULL, 'Pledged', $2, 'Donation pledge submitted by donor.')`,
      [donation.id, donorId]
    );

    await client.query('COMMIT');
    return donation;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const updateDonationStatus = async ({ donationId, newStatus, remarks, actorId }) => {
  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    const existingRes = await client.query(
      'SELECT * FROM donations WHERE id = $1 FOR UPDATE',
      [donationId]
    );

    if (existingRes.rows.length === 0) {
      throw new AppError('Donation pledge not found.', 404);
    }

    const donation = existingRes.rows[0];
    const allowedNext = VALID_TRANSITIONS[donation.status] || [];

    if (!allowedNext.includes(newStatus)) {
      throw new AppError(
        `Invalid status transition from "${donation.status}" to "${newStatus}". Allowed next statuses: ${
          allowedNext.length ? allowedNext.join(', ') : 'None (terminal state)'
        }.`,
        400
      );
    }

    const updatedRes = await client.query(
      `UPDATE donations
       SET status = $1, coordinator_remarks = $2
       WHERE id = $3
       RETURNING *`,
      [newStatus, remarks !== undefined ? remarks : donation.coordinator_remarks, donationId]
    );

    await client.query(
      `INSERT INTO donation_status_history (donation_id, previous_status, new_status, changed_by, remarks)
       VALUES ($1, $2, $3, $4, $5)`,
      [donationId, donation.status, newStatus, actorId, remarks || '']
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
  VALID_TRANSITIONS,
  createDonationPledge,
  updateDonationStatus,
};
