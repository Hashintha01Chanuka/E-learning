import { Webhook } from "svix";
import User from "../models/User.js";
import Stripe from "stripe";
import { Purchase } from "../models/Purchase.js";
import Course from "../models/Course.js";
import CourseProgress from "../models/CourseProgress.js"; // Fix import statement

// API Controller Function to Manage Clerk User with database

export const clerkWebhooks = async (req, res) => {
    try {
        const whook = new Webhook(process.env.CLERK_WEBHOOK_SECRET)

        await whook.verify(JSON.stringify(req.body), {
            "svix-id": req.headers["svix-id"],
            "svix-timestamp": req.headers["svix-timestamp"],
            "svix-signature": req.headers["svix-signature"]
        })

        const { data, type } = req.body

        switch (type) {
            case 'user.created': {
                const userData = {
                    _id: data.id,
                    email: data.email_addresses[0].email_address,
                    name: data.first_name + "" + data.last_name,
                    imageUrl: data.image_url,
                }
                await User.create(userData)
                res.json({})
                break;
            }
            case 'user.updated': {
                const userData = {
                    email: data.email_address[0].email_address,
                    name: data.first_name + "" + data.last_name,
                    imageUrl: data.image_url,
                }
                await User.findByIdAndUpdate(data.id, userData)
                res.json({})
                break;
            }
            case 'user.deleted': {
                await User.findByIdAndDelete(data.id)
                res.json({})
                break;
            }
            default:
                break;
        }
    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}

export const stripeWebhooks = async (req, res) => {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    
    try {
        const sig = req.headers['stripe-signature'];
        const event = stripe.webhooks.constructEvent(
            req.rawBody, // Use raw body instead of parsed body
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        );

        console.log('Webhook event received:', event.type);

        if (event.type === 'checkout.session.completed') {
            const session = event.data.object;

            // Extract metadata
            const { courseId, userId } = session.metadata;
            if (!courseId || !userId) {
                throw new Error('Missing required metadata');
            }

            // Process enrollment in parallel
            const [user, course, purchase] = await Promise.all([
                User.findById(userId),
                Course.findById(courseId),
                Purchase.create({
                    userId,
                    courseId,
                    amount: session.amount_total / 100,
                    status: 'completed',
                    paymentIntentId: session.payment_intent
                })
            ]);

            if (!user || !course) {
                throw new Error('User or course not found');
            }

            // Update enrollments
            await Promise.all([
                // Update user enrollments
                User.findByIdAndUpdate(userId, {
                    $addToSet: { enrolledCourses: courseId }
                }),
                // Update course enrollments
                Course.findByIdAndUpdate(courseId, {
                    $addToSet: { enrolledStudents: userId }
                }),
                // Create course progress
                CourseProgress.create({
                    userId,
                    courseId,
                    lectureCompleted: [],
                    isCompleted: false
                })
            ]);
        }

        res.json({ received: true });
    } catch (error) {
        console.error('Webhook Error:', error);
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
