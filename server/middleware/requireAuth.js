import { clerkClient } from "@clerk/clerk-sdk-node";

export const requireAuth = async (req, res, next) => {
    try {
        const userId = req.auth.userId;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized - No user ID found'
            });
        }

        // Verify the user exists in Clerk
        try {
            await clerkClient.users.getUser(userId);
        } catch (error) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized - Invalid user ID'
            });
        }

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Authentication failed'
        });
    }
};
