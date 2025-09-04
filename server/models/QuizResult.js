import mongoose from "mongoose";

const quizResultSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    courseId: { type: String, required: true },
    chapterId: { type: String, required: true },
    quizId: { type: String, required: true },
    score: { type: Number, required: true },
    answers: [{
        questionId: { type: String, required: true },
        selectedOptionId: { type: String, required: true },
        isCorrect: { type: Boolean, required: true }
    }],
    timeTaken: { type: Number, required: true },
    passed: { type: Boolean, required: true }
}, { timestamps: true });

const QuizResult = mongoose.model('QuizResult', quizResultSchema);
export default QuizResult;
