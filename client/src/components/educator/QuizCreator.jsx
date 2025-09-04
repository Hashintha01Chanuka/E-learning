import React, { useState } from 'react';
import { toast } from 'react-toastify';

const QuizCreator = ({ courseId, chapterId, onQuizAdded }) => {
  const [quizData, setQuizData] = useState({
    quizTitle: '',
    questions: [{ questionText: '', options: [], isMultipleChoice: false }],
    timeLimit: 30,
    passingScore: 70
  });

  const addQuestion = () => {
    setQuizData(prev => ({
      ...prev,
      questions: [...prev.questions, { questionText: '', options: [], isMultipleChoice: false }]
    }));
  };

  const addOption = (questionIndex) => {
    setQuizData(prev => {
      const newQuestions = [...prev.questions];
      newQuestions[questionIndex].options.push({ optionText: '', isCorrect: false });
      return { ...prev, questions: newQuestions };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Add API call to save quiz
      const response = await fetch(`/api/quiz/${courseId}/${chapterId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(quizData)
      });
      
      if (response.ok) {
        toast.success('Quiz created successfully');
        onQuizAdded();
      }
    } catch (error) {
      toast.error('Failed to create quiz');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-6">Create Quiz</h2>
      <form onSubmit={handleSubmit}>
        {/* Quiz basic details */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Quiz Title"
            className="w-full p-2 border rounded"
            value={quizData.quizTitle}
            onChange={(e) => setQuizData({...quizData, quizTitle: e.target.value})}
          />
        </div>

        {/* Questions */}
        {quizData.questions.map((question, qIndex) => (
          <div key={qIndex} className="mb-6 p-4 border rounded">
            <input
              type="text"
              placeholder="Question"
              className="w-full p-2 border rounded mb-2"
              value={question.questionText}
              onChange={(e) => {
                const newQuestions = [...quizData.questions];
                newQuestions[qIndex].questionText = e.target.value;
                setQuizData({...quizData, questions: newQuestions});
              }}
            />
            
            {/* Options */}
            {question.options.map((option, oIndex) => (
              <div key={oIndex} className="flex items-center gap-2 mb-2">
                <input
                  type="text"
                  placeholder="Option"
                  className="flex-1 p-2 border rounded"
                  value={option.optionText}
                  onChange={(e) => {
                    const newQuestions = [...quizData.questions];
                    newQuestions[qIndex].options[oIndex].optionText = e.target.value;
                    setQuizData({...quizData, questions: newQuestions});
                  }}
                />
                <input
                  type="checkbox"
                  checked={option.isCorrect}
                  onChange={(e) => {
                    const newQuestions = [...quizData.questions];
                    newQuestions[qIndex].options[oIndex].isCorrect = e.target.checked;
                    setQuizData({...quizData, questions: newQuestions});
                  }}
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() => addOption(qIndex)}
              className="text-blue-500 hover:text-blue-700"
            >
              Add Option
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={addQuestion}
          className="mb-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Add Question
        </button>

        <button
          type="submit"
          className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
        >
          Create Quiz
        </button>
      </form>
    </div>
  );
};

export default QuizCreator;
