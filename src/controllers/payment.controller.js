const PaymentService = require('../services/payment.service');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Initiate a new payment
 */
const initiatePayment = async (req, res) => {
  try {
    const { dealerId, amount, method } = req.body;
    
    const payment = await PaymentService.createPayment(dealerId, amount, method);
    
    return successResponse(res, payment, 'Payment initiated successfully', 201);
    
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

/**
 * Get payment status
 */
const getPaymentStatus = async (req, res) => {
  try {
    const { transactionId } = req.params;
    
    const payment = await PaymentService.getPaymentStatus(transactionId);
    
    return successResponse(res, payment, 'Payment status retrieved');
    
  } catch (error) {
    const statusCode = error.message === 'Payment not found' ? 404 : 400;
    return errorResponse(res, error.message, statusCode);
  }
};

/**
 * Get dealer payment history
 */
const getDealerPayments = async (req, res) => {
  try {
    const { dealerId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    
    const payments = await PaymentService.getDealerPayments(dealerId, parseInt(page), parseInt(limit));
    
    return successResponse(res, payments, 'Dealer payments retrieved');
    
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

module.exports = {
  initiatePayment,
  getPaymentStatus,
  getDealerPayments
};
