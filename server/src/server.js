const dotenv = require('dotenv');
dotenv.config();

const app = require('./app');
const { pool } = require('./config/db');

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
  try {
    await pool.query('SELECT 1');
    console.log('Connected to PostgreSQL database successfully.');

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
};

startServer();
