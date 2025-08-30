const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

module.exports = {
  // Database Configuration
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'payment_sim',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  },
  
  // JWT Configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'fallback-secret-key',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  },
  
  // Server Configuration
  server: {
    port: process.env.PORT || 3000,
  },
  
  // Payment Configuration
  payment: {
    callbackDelayMs: 5000, // 5 seconds simulation delay
  }
};
