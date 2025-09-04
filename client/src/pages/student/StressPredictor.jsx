import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';
import DashboardSidebar from '../../components/students/DashboardSidebar';

const BasicStressPredictor = () => {
  const [formData, setFormData] = useState({
    sleep_quality: 3,
    safety: 3,
    extracurricular_activities: 3,
    bullying: 1,
    teacher_student_relationship: 3,
    self_esteem: 3
  });

  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setPrediction(null);
    
    try {
      // Create ordered array of values
      const orderedData = {
        sleep_quality: parseInt(formData.sleep_quality),
        safety: parseInt(formData.safety),
        extracurricular_activities: parseInt(formData.extracurricular_activities),
        bullying: parseInt(formData.bullying),
        teacher_student_relationship: parseInt(formData.teacher_student_relationship),
        self_esteem: parseInt(formData.self_esteem)
      };

      const response = await axios.post(
        'http://localhost:8000/predict-stress',
        orderedData,
        {
          headers: { 'Content-Type': 'application/json' }
        }
      );

      if (response.data.error) {
        throw new Error(response.data.error);
      }

      setPrediction(response.data);
      console.log("Prediction result:", response.data); // For debugging
    } catch (error) {
      console.error('API Error:', error);
      toast.error(error.response?.data?.error || error.message || 'Failed to predict stress level');
    } finally {
      setLoading(false);
    }
  };

  const getStressLevelColor = (level) => {
    switch(level) {
      case 'Low': return 'bg-green-100 text-green-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'High': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const factorDescriptions = {
    sleep_quality: {
      title: "Sleep Quality",
      description: "How well do you sleep at night?",
      ratings: {
        1: "Very Poor (Less than 4 hours, frequent interruptions)",
        2: "Poor (4-5 hours, difficult to fall asleep)",
        3: "Fair (6 hours, occasional interruptions)",
        4: "Good (7-8 hours, few interruptions)",
        5: "Excellent (8+ hours, uninterrupted sleep)"
      }
    },
    safety: {
      title: "Safety at School",
      description: "How safe do you feel in your school environment?",
      ratings: {
        1: "Very Unsafe (Constant fear and anxiety)",
        2: "Somewhat Unsafe (Regular concerns about safety)",
        3: "Neutral (Occasional safety concerns)",
        4: "Mostly Safe (Rare safety concerns)",
        5: "Very Safe (No safety concerns at all)"
      }
    },
    extracurricular_activities: {
      title: "Extracurricular Activities",
      description: "How involved are you in activities outside regular classes?",
      ratings: {
        1: "None (No participation)",
        2: "Low (1-2 hours per week)",
        3: "Moderate (3-4 hours per week)",
        4: "Active (5-6 hours per week)",
        5: "Very Active (7+ hours per week)"
      }
    },
    bullying: {
      title: "Bullying Experience",
      description: "Have you experienced any form of bullying?",
      ratings: {
        1: "Never (No bullying experience)",
        2: "Rarely (Once or twice a term)",
        3: "Sometimes (Monthly incidents)",
        4: "Often (Weekly incidents)",
        5: "Frequently (Daily incidents)"
      }
    },
    teacher_student_relationship: {
      title: "Teacher-Student Relationship",
      description: "How would you rate your relationship with teachers?",
      ratings: {
        1: "Very Poor (No support or understanding)",
        2: "Poor (Minimal interaction and support)",
        3: "Fair (Basic interaction and support)",
        4: "Good (Regular positive interactions)",
        5: "Excellent (Strong support and guidance)"
      }
    },
    self_esteem: {
      title: "Self-Esteem Level",
      description: "How do you feel about yourself generally?",
      ratings: {
        1: "Very Low (Constant negative self-image)",
        2: "Low (Frequent self-doubt)",
        3: "Moderate (Mixed feelings)",
        4: "Good (Generally positive self-image)",
        5: "High (Strong confidence and self-worth)"
      }
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50 flex-col md:flex-row">
      <div className="md:block hidden">
        <DashboardSidebar />
      </div>
      <div className="flex-1 md:ml-64">
        <div className="py-8 px-2 sm:px-4 md:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            {/* Premium Feature Banner */}
            <div className="mb-8 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold">Try Our Premium Stress Assessment</h3>
                  <p className="mt-1 text-white/90">Get a more detailed analysis with our advanced model</p>
                </div>
                <Link 
                  to="/stress-predictor-pro"
                  className="mt-4 sm:mt-0 px-4 py-2 bg-white text-green-600 rounded-lg font-medium 
                           hover:bg-green-50 transition-all duration-200 
                           hover:shadow-md transform hover:scale-105"
                >
                  Try Premium →
                </Link>
              </div>
            </div>

            {/* Enhanced Header Section */}
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center p-2 bg-green-100 rounded-full mb-4">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Student Wellness Assessment</h1>
              <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
                Take a moment to assess your well-being. Your responses help us understand how to better support you.
              </p>
            </div>

            {/* Instructions Card */}
            <div className="bg-blue-50 rounded-xl p-4 sm:p-6 mb-8">
              <h3 className="text-lg sm:text-xl font-semibold text-blue-900 mb-4">How to Complete This Assessment</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-semibold">1</span>
                  </div>
                  <p className="text-blue-800">Take your time to consider each factor carefully</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-semibold">2</span>
                  </div>
                  <p className="text-blue-800">Move sliders based on your recent experiences</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-semibold">3</span>
                  </div>
                  <p className="text-blue-800">Hover over ratings to see detailed descriptions</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-semibold">4</span>
                  </div>
                  <p className="text-blue-800">Be honest - there are no right or wrong answers</p>
                </div>
              </div>
            </div>

            {/* Assessment Form */}
            <form onSubmit={handleSubmit}>
              <div className="space-y-6">
                {Object.entries(formData).map(([key, value]) => (
                  <div key={key} className="bg-white rounded-xl shadow-sm p-4 sm:p-6 hover:shadow-md transition-shadow">
                    <div className="mb-4">
                      <h3 className="text-lg sm:text-xl font-semibold text-gray-900">
                        {factorDescriptions[key].title}
                      </h3>
                      <p className="text-gray-600 mt-1">
                        {factorDescriptions[key].description}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 sm:gap-4">
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <label
                          key={rating}
                          className={`
                            relative flex flex-col items-center gap-2 p-3 sm:p-4 rounded-lg cursor-pointer
                            border-2 transition-all duration-200
                            ${value === rating 
                              ? 'border-green-500 bg-green-50' 
                              : 'border-gray-200 bg-white hover:bg-gray-50'
                            }
                          `}
                        >
                          <input
                            type="radio"
                            name={key}
                            value={rating}
                            checked={value === rating}
                            onChange={(e) => setFormData({
                              ...formData,
                              [key]: parseInt(e.target.value)
                            })}
                            className="sr-only"
                          />
                          <div className={`
                            w-6 h-6 rounded-full border-2 flex items-center justify-center
                            ${value === rating 
                              ? 'border-green-500 bg-green-500' 
                              : 'border-gray-300'
                            }
                          `}>
                            {value === rating && (
                              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            )}
                          </div>
                          <span className="font-medium text-base sm:text-lg">{rating}</span>
                          <span className="text-xs sm:text-sm text-gray-600 text-center">
                            {factorDescriptions[key].ratings[rating]}
                          </span>
                        </label>
                      ))}
                    </div>

                    <div className="mt-4 p-3 sm:p-4 bg-gray-50 rounded-lg">
                      <p className="text-xs sm:text-sm text-gray-600">
                        Current: <span className="font-medium">{factorDescriptions[key].ratings[value]}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Submit Button */}
              <div className="mt-8 flex justify-center">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-xl
                           hover:from-green-700 hover:to-green-600 transform hover:scale-105 transition-all
                           duration-200 shadow-md hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed
                           focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  {loading ? (
                    <div className="flex items-center">
                      <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                      </svg>
                      Analyzing your responses...
                    </div>
                  ) : 'Get Your Wellness Assessment'}
                </button>
              </div>
            </form>

            {/* Results Section */}
            {prediction && (
              <div className="bg-white shadow-lg rounded-2xl p-4 sm:p-8 mt-8 transform transition-all duration-500 ease-in-out">
                <h2 className="text-xl sm:text-2xl font-bold text-center mb-6">Your Stress Assessment Results</h2>
                
                <div className="flex justify-center mb-8">
                  <div className={`${getStressLevelColor(prediction.stress_level)} 
                    px-6 sm:px-8 py-3 sm:py-4 rounded-xl text-lg sm:text-xl font-medium shadow-sm`}>
                    {prediction.stress_level} Stress Level
                  </div>
                </div>

                {prediction.stress_level === 'High' && (
                  <div className="bg-red-50 border-l-4 border-red-400 p-4 sm:p-6 rounded-lg mb-6">
                    <h3 className="text-red-800 font-medium mb-3">Recommendations:</h3>
                    <ul className="space-y-2 text-red-700">
                      <li className="flex items-center">
                        <span className="mr-2">•</span>
                        Consider speaking with a school counselor or trusted teacher
                      </li>
                      <li className="flex items-center">
                        <span className="mr-2">•</span>
                        Practice stress-reduction techniques like deep breathing or meditation
                      </li>
                      <li className="flex items-center">
                        <span className="mr-2">•</span>
                        Maintain a regular sleep schedule and healthy lifestyle
                      </li>
                      <li className="flex items-center">
                        <span className="mr-2">•</span>
                        Join study groups or extracurricular activities you enjoy
                      </li>
                    </ul>
                  </div>
                )}

                {/* Detailed Analysis */}
                <div className="bg-gray-50 rounded-xl p-4 sm:p-6">
                  <h3 className="font-medium text-gray-900 mb-4">Detailed Analysis</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {prediction.input_values && Object.entries(prediction.input_values).map(([key, value]) => (
                      <div key={key} className="bg-white p-4 rounded-lg shadow-sm">
                        <p className="text-sm font-medium text-gray-700">
                          {key.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                        </p>
                        <div className="flex items-center mt-2">
                          <div className="flex-1 h-2 bg-gray-200 rounded-full">
                            <div 
                              className="h-full bg-green-500 rounded-full"
                              style={{ width: `${(value / 5) * 100}%` }}
                            />
                          </div>
                          <span className="ml-3 text-sm text-gray-600">{value}/5</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BasicStressPredictor;
