import { clerkClient } from '@clerk/clerk-sdk-node';

export const requireSignIn = async (req, res, next) => {
    try {
        if (!req.auth?.userId) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }
        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            message: 'Authentication failed'
        });
    }
};

export const verifyEducator = async (req, res, next) => {
    try {
        const userId = req.auth?.userId;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }

        const user = await clerkClient.users.getUser(userId);
        if (!user.publicMetadata?.role || user.publicMetadata.role !== 'educator') {
            return res.status(403).json({
                success: false,
                message: 'Educator access required'
            });
        }

        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            message: 'Authorization failed'
        });
    }
};