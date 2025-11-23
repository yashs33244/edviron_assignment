# Migration Guide: Third-Party to Mock Payment Gateway

This guide explains what changed when migrating from the third-party Edviron/Adweron payment gateway to the custom mock payment gateway.

## What Was Removed

### Environment Variables Removed

**Backend:**
- ❌ `PG_API_KEY` - No longer needed
- ❌ `API_KEY` - Hardcoded third-party API key removed

**Frontend:**
- ❌ `NEXT_PUBLIC_PG_API_URL` - Removed third-party URL
- ❌ `NEXT_PUBLIC_PG_KEY` - No longer needed

**Docker Compose:**
- ❌ `PG_API_KEY=eyJhbGci...` - Removed from backend environment
- ❌ `NEXT_PUBLIC_PG_API_URL=https://dev-vanilla.edviron.com/erp`
- ❌ `NEXT_PUBLIC_PG_KEY=edvtest01`

### Code Changes

**Files Modified:**

1. **backend/src/utils/paymentService.ts**
   - Removed: Third-party API URL and keys
   - Added: Mock gateway URL configuration
   - Updated: Gateway name references
   - Removed: Authorization headers with API keys

2. **backend/src/controllers/paymentController.ts**
   - Removed: Hardcoded `API_KEY` constant
   - Removed: `PG_API_URL` third-party reference
   - Updated: Gateway name to "Mock Payment Gateway"

3. **fe/lib/api.ts**
   - Removed: `PG_API_URL` constant
   - Removed: `PG_KEY` constant
   - Removed: JWT import and signing logic
   - Simplified: Payment creation request

4. **fe/next.config.js**
   - Removed: `NEXT_PUBLIC_PG_API_URL`
   - Removed: `NEXT_PUBLIC_PG_KEY`
   - Added: `NEXT_PUBLIC_PAYMENT_GATEWAY_URL`

5. **docker-compose.yml**
   - Removed: Third-party API credentials
   - Added: Payment gateway service configuration
   - Updated: Service dependencies

## What Was Added

### New Service

**payment-gateway/** - Complete new service
```
payment-gateway/
├── src/
│   ├── controllers/
│   │   └── paymentController.ts    # Payment logic
│   ├── routes/
│   │   └── paymentRoutes.ts       # API routes
│   ├── types/
│   │   └── index.ts               # TypeScript types
│   ├── views/
│   │   └── payment.html           # Payment UI
│   └── index.ts                   # Main server
├── Dockerfile                      # Container config
├── package.json                   # Dependencies
├── tsconfig.json                  # TypeScript config
├── .dockerignore
├── .gitignore
└── README.md
```

### New Environment Variables

**Backend:**
- ✅ `PG_API_URL=http://payment-gateway:5001/api` (Docker) or `http://localhost:5001/api` (Local)
- ✅ `PG_KEY=mock-payment-gateway-secret`

**Frontend:**
- ✅ `NEXT_PUBLIC_PAYMENT_GATEWAY_URL=http://localhost:5001`

**Payment Gateway:**
- ✅ `PORT=5001`
- ✅ `JWT_SECRET=mock-payment-gateway-secret`
- ✅ `GATEWAY_URL=http://localhost:5001`
- ✅ `NODE_ENV=production`

### Docker Compose Updates

```yaml
services:
  payment-gateway:    # NEW SERVICE
    build: ./payment-gateway
    ports:
      - "5001:5001"
    environment:
      - PORT=5001
      - JWT_SECRET=mock-payment-gateway-secret
    
  backend:
    depends_on:
      payment-gateway:
        condition: service_healthy
    environment:
      - PG_API_URL=http://payment-gateway:5001/api  # UPDATED
      - PG_KEY=mock-payment-gateway-secret          # UPDATED
      # REMOVED: PG_API_KEY
```

## Breaking Changes

### API Contract

The API contract remains the same, but the backend now points to the local mock gateway instead of the external service.

**Before:**
```typescript
PG_API_URL = 'https://dev-vanilla.edviron.com/erp'
API_KEY = 'eyJhbGci...'  // Required in headers
```

**After:**
```typescript
PG_API_URL = 'http://payment-gateway:5001/api'
// No API_KEY needed
```

### Payment Flow

**Before:**
1. User fills form
2. Backend creates payment with third-party
3. User redirected to `https://dev-vanilla.edviron.com/...`
4. Real payment processing
5. SMS OTP verification
6. Webhook callback

**After:**
1. User fills form
2. Backend creates payment with mock gateway
3. User redirected to `http://localhost:5001/payment/...`
4. Mock payment page shown
5. Any 6-digit OTP accepted
6. Webhook callback (same as before)

## Migration Steps

If you're updating an existing installation:

### Step 1: Update Code
```bash
git pull origin main
# or
git checkout [branch-with-changes]
```

### Step 2: Install Payment Gateway Dependencies
```bash
cd payment-gateway
bun install
```

### Step 3: Update Environment Variables

**Backend (.env):**
```bash
# Remove these:
# PG_API_KEY=...

# Update these:
PG_KEY=mock-payment-gateway-secret
PG_API_URL=http://localhost:5001/api  # for local dev
# PG_API_URL=http://payment-gateway:5001/api  # for docker
```

**Frontend (.env.local):**
```bash
# Remove these:
# NEXT_PUBLIC_PG_API_URL=...
# NEXT_PUBLIC_PG_KEY=...

# Add this:
NEXT_PUBLIC_PAYMENT_GATEWAY_URL=http://localhost:5001
```

### Step 4: Restart Services

**Docker:**
```bash
docker-compose down
docker-compose build
docker-compose up -d
```

**Local:**
```bash
# Terminal 1
cd payment-gateway && bun dev

# Terminal 2
cd backend && bun dev

# Terminal 3
cd fe && npm run dev
```

### Step 5: Test Payment Flow

Follow the testing guide in [PAYMENT_GATEWAY_SETUP.md](./PAYMENT_GATEWAY_SETUP.md)

## Database Changes

No database schema changes required. The existing Order, OrderStatus, Transaction, and WebhookLog tables work as-is with the new gateway.

## Rollback Plan

If you need to rollback to the third-party gateway:

1. **Revert environment variables** to use third-party URLs and keys
2. **Update backend/src/utils/paymentService.ts** to use old API_KEY
3. **Restore frontend environment variables**
4. **Remove payment-gateway service** from docker-compose
5. **Restart services**

Keep the old environment variable values backed up for easy rollback.

## Compatibility

### What Works the Same

- ✅ All frontend components
- ✅ Payment form UI
- ✅ Database schema
- ✅ Webhook processing
- ✅ Transaction history
- ✅ Status checking
- ✅ API response formats

### What's Different

- ⚠️ Payment URL is now local (`localhost:5001`)
- ⚠️ OTP is mock (any 6 digits work)
- ⚠️ No real money processing
- ⚠️ No SMS sent
- ⚠️ Sessions stored in memory (cleared on restart)

## Production Deployment

### Important Notes

1. **This is a MOCK gateway** - Not for production use with real payments
2. **For production**, integrate a real payment gateway:
   - Razorpay
   - Stripe
   - PayPal
   - Square
   - Or restore the original third-party gateway

3. **Security considerations**:
   - The mock gateway has minimal authentication
   - Sessions are in-memory (not persistent)
   - No rate limiting
   - CORS is open (allows all origins)

### Using Mock Gateway in Staging

The mock gateway is perfect for:
- Development environments
- CI/CD testing
- Staging environments
- Demo environments
- Integration testing

Configure staging to use mock gateway:
```yaml
# docker-compose.staging.yml
services:
  payment-gateway:
    environment:
      - NODE_ENV=staging
      - GATEWAY_URL=https://staging-gateway.yourdomain.com
```

## Support

### Common Issues

**Issue**: Backend can't connect to payment gateway
- **Solution**: Check `PG_API_URL` matches your setup (Docker vs Local)

**Issue**: Payment page not loading
- **Solution**: Verify payment-gateway service is running on port 5001

**Issue**: OTP not working
- **Solution**: Use any 6-digit number (e.g., `123456`)

**Issue**: Webhook not received
- **Solution**: Check backend logs for webhook processing errors

### Need Help?

- Check [PAYMENT_GATEWAY_SETUP.md](./PAYMENT_GATEWAY_SETUP.md) for detailed setup
- Review [CONTRIBUTING.md](./CONTRIBUTING.md) for development guidelines
- Open an issue on GitHub with logs and error messages

## Changelog

### Version 2.0.0 - Mock Payment Gateway

**Added:**
- Custom mock payment gateway service
- OTP-based payment verification
- Beautiful payment UI
- In-memory session storage
- Health check endpoint

**Removed:**
- Third-party payment gateway dependency
- External API keys and credentials
- SMS OTP requirement
- External service dependencies

**Changed:**
- Payment flow now uses local service
- Simplified environment configuration
- Updated Docker Compose orchestration
- Streamlined API authentication

---

Last Updated: November 2024

