const PaymentModel = require('../models/payment.model');
const PaymentStatusJob = require('../jobs/paymentStatus.job');
const { v4: uuidv4 } = require('crypto');

class PaymentService {
  
  /**
   * Create a new payment and schedule status update
   */
  static async createPayment(dealerId, amount, method) {
    // Validate input
    if (!dealerId || !amount || !method) {
      throw new Error('dealerId, amount, and method are required');
    }
    
    if (amount <= 0) {
      throw new Error('Amount must be greater than 0');
    }
    
    const validMethods = ['UPI', 'Card', 'NetBanking'];
    if (!validMethods.includes(method)) {
      throw new Error('Invalid payment method. Must be one of: UPI, Card, NetBanking');
    }
    
    // Generate unique transaction ID
    const transactionId = `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    try {
      // Create payment record with PENDING status
      const payment = await PaymentModel.createPayment(dealerId, amount, method, transactionId);
      
      // Schedule status update to SUCCESS after 5 seconds
      PaymentStatusJob.scheduleStatusUpdate(transactionId);
      
      return {
        transactionId: payment.transaction_id,
        dealerId: payment.dealer_id,
        amount: payment.amount,
        method: payment.method,
        status: payment.status,
        createdAt: payment.created_at
      };
      
    } catch (error) {
      throw new Error(`Payment creation failed: ${error.message}`);
    }
  }
  
  /**
   * Get payment status by transaction ID
   */
  static async getPaymentStatus(transactionId) {
    if (!transactionId) {
      throw new Error('Transaction ID is required');
    }
    
    const payment = await PaymentModel.getPaymentByTransactionId(transactionId);
    
    if (!payment) {
      throw new Error('Payment not found');
    }
    
    return {
      transactionId: payment.transaction_id,
      dealerId: payment.dealer_id,
      amount: payment.amount,
      method: payment.method,
      status: payment.status,
      createdAt: payment.created_at,
      updatedAt: payment.updated_at
    };
  }
  
  /**
   * Get dealer payment history
   */
  static async getDealerPayments(dealerId, page = 1, limit = 10) {
    if (!dealerId) {
      throw new Error('Dealer ID is required');
    }
    
    const offset = (page - 1) * limit;
    const payments = await PaymentModel.getPaymentsByDealerId(dealerId, limit, offset);
    
    return payments.map(payment => ({
      transactionId: payment.transaction_id,
      amount: payment.amount,
      method: payment.method,
      status: payment.status,
      createdAt: payment.created_at,
      updatedAt: payment.updated_at
    }));
  }
}

module.exports = PaymentService;
