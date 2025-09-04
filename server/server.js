import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import connectDB from './configs/mongodb.js'
import { clerkWebhooks, stripeWebhooks } from './controllers/webhooks.js'
import educatorRouter from './routes/educatorRoutes.js'
import { clerkMiddleware } from '@clerk/express'
import connectCloudinary from './configs/cloudinary.js'
import courseRouter from './routes/courseRoute.js'
import userRouter from './routes/userRoutes.js'
import { errorHandler } from './middlewares/errorHandler.js'
import User from './models/User.js'
import Stripe from 'stripe'
import noteRouter from './routes/noteRoutes.js'
import feedbackRouter from './routes/feedbackRoutes.js'
import studyGroupRouter from './routes/studyGroupRoutes.js'
import categoryRouter from './routes/categoryRoutes.js' // Import category router
import stressSubscriptionRoutes from './routes/stressSubscriptionRoutes.js' // Import stress subscription routes
import adminRouter from "./routes/adminRoutes.js";

//Initialize Express
const app = express()

// Move this before other middleware
app.post('/api/webhooks/stripe', 
    express.raw({type: 'application/json'}),
    (req, res, next) => {
        if (req.body instanceof Buffer) {
            req.rawBody = req.body.toString();
            try {
                req.body = JSON.parse(req.body.toString());
            } catch (err) {
                res.status(400).send(`Webhook Error: ${err.message}`);
                return;
            }
        }
        next();
    },
    stripeWebhooks
);

// Global middleware
app.use(cors({
    origin: [
        'http://localhost:5173',  // Frontend dev server
        'http://localhost:5000',  // Backend server
        'http://localhost:5174', 
        'https://checkout.stripe.com',
        'https://b.stripecdn.com',
        'https://payments-eu.amazon.com'
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
        'Content-Type', 
        'Authorization', 
        'svix-id', 
        'svix-timestamp', 
        'svix-signature',
        'Stripe-Signature'
    ],
    exposedHeaders: ['Content-Range', 'X-Content-Range']
}))

// Must be after webhook route
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Parse JSON for all routes except webhooks
app.use((req, res, next) => {
    if (!req.originalUrl.startsWith('/webhook')) {
        express.json()(req, res, next);
    } else {
        next();
    }
});

// Apply clerk auth middleware
app.use((req, res, next) => {
    if (!req.originalUrl.startsWith('/webhook')) {
        clerkMiddleware()(req, res, next);
    } else {
        next();
    }
});

//Routes
app.get('/', (req, res) => res.send("API Working"))
app.post('/webhook/clerk', express.raw({type: 'application/json'}), clerkWebhooks)
app.use('/api/educator', educatorRouter)
app.use('/api/course', courseRouter)
app.use('/api/user', userRouter)
app.use('/api/notes', noteRouter)  // Add this line
app.use('/api/feedback', feedbackRouter)
app.use('/api/study-groups', studyGroupRouter) // Add study group routes
app.use('/api/categories', categoryRouter) // Register category routes
app.use('/api/stress-subscription', stressSubscriptionRoutes) // Add stress subscription routes
app.use("/api/admin", adminRouter);

// Handle 404 errors
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: 'Resource not found'
  });
});

// Error handler
app.use(errorHandler)

// Custom error handler middleware
app.use((err, req, res, next) => {
    console.error('Unhandled Error:', err);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal Server Error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// Port configuration and server start
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();
        await connectCloudinary();
        
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Server startup failed:', error);
        process.exit(1);
    }
};

startServer();

