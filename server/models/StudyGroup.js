import mongoose from 'mongoose';

const studyGroupSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    creator: {
        type: String,
        ref: 'User',
        required: true
    },
    members: [{
        type: String,
        ref: 'User'
    }],
    admins: [{
        type: String,
        ref: 'User'
    }],
    messages: [{
        sender: {
            type: String,
            ref: 'User',
            required: true
        },
        content: {
            type: String,
            required: true
        },
        iv: {
            type: String,
            required: true
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    pendingInvites: [{
        type: String,
        ref: 'User'
    }],
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        default: null
    },
    joinRequests: [{
        type: String,
        ref: 'User'
    }]
}, { timestamps: true });

// Helper method to check if user is creator
studyGroupSchema.methods.isCreator = function(userId) {
    return this.creator === userId;
};

export default mongoose.model('StudyGroup', studyGroupSchema);
