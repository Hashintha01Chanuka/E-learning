import mongoose from 'mongoose';

export const validateObjectId = (req, res, next) => {
    const id = req.params.courseId || req.params.groupId || req.body.courseId;
    
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid ID format'
        });
    }
    
    next();
};
