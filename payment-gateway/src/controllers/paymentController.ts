import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import type { PaymentRequest, PaymentSession, PaymentStatusResponse } from '../types';

// In-memory storage for payment sessions (in production, use Redis or database)
const paymentSessions = new Map<string, PaymentSession>();

const JWT_SECRET = process.env.JWT_SECRET || 'mock-payment-gateway-secret';
const GATEWAY_URL = process.env.GATEWAY_URL || 'http://localhost:5001';

/**
 * Create a new collect request (payment session)
 * Mimics the third-party payment gateway API
 */
export const createCollectRequest = async (req: Request, res: Response) => {
    try {
        const { school_id, amount, callback_url, sign }: PaymentRequest = req.body;

        console.log('[Mock PG] Creating collect request:', {
            school_id,
            amount,
            callback_url,
            sign: sign?.substring(0, 20) + '...'
        });

        // Validate required fields
        if (!school_id || !amount || !callback_url) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: school_id, amount, or callback_url'
            });
        }

        // Verify JWT signature if provided (optional for mock)
        if (sign) {
            try {
                jwt.verify(sign, JWT_SECRET);
                console.log('[Mock PG] JWT signature verified');
            } catch (error) {
                console.log('[Mock PG] JWT verification failed (continuing anyway for mock):', error);
            }
        }

        // Generate unique collect request ID
        const collect_request_id = `MCR-${uuidv4()}`;

        // Create payment session
        const session: PaymentSession = {
            collect_request_id,
            school_id,
            amount,
            callback_url,
            status: 'pending',
            createdAt: new Date()
        };

        // Store session
        paymentSessions.set(collect_request_id, session);

        console.log(`[Mock PG] Created payment session: ${collect_request_id}`);

        // Generate payment URL
        const collect_request_url = `${GATEWAY_URL}/payment/${collect_request_id}`;

        // Generate response signature
        const responseSign = jwt.sign(
            { collect_request_id, school_id, amount },
            JWT_SECRET
        );

        // Return response matching third-party gateway format
        return res.json({
            success: true,
            collect_request_id,
            collect_request_url,
            sign: responseSign
        });
    } catch (error: any) {
        console.error('[Mock PG] Error creating collect request:', error);
        return res.status(500).json({
            success: false,
            message: error.message || 'Internal server error'
        });
    }
};

/**
 * Get payment status
 * Mimics the third-party payment gateway status check API
 */
export const getPaymentStatus = async (req: Request, res: Response) => {
    try {
        const { collectRequestId } = req.params;
        const { school_id, sign } = req.query;

        console.log(`[Mock PG] Checking status for: ${collectRequestId}`);

        // Verify JWT signature if provided (optional for mock)
        if (sign) {
            try {
                jwt.verify(sign as string, JWT_SECRET);
                console.log('[Mock PG] JWT signature verified for status check');
            } catch (error) {
                console.log('[Mock PG] JWT verification failed (continuing anyway for mock)');
            }
        }

        // Get session
        const session = paymentSessions.get(collectRequestId);

        if (!session) {
            return res.status(404).json({
                success: false,
                message: 'Payment session not found'
            });
        }

        // Return status in format matching third-party gateway
        const statusResponse: PaymentStatusResponse = {
            collect_request_id: collectRequestId,
            status: session.status.toUpperCase() as 'PENDING' | 'SUCCESS' | 'FAILED',
            amount: session.amount,
            details: {
                school_id: session.school_id,
                callback_url: session.callback_url,
                createdAt: session.createdAt,
                completedAt: session.completedAt
            }
        };

        console.log(`[Mock PG] Status for ${collectRequestId}: ${session.status}`);

        return res.json(statusResponse);
    } catch (error: any) {
        console.error('[Mock PG] Error checking payment status:', error);
        return res.status(500).json({
            success: false,
            message: error.message || 'Internal server error'
        });
    }
};

/**
 * Verify OTP and complete payment
 */
export const verifyOTP = async (req: Request, res: Response) => {
    try {
        const { collect_request_id, otp } = req.body;

        console.log(`[Mock PG] Verifying OTP for: ${collect_request_id}, OTP: ${otp}`);

        // Get session
        const session = paymentSessions.get(collect_request_id);

        if (!session) {
            return res.status(404).json({
                success: false,
                message: 'Payment session not found'
            });
        }

        // Check if already completed
        if (session.status !== 'pending') {
            return res.json({
                success: true,
                status: session.status,
                message: 'Payment already processed'
            });
        }

        // Validate OTP (accept any 6-digit OTP for mock)
        if (!otp || !/^\d{6}$/.test(otp)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid OTP. Please enter a 6-digit number.'
            });
        }

        // Update session to success
        session.status = 'success';
        session.otp = otp;
        session.completedAt = new Date();
        paymentSessions.set(collect_request_id, session);

        console.log(`[Mock PG] Payment successful for: ${collect_request_id}`);

        return res.json({
            success: true,
            status: 'success',
            message: 'Payment completed successfully',
            callback_url: session.callback_url
        });
    } catch (error: any) {
        console.error('[Mock PG] Error verifying OTP:', error);
        return res.status(500).json({
            success: false,
            message: error.message || 'Internal server error'
        });
    }
};

/**
 * Get payment session details for payment page
 */
export const getPaymentSession = async (req: Request, res: Response) => {
    try {
        const { collectRequestId } = req.params;

        console.log(`[Mock PG] Getting session for: ${collectRequestId}`);

        const session = paymentSessions.get(collectRequestId);

        if (!session) {
            return res.status(404).json({
                success: false,
                message: 'Payment session not found'
            });
        }

        return res.json({
            success: true,
            data: {
                collect_request_id: session.collect_request_id,
                amount: session.amount,
                status: session.status,
                callback_url: session.callback_url
            }
        });
    } catch (error: any) {
        console.error('[Mock PG] Error getting payment session:', error);
        return res.status(500).json({
            success: false,
            message: error.message || 'Internal server error'
        });
    }
};

