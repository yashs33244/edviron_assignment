# Mock Payment Gateway - Setup & Testing Guide

## Overview

This project now includes a custom mock payment gateway service that replaces the third-party Edviron/Adweron payment gateway. The mock gateway provides a simple OTP-based payment verification system for testing purposes.

## Architecture

```
┌─────────────┐      ┌─────────────┐      ┌──────────────────┐
│   Frontend  │─────▶│   Backend   │─────▶│ Payment Gateway  │
│  (Next.js)  │◀─────│  (Express)  │◀─────│    (Bun.js)      │
└─────────────┘      └─────────────┘      └──────────────────┘
     │                      │                       │
     │                      │                       │
     └──────────────────────┴───────────────────────┘
              Webhook notifications
```

## Services

### 1. Payment Gateway Service (Port 5001)
- **Technology**: TypeScript, Bun.js, Express
- **Purpose**: Mock payment processing with OTP verification
- **Location**: `./payment-gateway/`

### 2. Backend Service (Port 4000)
- **Technology**: TypeScript, Node.js, Express, MongoDB
- **Purpose**: Main API, handles payment requests and webhooks
- **Location**: `./backend/`

### 3. Frontend Service (Port 3000)
- **Technology**: Next.js, React, Tailwind CSS
- **Purpose**: User interface
- **Location**: `./fe/`

## Quick Start

### Option 1: Docker Compose (Recommended)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

Services will be available at:
- Frontend: http://localhost:3000
- Backend: http://localhost:4000
- Payment Gateway: http://localhost:5001

### Option 2: Manual Setup

#### Terminal 1 - Payment Gateway
```bash
cd payment-gateway
bun install
bun dev
```

#### Terminal 2 - Backend
```bash
cd backend
bun install
bunx prisma generate
bun dev
```

#### Terminal 3 - Frontend
```bash
cd fe
npm install
npm run dev
```

## Environment Configuration

### Payment Gateway (.env)
```env
PORT=5001
JWT_SECRET=mock-payment-gateway-secret
GATEWAY_URL=http://localhost:5001
NODE_ENV=development
```

### Backend (.env)
```env
PORT=4000
PG_KEY=mock-payment-gateway-secret
PG_API_URL=http://payment-gateway:5001/api  # For Docker
# PG_API_URL=http://localhost:5001/api      # For local development
MONGODB_URI=your-mongodb-connection-string
JWT_SECRET=your-jwt-secret
SCHOOL_ID=65b0e6293e9f76a9694d84b4
CLIENT_URL=http://localhost:3000
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_PAYMENT_GATEWAY_URL=http://localhost:5001
```

## Payment Flow

### Step-by-Step Flow

1. **User Initiates Payment**
   - User fills payment form on frontend
   - Form includes: amount, student name, student ID, student email

2. **Backend Creates Payment Request**
   - Frontend sends POST to `/api/payments/create-payment`
   - Backend calls Payment Gateway `/api/create-collect-request`
   - Backend stores order in MongoDB

3. **Payment Gateway Response**
   - Gateway generates unique `collect_request_id` (e.g., `MCR-xxx-xxx-xxx`)
   - Returns `collect_request_url` for payment page
   - Backend stores payment session

4. **User Redirected to Payment Page**
   - Frontend redirects to `http://localhost:5001/payment/{collect_request_id}`
   - Payment page displays amount and payment ID
   - User enters any 6-digit OTP

5. **OTP Verification**
   - User submits OTP
   - Gateway validates format (any 6 digits accepted)
   - Payment status updated to "success"

6. **Redirect & Webhook**
   - User redirected back to frontend callback URL
   - Frontend polls backend for payment status
   - Frontend sends webhook notification to backend
   - Backend updates order and transaction status

7. **Payment Complete**
   - User sees success message
   - Transaction recorded in database
   - Dashboard updated with new payment

## Testing the Payment Flow

### Manual Test

1. **Start all services** (see Quick Start above)

2. **Access the frontend**
   ```
   http://localhost:3000
   ```

3. **Login or Register**
   - Create a new account or login with existing credentials

4. **Navigate to Payment Form**
   - Go to Dashboard → Create Payment

5. **Fill Payment Details**
   - Amount: `1000`
   - Student Name: `Test Student`
   - Student ID: `STU001`
   - Student Email: `test@example.com`

6. **Submit Payment**
   - Click "Create Payment"
   - You'll be redirected to `http://localhost:5001/payment/MCR-xxx-xxx-xxx`

7. **Enter OTP**
   - Enter any 6-digit number (e.g., `123456`)
   - Click "Complete Payment"

8. **Verify Success**
   - You'll be redirected back to frontend
   - Check transaction status page
   - Verify payment appears in transactions list

### API Testing with cURL

#### Create Payment Request
```bash
curl -X POST http://localhost:4000/api/payments/create-payment \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "school_id": "65b0e6293e9f76a9694d84b4",
    "amount": "1000",
    "callback_url": "http://localhost:3000/payment-callback",
    "student_info": {
      "name": "Test Student",
      "id": "STU001",
      "email": "test@example.com"
    }
  }'
```

#### Check Payment Status
```bash
curl http://localhost:5001/api/collect-request/MCR-xxx-xxx-xxx?school_id=65b0e6293e9f76a9694d84b4
```

#### Verify OTP (Internal)
```bash
curl -X POST http://localhost:5001/api/verify-otp \
  -H "Content-Type: application/json" \
  -d '{
    "collect_request_id": "MCR-xxx-xxx-xxx",
    "otp": "123456"
  }'
```

## API Endpoints

### Payment Gateway (Port 5001)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/api/create-collect-request` | Create payment session |
| GET | `/api/collect-request/:id` | Get payment status |
| POST | `/api/verify-otp` | Verify OTP (internal) |
| GET | `/api/session/:id` | Get session details |
| GET | `/payment/:id` | Payment page UI |

### Backend (Port 4000)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payments/create-payment` | Create payment |
| POST | `/api/payments/webhook` | Receive webhook |
| GET | `/api/payments/check-status/:id` | Check status |
| GET | `/api/payments/user-transactions` | Get transactions |

## Troubleshooting

### Payment Gateway Not Accessible

**Problem**: Cannot reach `http://localhost:5001`

**Solution**:
```bash
# Check if service is running
docker ps | grep payment-gateway

# Check logs
docker logs edviron-payment-gateway

# Restart service
docker-compose restart payment-gateway
```

### Backend Cannot Connect to Payment Gateway

**Problem**: Backend shows connection errors

**Solution**:
- **Docker**: Use `PG_API_URL=http://payment-gateway:5001/api`
- **Local**: Use `PG_API_URL=http://localhost:5001/api`

### Payment Status Not Updating

**Problem**: Payment stays in pending state

**Solution**:
1. Check if OTP was entered correctly (any 6 digits)
2. Verify webhook is being called
3. Check backend logs for webhook processing
4. Ensure MongoDB connection is active

### CORS Issues

**Problem**: Frontend cannot call Payment Gateway

**Solution**: Payment Gateway is configured with CORS enabled for all origins in development. For production, update CORS settings in `payment-gateway/src/index.ts`

## Key Differences from Third-Party Gateway

### What Changed

| Aspect | Before (Edviron/Adweron) | After (Mock Gateway) |
|--------|-------------------------|---------------------|
| **Location** | External service | Local service |
| **Authentication** | API Key required | Optional JWT |
| **Payment Method** | Real payment processing | Mock OTP verification |
| **OTP** | Real SMS OTP | Any 6-digit number |
| **Cost** | Transaction fees | Free (for testing) |
| **Setup** | External account needed | Run locally |

### What Stayed the Same

- API contract (request/response format)
- Webhook integration
- Status checking flow
- Database schema
- Frontend user experience

## Production Considerations

⚠️ **Important**: This is a MOCK gateway for testing only!

For production:
1. Integrate real payment gateway (Razorpay, Stripe, etc.)
2. Implement proper authentication and authorization
3. Add rate limiting
4. Use Redis for session storage (not in-memory)
5. Implement proper OTP generation and validation
6. Add comprehensive logging and monitoring
7. Enable HTTPS/TLS
8. Implement webhook signature verification

## Additional Resources

- [Payment Gateway README](./payment-gateway/README.md)
- [Backend README](./backend/README.md)
- [Frontend README](./fe/README.md)
- [Contributing Guidelines](./CONTRIBUTING.md)

## Support

For issues or questions:
1. Check logs: `docker-compose logs -f [service-name]`
2. Verify environment variables
3. Ensure all services are running
4. Check MongoDB connection

## License

This project is for educational and testing purposes.

