const bcrypt = require('bcrypt');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '../.env') });
const { pool } = require('../src/config/db');

const seedDatabase = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('TRUNCATE TABLE donation_status_history, donations, applications, opportunities, users RESTART IDENTITY CASCADE');

    const [adminHash, coordinatorHash, volunteerHash] = await Promise.all([
      bcrypt.hash('Admin@123', 10),
      bcrypt.hash('Coord@123', 10),
      bcrypt.hash('Volunteer@123', 10),
    ]);

    // Only the four project members are retained as realistic demo accounts.
    const users = [
      ['Abrar Hussain', 'admin@portal.org', adminHash, '+92-300-1110001', 'Islamabad', 'Platform oversight', 'admin'],
      ['Jawad Ali', 'jawad@portal.org', coordinatorHash, '+92-300-2220001', 'Islamabad', 'Logistics, event planning', 'coordinator'],
      ['Amama Abbasi', 'amama@portal.org', coordinatorHash, '+92-300-2220002', 'Lahore', 'Community outreach, healthcare', 'coordinator'],
      ['Laraib Sabir', 'laraib@portal.org', volunteerHash, '+92-301-3330001', 'Rawalpindi', 'First aid, teaching', 'volunteer'],
    ];
    for (const user of users) {
      await client.query(
        `INSERT INTO users (full_name, email, password_hash, phone, address, skills, role)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`, user
      );
    }

    const opportunities = [
      ['Winter Food Pack Drive', 'Pack essential food supplies for local families.', 'Community Centre, Islamabad', '2027-01-15', '09:00', '13:00', 12, 'Packing, food distribution', 'Open', 2],
      ['Neighbourhood Literacy Session', 'Support children with reading and basic mathematics.', 'Learning Hub, Rawalpindi', '2027-01-21', '10:00', '13:00', 8, 'Teaching, communication', 'Open', 2],
      ['Community Health Camp', 'Help with registration and guide visitors at a health camp.', 'Welfare Grounds, Lahore', '2027-01-28', '09:00', '14:00', 10, 'First aid, community outreach', 'Open', 3],
    ];
    for (const opportunity of opportunities) {
      await client.query(
        `INSERT INTO opportunities (title, description, location, event_date, start_time, end_time, capacity, required_skills, status, coordinator_id)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`, opportunity
      );
    }

    await client.query(
      `INSERT INTO applications (volunteer_id, opportunity_id, motivation, status, coordinator_remarks)
       VALUES (4, 1, 'I can help prepare and distribute food packs.', 'Approved', 'Please arrive fifteen minutes early.'),
              (4, 3, 'I have first-aid experience and enjoy community work.', 'Pending', '')`
    );

    const donation = await client.query(
      `INSERT INTO donations (donor_id, item_name, category, description, quantity, unit, collection_location, preferred_collection_date, status, coordinator_remarks)
       VALUES (4, 'Family hygiene kits', 'Hygiene Products', 'Soap, toothpaste, towels and sanitizer.', 20, 'kits', 'Rawalpindi', '2027-01-12', 'Collected', 'Received at the Islamabad collection point.')
       RETURNING id`
    );
    const donationId = donation.rows[0].id;
    await client.query(
      `INSERT INTO donation_status_history (donation_id, previous_status, new_status, changed_by, remarks)
       VALUES ($1, NULL, 'Pledged', 4, 'Donation pledge submitted.'),
              ($1, 'Pledged', 'Confirmed', 2, 'Collection confirmed.'),
              ($1, 'Confirmed', 'Collection Scheduled', 2, 'Pickup arranged.'),
              ($1, 'Collection Scheduled', 'Collected', 2, 'Received at collection point.')`,
      [donationId]
    );

    await client.query('COMMIT');
    console.log('Database seeded with four team accounts and focused demonstration data.');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
};

seedDatabase();
