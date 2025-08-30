Payment Gateway Simulation (Task 2)
Overview
This project simulates a dealer subscription payment flow with:

POST /api/payment/initiate: Accepts dealerId, amount, and method (“UPI”/“Card”/“NetBanking”), inserts a payment record with status = PENDING, and returns transaction details.

Automatic callback: After a 5-second delay, the payment’s status is auto-updated to SUCCESS, emulating a payment provider callback.

JWT authentication: Secures the dealer payment history endpoint.

Folder Structure
text
payment-sim/
├── migrations/
│   └── 001_create_payments_table.sql   # SQL to create payments table and indexes
├── src/
│   ├── app.js                         # Express app configuration
│   ├── server.js                      # Starts HTTP server
│   ├── config/
│   │   ├── env.js                     # Loads .env vars
│   │   └── db.js                      # PostgreSQL pool setup
│   ├── routes/
│   │   └── payment.routes.js          # Defines API routes
│   ├── controllers/
│   │   └── payment.controller.js      # Handles requests/responses
│   ├── services/
│   │   └── payment.service.js         # Business logic + schedules status update
│   ├── models/
│   │   └── payment.model.js           # Database queries (CRUD)
│   ├── middlewares/
│   │   └── auth.middleware.js         # JWT verify/generate functions
│   ├── jobs/
│   │   └── paymentStatus.job.js       # setTimeout job to flip status
│   └── utils/
│       └── response.js                # Standard success/error helpers
├── .env                               # Environment variables (DB, JWT, PORT)
├── .gitignore                         # Ignore node_modules, .env, etc.
└── package.json                       # Dependencies & scripts
Setup & Installation
Clone or copy into Task2/payment-sim.

Install dependencies

bash
cd payment-sim
npm install
Configure environment
Create a .env file:

text
DB_HOST=localhost
DB_PORT=5432
DB_NAME=payment_sim
DB_USER=postgres
DB_PASSWORD=<your_db_password>
JWT_SECRET=<your_jwt_secret>
JWT_EXPIRES_IN=24h
PORT=3000
Database Setup
Create server in pgAdmin4:

Servers → Create → Server

Connection: Host=localhost, Port=5432, Maintenance DB=postgres, User=postgres, Password=<your_db_password>

Create database: Right-click Databases → Create → Database → Name=payment_sim.

Run migration: In Query Tool for payment_sim, paste and execute migrations/001_create_payments_table.sql.

Migration SQL (001_create_payments_table.sql)
sql
CREATE TABLE IF NOT EXISTS payments (
  id SERIAL PRIMARY KEY,
  dealer_id VARCHAR(50) NOT NULL,
  amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  method VARCHAR(20) NOT NULL CHECK (method IN ('UPI','Card','NetBanking')),
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','SUCCESS','FAILED')),
  transaction_id VARCHAR(100) UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_dealer_id ON payments(dealer_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_transaction_id ON payments(transaction_id);
Running the Server
bash
npm run dev    # Development mode (nodemon)
npm start      # Production mode
You should see:

text
🗄️  Connected to PostgreSQL database
🚀 Server listening on port 3000
API Endpoints
Method	Endpoint	Description	Auth Required
POST	/api/payment/initiate	Initiate payment (returns PENDING)	No
GET	/api/payment/status/:transactionId	Fetch status by transaction ID	No
POST	/api/payment/auth/demo-token	Generate demo JWT for testing	No
GET	/api/payment/dealer/:dealerId/history	Paginated dealer payment history	Yes
Example: Initiate Payment
Request:

text
POST http://localhost:3000/api/payment/initiate
Content-Type: application/json

{
  "dealerId": "DEALER_001",
  "amount": 1500.50,
  "method": "UPI"
}
Response:

json
{
  "success": true,
  "message": "Payment initiated successfully",
  "data": {
    "transactionId": "TXN_1756524484064_9ouk63076",
    "dealerId": "DEALER_001",
    "amount": "1500.50",
    "method": "UPI",
    "status": "PENDING",
    "createdAt": "2025-08-29T18:44:44.064Z"
  },
  "timestamp": "2025-08-29T18:44:44.064Z"
}
Status Auto-Update
On initiation, the service schedules a setTimeout(..., 5000) job.

After 5 seconds, paymentStatus.job flips the record’s status to SUCCESS.

JWT Flow (Optional)
Generate token

text
POST /api/payment/auth/demo-token
{ "dealerId": "DEALER_001" }
Use token in header Authorization: Bearer <token> for

text
GET /api/payment/dealer/DEALER_001/history
Logging & Verification
The console logs each step:

Connected to PostgreSQL database

Scheduling status update…

Payment … updated to SUCCESS

Use Postman or curl to verify:

PENDING status immediately.

SUCCESS status after delay.

Table row in pgAdmin.

Conclusion
The project demonstrates a clean Express-PostgreSQL integration, background job scheduling with setTimeout, and optional JWT protection, covering end-to-end payment simulation and API interaction.