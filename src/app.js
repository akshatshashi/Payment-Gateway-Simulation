const express = require('express');
const env = require('./config/env');
const paymentRoutes = require('./routes/payment.routes');

const app = express();

// Built-in middleware to parse JSON
app.use(express.json());

// Health check
app.get('/health', (req, res) => res.send('OK'));

// Payment routes
app.use('/api/payment', paymentRoutes);

module.exports = app;
