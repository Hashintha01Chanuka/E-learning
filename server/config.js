import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

export const config = {
    stripeSecretKey: process.env.STRIPE_SECRET_KEY,
    stripePriceId: process.env.STRIPE_PRICE_ID,
    clientUrl: process.env.CLIENT_URL,
    
    validate() {
        const required = ['STRIPE_SECRET_KEY', 'STRIPE_PRICE_ID', 'CLIENT_URL'];
        const missing = required.filter(key => !process.env[key]);
        
        if (missing.length) {
            console.error('Environment variables missing:', missing);
            console.error('Current environment:', {
                STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY ? 'Set' : 'Missing',
                STRIPE_PRICE_ID: process.env.STRIPE_PRICE_ID,
                CLIENT_URL: process.env.CLIENT_URL
            });
            throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
        }
    }
};
