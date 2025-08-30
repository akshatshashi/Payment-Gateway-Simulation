const pool = require('../config/db');

class PaymentModel {
  
  /**
   * Create a new payment record
   */
  static async createPayment(dealerId, amount, method, transactionId) {
    const query = `
      INSERT INTO payments (dealer_id, amount, method, transaction_id, status)
      VALUES ($1, $2, $3, $4, 'PENDING')
      RETURNING *
    `;
    
    try {
      const result = await pool.query(query, [dealerId, amount, method, transactionId]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }

  /**
   * Update payment status
   */
  static async updatePaymentStatus(transactionId, status) {
    const query = `
      UPDATE payments 
      SET status = $1, updated_at = NOW()
      WHERE transaction_id = $2
      RETURNING *
    `;
    
    try {
      const result = await pool.query(query, [status, transactionId]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }

  /**
   * Get payment by transaction ID
   */
  static async getPaymentByTransactionId(transactionId) {
    const query = `
      SELECT * FROM payments 
      WHERE transaction_id = $1
    `;
    
    try {
      const result = await pool.query(query, [transactionId]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }

  /**
   * Get payments by dealer ID
   */
  static async getPaymentsByDealerId(dealerId, limit = 10, offset = 0) {
    const query = `
      SELECT * FROM payments 
      WHERE dealer_id = $1
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3
    `;
    
    try {
      const result = await pool.query(query, [dealerId, limit, offset]);
      return result.rows;
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }
}

module.exports = PaymentModel;
