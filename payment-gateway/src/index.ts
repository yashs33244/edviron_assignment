import express, { Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import paymentRoutes from './routes/paymentRoutes';

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors({
    origin: '*', // Allow all origins for development
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req: Request, res: Response, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
    res.json({
        status: 'healthy',
        service: 'mock-payment-gateway',
        timestamp: new Date().toISOString()
    });
});

// API routes
app.use('/api', paymentRoutes);

// Payment page route - serve HTML for payment UI
app.get('/payment/:collectRequestId', (req: Request, res: Response) => {
    const htmlPath = path.join(__dirname, 'views', 'payment.html');
    res.sendFile(htmlPath);
});

// Root endpoint
app.get('/', (req: Request, res: Response) => {
    res.json({
        service: 'Mock Payment Gateway',
        version: '1.0.0',
        status: 'running',
        endpoints: {
            health: '/health',
            createPayment: 'POST /api/create-collect-request',
            checkStatus: 'GET /api/collect-request/:collectRequestId',
            verifyOTP: 'POST /api/verify-otp',
            paymentPage: '/payment/:collectRequestId'
        }
    });
});

// Error handling middleware
app.use((err: Error, req: Request, res: Response, next: any) => {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        message: err.message || 'Internal server error'
    });
});

// 404 handler
app.use((req: Request, res: Response) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint not found'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════╗
║                                                   ║
║   🔐 Mock Payment Gateway Service                ║
║                                                   ║
║   Status: Running                                 ║
║   Port: ${PORT}                                     ║
║   Environment: ${process.env.NODE_ENV || 'development'}                        ║
║   Timestamp: ${new Date().toISOString()}          ║
║                                                   ║
╚═══════════════════════════════════════════════════╝
  `);
});

export default app;

