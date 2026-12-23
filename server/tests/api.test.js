process.env.NODE_ENV = 'test';

const { describe, it, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../src/app');
const { pool } = require('../src/config/db');

describe('Community Volunteer & Donation Portal API Integration Tests', () => {
  let adminToken = '';
  let coordToken = '';
  let volunteerToken = '';
  let createdOpportunityId = null;
  let createdApplicationId = null;
  let createdDonationId = null;
  const registeredEmail = `volunteer_${Date.now()}@example.com`;

  after(async () => {
    await pool.end();
  });

  it('GET /api/health returns 200 OK', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  it('POST /api/auth/login rejects invalid password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'laraib@portal.org', password: 'WrongPassword!' });

    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('POST /api/auth/register creates a volunteer account only', async () => {
    const res = await request(app).post('/api/auth/register').send({
      full_name: 'New Portal Volunteer', email: registeredEmail, password: 'SecurePass123!',
      phone: '+92-300-5551212', address: 'Islamabad', skills: 'Teaching', role: 'admin',
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.data.user.role, 'volunteer');
    assert.equal(res.body.data.user.password_hash, undefined);
  });

  it('POST /api/auth/login logs in the focused seed accounts', async () => {
    const adminRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@portal.org', password: 'Admin@123' });
    assert.equal(adminRes.status, 200);
    adminToken = adminRes.body.data.token;

    const coordRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'jawad@portal.org', password: 'Coord@123' });
    assert.equal(coordRes.status, 200);
    coordToken = coordRes.body.data.token;

    const volunteerRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'laraib@portal.org', password: 'Volunteer@123' });
    assert.equal(volunteerRes.status, 200);
    volunteerToken = volunteerRes.body.data.token;
  });

  it('Authenticated users can read and update only their own profile', async () => {
    const profileRes = await request(app).get('/api/users/me').set('Authorization', `Bearer ${volunteerToken}`);
    assert.equal(profileRes.status, 200);
    const updateRes = await request(app).put('/api/users/me').set('Authorization', `Bearer ${volunteerToken}`).send({
      full_name: 'Laraib Sabir', phone: '+92-301-3330001', address: 'Rawalpindi', skills: 'First aid, teaching',
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.user.skills, 'First aid, teaching');
  });

  it('Enforces RBAC: volunteer cannot access admin or coordinator summaries', async () => {
    const res1 = await request(app)
      .get('/api/dashboard/admin')
      .set('Authorization', `Bearer ${volunteerToken}`);
    assert.equal(res1.status, 403);

    const res2 = await request(app)
      .get('/api/applications')
      .set('Authorization', `Bearer ${volunteerToken}`);
    assert.equal(res2.status, 403);
  });

  it('Coordinator can create an opportunity with capacity = 1', async () => {
    const res = await request(app)
      .post('/api/opportunities')
      .set('Authorization', `Bearer ${coordToken}`)
      .send({
        title: 'Test Single-Seat Relief Shift',
        description: 'Automated test opportunity to verify capacity enforcement.',
        location: 'Islamabad Test Hub',
        event_date: '2027-03-10',
        start_time: '09:00',
        end_time: '12:00',
        capacity: 1,
        required_skills: 'Logistics',
      });

    assert.equal(res.status, 201);
    createdOpportunityId = res.body.data.opportunity.id;
  });

  it('Volunteer can apply and duplicate application is prevented', async () => {
    const applyRes = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${volunteerToken}`)
      .send({
        opportunity_id: createdOpportunityId,
        motivation: 'I would like to assist with logistics during this shift.',
      });

    assert.equal(applyRes.status, 201);
    createdApplicationId = applyRes.body.data.application.id;

    const dupRes = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${volunteerToken}`)
      .send({
        opportunity_id: createdOpportunityId,
        motivation: 'Duplicate application attempt.',
      });

    assert.equal(dupRes.status, 409);
  });

  it('Coordinator approves application and opportunity automatically becomes Full', async () => {
    const approveRes = await request(app)
      .patch(`/api/applications/${createdApplicationId}/status`)
      .set('Authorization', `Bearer ${coordToken}`)
      .send({
        status: 'Approved',
        coordinator_remarks: 'Approved for test shift.',
      });

    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.body.data.application.status, 'Approved');

    const oppRes = await request(app).get(`/api/opportunities/${createdOpportunityId}`);
    assert.equal(oppRes.status, 200);
    assert.equal(oppRes.body.data.opportunity.status, 'Full');
    assert.equal(oppRes.body.data.opportunity.available_seats, 0);
  });

  it('Donation pledge enforces valid status transitions', async () => {
    const createRes = await request(app)
      .post('/api/donations')
      .set('Authorization', `Bearer ${volunteerToken}`)
      .send({
        item_name: 'Test Medical Gauze',
        category: 'Medical Supplies',
        description: 'Sterile gauze boxes',
        quantity: 10,
        unit: 'boxes',
        collection_location: 'F-8 Islamabad',
        preferred_collection_date: '2027-03-15',
      });

    assert.equal(createRes.status, 201);
    createdDonationId = createRes.body.data.donation.id;

    // Invalid jump: Pledged -> Distributed
    const invalidRes = await request(app)
      .patch(`/api/donations/${createdDonationId}/status`)
      .set('Authorization', `Bearer ${coordToken}`)
      .send({ status: 'Distributed', coordinator_remarks: 'Should fail' });
    assert.equal(invalidRes.status, 400);

    // Valid step: Pledged -> Confirmed
    const validRes = await request(app)
      .patch(`/api/donations/${createdDonationId}/status`)
      .set('Authorization', `Bearer ${coordToken}`)
      .send({ status: 'Confirmed', coordinator_remarks: 'Confirmed pledge' });
    assert.equal(validRes.status, 200);
    assert.equal(validRes.body.data.donation.status, 'Confirmed');
  });

  it('Admin dashboard returns live database statistics', async () => {
    const res = await request(app)
      .get('/api/dashboard/admin')
      .set('Authorization', `Bearer ${adminToken}`);

    assert.equal(res.status, 200);
    assert.ok(res.body.data.stats.total_users >= 4);
    assert.ok(res.body.data.stats.total_opportunities >= 3);
  });
});
