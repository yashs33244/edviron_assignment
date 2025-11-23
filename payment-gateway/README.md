# Mock Payment Gateway Service

A lightweight mock payment gateway service built with TypeScript, Bun.js, and Express.

## Features

- 🔐 Mock payment processing with OTP verification
- 💳 Simple payment page UI
- 🔄 Status checking API
- 🪝 Webhook integration support
- 🚀 Built with Bun.js for blazing fast performance
- 🐳 Docker ready

## API Endpoints

### Create Payment Request
```
POST /api/create-collect-request
Content-Type: application/json

{
  "school_id": "string",
  "amount": "string",
  "callback_url": "string",
  "sign": "string (optional)"
}

Response:
{
  "success": true,
  "collect_request_id": "MCR-xxx-xxx-xxx",
  "collect_request_url": "http://localhost:5001/payment/MCR-xxx-xxx-xxx",
  "sign": "jwt-token"
}
```

### Check Payment Status
```
GET /api/collect-request/:collectRequestId?school_id=xxx&sign=xxx

Response:
{
  "collect_request_id": "MCR-xxx-xxx-xxx",
  "status": "PENDING" | "SUCCESS" | "FAILED",
  "amount": "string",
  "details": {}
}
```

### Verify OTP (Internal)
```
POST /api/verify-otp
Content-Type: application/json

{
  "collect_request_id": "string",
  "otp": "123456"
}

Response:
{
  "success": true,
  "status": "success",
  "message": "Payment completed successfully",
  "callback_url": "string"
}
```

## Payment Flow

1. Backend creates payment request via `/api/create-collect-request`
2. User is redirected to `/payment/:collectRequestId`
3. User enters any 6-digit OTP
4. Payment is completed and user is redirected to callback URL
5. Backend receives webhook notification

## Development

```bash
# Install dependencies
bun install

# Run in development mode
bun run dev

# Build
bun run build

# Start production server
bun run start
```

## Environment Variables

```env
PORT=5001
JWT_SECRET=mock-payment-gateway-secret
GATEWAY_URL=http://localhost:5001
NODE_ENV=production
```

## Docker

```bash
# Build image
docker build -t mock-payment-gateway .

# Run container
docker run -p 5001:5001 mock-payment-gateway
```

## Testing

Visit `http://localhost:5001` to see available endpoints.

For testing the payment flow:
1. Create a payment request from your backend
2. Visit the returned `collect_request_url`
3. Enter any 6-digit number as OTP
4. Payment will be completed and redirected

## Notes

- This is a **mock** gateway for testing purposes only
- Any 6-digit OTP will be accepted
- Payment sessions are stored in memory (will be lost on restart)
- For production, use Redis or a database for session storage

