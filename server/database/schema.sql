-- Community Volunteer and Donation Coordination Portal
-- PostgreSQL Database Schema
-- Database: community_volunteer_portal

-- Drop existing tables in reverse dependency order for clean re-initialization
DROP TABLE IF EXISTS donation_status_history CASCADE;
DROP TABLE IF EXISTS donations CASCADE;
DROP TABLE IF EXISTS applications CASCADE;
DROP TABLE IF EXISTS opportunities CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Trigger function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. Users Table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  phone VARCHAR(30) NOT NULL,
  address TEXT NOT NULL,
  skills TEXT NOT NULL DEFAULT '',
  role VARCHAR(20) NOT NULL DEFAULT 'volunteer'
    CHECK (role IN ('volunteer', 'coordinator', 'admin')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_is_active ON users(is_active);

-- 2. Opportunities Table
CREATE TABLE opportunities (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  location VARCHAR(200) NOT NULL,
  event_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity > 0),
  required_skills TEXT NOT NULL DEFAULT '',
  status VARCHAR(20) NOT NULL DEFAULT 'Open'
    CHECK (status IN ('Open', 'Full', 'In Progress', 'Completed', 'Cancelled')),
  coordinator_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_opportunity_time_range CHECK (end_time > start_time)
);

CREATE TRIGGER trg_opportunities_updated_at
  BEFORE UPDATE ON opportunities
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX idx_opportunities_coordinator_id ON opportunities(coordinator_id);
CREATE INDEX idx_opportunities_status ON opportunities(status);
CREATE INDEX idx_opportunities_event_date ON opportunities(event_date);
CREATE INDEX idx_opportunities_location ON opportunities(location);

-- 3. Applications Table
CREATE TABLE applications (
  id SERIAL PRIMARY KEY,
  volunteer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opportunity_id INTEGER NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  motivation TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'Pending'
    CHECK (status IN ('Pending', 'Approved', 'Rejected', 'Cancelled')),
  coordinator_remarks TEXT NOT NULL DEFAULT '',
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_volunteer_opportunity UNIQUE (volunteer_id, opportunity_id)
);

CREATE TRIGGER trg_applications_updated_at
  BEFORE UPDATE ON applications
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX idx_applications_volunteer_id ON applications(volunteer_id);
CREATE INDEX idx_applications_opportunity_id ON applications(opportunity_id);
CREATE INDEX idx_applications_status ON applications(status);

-- 4. Donations Table
CREATE TABLE donations (
  id SERIAL PRIMARY KEY,
  donor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_name VARCHAR(200) NOT NULL,
  category VARCHAR(50) NOT NULL
    CHECK (category IN (
      'Food',
      'Clothing',
      'Books',
      'Stationery',
      'Hygiene Products',
      'Medical Supplies',
      'Other'
    )),
  description TEXT NOT NULL DEFAULT '',
  quantity NUMERIC(10, 2) NOT NULL CHECK (quantity > 0),
  unit VARCHAR(40) NOT NULL,
  collection_location VARCHAR(255) NOT NULL,
  preferred_collection_date DATE NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Pledged'
    CHECK (status IN (
      'Pledged',
      'Confirmed',
      'Collection Scheduled',
      'Collected',
      'Distributed',
      'Cancelled'
    )),
  coordinator_remarks TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_donations_updated_at
  BEFORE UPDATE ON donations
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX idx_donations_donor_id ON donations(donor_id);
CREATE INDEX idx_donations_category ON donations(category);
CREATE INDEX idx_donations_status ON donations(status);
CREATE INDEX idx_donations_preferred_date ON donations(preferred_collection_date);

-- 5. Donation Status History Table
CREATE TABLE donation_status_history (
  id SERIAL PRIMARY KEY,
  donation_id INTEGER NOT NULL REFERENCES donations(id) ON DELETE CASCADE,
  previous_status VARCHAR(30),
  new_status VARCHAR(30) NOT NULL
    CHECK (new_status IN (
      'Pledged',
      'Confirmed',
      'Collection Scheduled',
      'Collected',
      'Distributed',
      'Cancelled'
    )),
  changed_by INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  remarks TEXT NOT NULL DEFAULT '',
  changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_donation_history_donation_id ON donation_status_history(donation_id);
CREATE INDEX idx_donation_history_changed_at ON donation_status_history(changed_at);
