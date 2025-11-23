import { Router } from 'express';
import {
  createCollectRequest,
  getPaymentStatus,
  verifyOTP,
  getPaymentSession
} from '../controllers/paymentController';

const router = Router();

// API routes (mimicking third-party gateway)
router.post('/create-collect-request', createCollectRequest);
router.get('/collect-request/:collectRequestId', getPaymentStatus);

// Mock gateway specific routes
router.post('/verify-otp', verifyOTP);
router.get('/session/:collectRequestId', getPaymentSession);

export default router;

