import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

const QuizTaker = ({ quizId, onComplete }) => {
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    // Fetch quiz data
    const fetchQuiz = async () => {
      try {
        const response = await fetch(`/api/quiz/${quizId}`);
        const data = await response.json();
        setQuiz(data);
        setTimeLeft(data.timeLimit * 60);
      } catch (error) {
        toast.error('Failed to load quiz');
      }
    };
    fetchQuiz();
  }, [quizId]);

  useEffect(() => {
    if (timeLeft === 0) {
      handleSubmit();
    }
    const timer = timeLeft > 0 && setInterval(() => setTimeLeft(timeLeft - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleSubmit = async () => {
    try {
      const response = await fetch(`/api/quiz/${quizId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers })
      });
      
      if (response.ok) {
        const result = await response.json();
        onComplete(result);
      }
    } catch (error) {
      toast.error('Failed to submit quiz');
    }
  };

  if (!quiz) return <div>Loading quiz...</div>;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-4 flex justify-between items-center">
        <h2 className="text-xl font-bold">{quiz.title}</h2>
        <div>Time left: {Math.floor(timeLeft / 60)}:{timeLeft % 60}</div>
      </div>

      <div className="space-y-6">
        {quiz.questions.map((question, index) => (
          <div key={index} className="p-4 border rounded">
            <p className="font-medium mb-3">{index + 1}. {question.text}</p>
            <div className="space-y-2">
              {question.options.map((option, optIndex) => (
                <label key={optIndex} className="flex items-center gap-2">
                  <input
                    type={question.isMultipleChoice ? "checkbox" : "radio"}
                    name={`question-${index}`}
                    onChange={() => {
                      setAnswers({
                        ...answers,
                        [question.id]: option.id
                      });
                    }}
                  />
                  <span>{option.text}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={handleSubmit}
        className="mt-6 w-full bg-green-600 text-white py-2 rounded hover:bg-green-700"
      >
        Submit Quiz
      </button>
    </div>
  );
};

export default QuizTaker;
