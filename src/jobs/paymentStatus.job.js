const PaymentModel = require('../models/payment.model');
const config = require('../config/env');

class PaymentStatusJob {
  
  /**
   * Schedule payment status update after delay
   */
  static scheduleStatusUpdate(transactionId) {
    console.log(`⏰ Scheduling status update for transaction: ${transactionId}`);
    
    setTimeout(async () => {
      try {
        // Simulate payment gateway callback
        const updatedPayment = await PaymentModel.updatePaymentStatus(transactionId, 'SUCCESS');
        
        if (updatedPayment) {
          console.log(`✅ Payment ${transactionId} updated to SUCCESS`);
        } else {
          console.log(`❌ Failed to update payment ${transactionId}`);
        }
      } catch (error) {
        console.error(`❌ Error updating payment status for ${transactionId}:`, error.message);
        
        // In case of error, mark as FAILED
        try {
          await PaymentModel.updatePaymentStatus(transactionId, 'FAILED');
        } catch (failError) {
          console.error(`❌ Critical error marking payment as FAILED:`, failError.message);
        }
      }
    }, config.payment.callbackDelayMs);
  }
}

module.exports = PaymentStatusJob;
