const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// Payment initiation (with optional JWT protection)
router.post('/initiate', paymentController.initiatePayment);

// Get payment status
router.get('/status/:transactionId', paymentController.getPaymentStatus);

// Get dealer payment history (protected with JWT)
router.get('/dealer/:dealerId/history', authMiddleware.verifyToken, paymentController.getDealerPayments);

// Generate demo JWT token for testing (remove in production)
router.post('/auth/demo-token', (req, res) => {
  const { dealerId } = req.body;
  if (!dealerId) {
    return res.status(400).json({ error: 'dealerId required' });
  }
  
  const token = authMiddleware.generateToken({ dealerId, role: 'dealer' });
  res.json({ token, expiresIn: '24h' });
});

module.exports = router;
