import { v4 as uuidv4 } from 'uuid';
import Course from '../models/Course.js';
import QuizResult from '../models/QuizResult.js';

// Add quiz to chapter
export const addQuiz = async (req, res) => {
    try {
        const { courseId, chapterId } = req.params;
        const { quizTitle, questions, timeLimit, passingScore } = req.body;
        const educatorId = req.auth.userId;

        const course = await Course.findOne({ _id: courseId, educator: educatorId });
        if (!course) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        const chapter = course.courseContent.find(c => c.chapterId === chapterId);
        if (!chapter) {
            return res.status(404).json({ success: false, message: 'Chapter not found' });
        }

        const quiz = {
            quizId: uuidv4(),
            quizTitle,
            questions: questions.map(q => ({
                questionId: uuidv4(),
                ...q,
                options: q.options.map(opt => ({
                    optionId: uuidv4(),
                    ...opt
                }))
            })),
            timeLimit,
            passingScore,
            chapterId
        };

        chapter.quizzes = chapter.quizzes || [];
        chapter.quizzes.push(quiz);
        await course.save();

        res.json({ success: true, message: 'Quiz added successfully', quiz });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Submit quiz attempt
export const submitQuiz = async (req, res) => {
    try {
        const userId = req.auth.userId;
        const { courseId, chapterId, quizId } = req.params;
        const { answers, timeTaken } = req.body;

        const course = await Course.findById(courseId);
        const chapter = course.courseContent.find(c => c.chapterId === chapterId);
        const quiz = chapter.quizzes.find(q => q.quizId === quizId);

        let score = 0;
        const gradedAnswers = answers.map(answer => {
            const question = quiz.questions.find(q => q.questionId === answer.questionId);
            const isCorrect = question.options.find(opt => 
                opt.optionId === answer.selectedOptionId
            )?.isCorrect || false;

            if (isCorrect) score++;
            return { ...answer, isCorrect };
        });

        const scorePercentage = (score / quiz.questions.length) * 100;
        const passed = scorePercentage >= quiz.passingScore;

        const result = await QuizResult.create({
            userId,
            courseId,
            chapterId,
            quizId,
            score: scorePercentage,
            answers: gradedAnswers,
            timeTaken,
            passed
        });

        res.json({ 
            success: true, 
            result: {
                score: scorePercentage,
                passed,
                correctAnswers: score,
                totalQuestions: quiz.questions.length
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get quiz results for a student
export const getQuizResults = async (req, res) => {
    try {
        const userId = req.auth.userId;
        const { courseId } = req.params;

        const results = await QuizResult.find({ 
            userId, 
            courseId 
        }).sort('-createdAt');

        res.json({ success: true, results });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
