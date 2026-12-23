-- Focused demo dataset. For bcrypt-generated passwords, prefer: npm run db:seed
TRUNCATE TABLE donation_status_history, donations, applications, opportunities, users RESTART IDENTITY CASCADE;

-- Accounts are created by seed.js so passwords are hashed at seed time.
