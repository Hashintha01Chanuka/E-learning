import mongoose from 'mongoose';

const courseProgressSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    courseId: { type: String, required: true },
    lectureCompleted: [{ type: String }],
    completedQuizzes: [{
        chapterId: { type: String, required: true },
        quizId: { type: String, required: true },
        score: { type: Number, required: true },
        passed: { type: Boolean, required: true },
        completedAt: { type: Date, default: Date.now }
    }],
    isCompleted: { type: Boolean, default: false },
    completedAt: Date,
    topics: [{
        name: String,
        score: Number,
        lastUpdated: Date
    }]
}, { timestamps: true });

export default mongoose.model('CourseProgress', courseProgressSchema);