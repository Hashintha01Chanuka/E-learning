import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useContext } from 'react';
import { AppContext } from '../../context/AppContext';

const Quiz = ({ courseId, chapterId, quizId, quiz, onComplete }) => {
    const [answers, setAnswers] = useState({});
    const [timeLeft, setTimeLeft] = useState(quiz?.timeLimit * 60 || 1800);
    const [isRetake, setIsRetake] = useState(false);
    const [submitted, setSubmitted] = useState(false); // Prevent double submit
    const { backendUrl, getToken } = useContext(AppContext);

    useEffect(() => {
        // Validate required IDs
        if (!courseId || !chapterId || !quizId) {
            console.error('Missing required IDs:', { courseId, chapterId, quizId });
            toast.error('Quiz configuration error. Please try again.');
        }
    }, [courseId, chapterId, quizId]);

    useEffect(() => {
        const checkPreviousAttempt = async () => {
            try {
                const token = await getToken();
                // Defensive: Only call if all IDs are present
                if (!courseId || !chapterId || !quizId) return;
                const { data } = await axios.get(
                    `${backendUrl}/api/user/quiz-result/${courseId}/${chapterId}/${quizId}`,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                if (data.success && data.result) {
                    setIsRetake(true);
                }
            } catch (error) {
                // Only log error if it's not a 404 (not found is expected for first attempt)
                if (!(error?.response && error.response.status === 404)) {
                    console.error('Error checking previous attempt:', error);
                }
            }
        };

        checkPreviousAttempt();
    }, [courseId, chapterId, quizId]);

    const submitQuiz = async () => {
        if (submitted) return; // Prevent double submit
        setSubmitted(true);
        try {
            // Validate required fields
            if (!courseId || !chapterId || !quizId || !quiz) {
                console.error('Missing required data:', { courseId, chapterId, quizId, quiz });
                toast.error('Quiz configuration error');
                return;
            }

            const token = await getToken();
            const formattedAnswers = Object.entries(answers).map(([questionId, selectedOptionId]) => ({
                questionId,
                selectedOptionId
            }));

            const requestBody = {
                courseId,
                chapterId,
                quizId,
                answers: formattedAnswers,
                timeTaken: quiz.timeLimit * 60 - timeLeft
            };

            console.log('Submitting quiz with data:', requestBody);

            const { data } = await axios.post(
                `${backendUrl}/api/user/submit-quiz`,
                requestBody,
                { 
                    headers: { 
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    } 
                }
            );

            if (data.success) {
                onComplete(data.result);
                toast.success(`Quiz submitted successfully! Score: ${data.result.score}%`);
            }
        } catch (error) {
            console.error('Quiz submission error:', error);
            toast.error('Failed to submit quiz. Please try again.');
        }
    };

    useEffect(() => {
        // Timer logic
        if (timeLeft === 0 && !submitted) {
            setSubmitted(true); // Set immediately to prevent double call
            submitQuiz();
        }
        if (timeLeft > 0 && !submitted) {
            const timer = setInterval(() => {
                setTimeLeft(t => t - 1);
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [timeLeft, submitted]);

    return (
        <div className="p-4 max-w-3xl mx-auto">
            {isRetake && (
                <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded">
                    <p className="text-yellow-700">
                        You have already attempted this quiz. Retaking it will replace your previous score.
                    </p>
                </div>
            )}
            <div className="mb-4 flex justify-between items-center">
                <div>
                    <h2 className="text-xl font-semibold">{quiz.quizTitle}</h2>
                    <p className="text-sm text-gray-600 mt-1">
                        {quiz.questions.length} questions | Passing score: {quiz.passingScore}%
                    </p>
                </div>
                <div className="text-gray-600 font-medium">
                    Time left: {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
                </div>
            </div>
            
            <div className="space-y-6">
                {quiz.questions.map((question, idx) => (
                    <div key={question.questionId} className="p-4 border rounded">
                        <p className="font-medium mb-3">
                            {idx + 1}. {question.questionText}
                            {!answers[question.questionId] && 
                                <span className="text-red-500 text-sm ml-2">(Not answered)</span>
                            }
                        </p>
                        <div className="space-y-2">
                            {question.options.map(option => (
                                <label 
                                    key={option.optionId} 
                                    className={`flex items-center space-x-2 p-2 rounded cursor-pointer
                                        ${answers[question.questionId] === option.optionId ? 'bg-green-50' : 'hover:bg-gray-50'}`}
                                >
                                    <input
                                        type={question.isMultipleChoice ? "checkbox" : "radio"}
                                        name={question.questionId}
                                        value={option.optionId}
                                        checked={answers[question.questionId] === option.optionId}
                                        onChange={() => setAnswers({
                                            ...answers,
                                            [question.questionId]: option.optionId
                                        })}
                                        className="text-green-600"
                                    />
                                    <span>{option.optionText}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-6 flex flex-col gap-2">
                <p className="text-sm text-gray-600 text-center">
                    {Object.keys(answers).length} of {quiz.questions.length} questions answered
                </p>
                <button
                    onClick={submitQuiz}
                    className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700
                        disabled:bg-gray-400 disabled:cursor-not-allowed"
                    disabled={Object.keys(answers).length !== quiz.questions.length || submitted}
                >
                    Submit Quiz
                </button>
            </div>
        </div>
    );
};

export default Quiz;
