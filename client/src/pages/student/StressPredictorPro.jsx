import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import StressReliefGames from '../../components/students/StressReliefGames';
import DashboardSidebar from '../../components/students/DashboardSidebar';

const StressPredictorPro = () => {
  // Update initial state to match model's expected order
  const [formData, setFormData] = useState({
    blood_pressure: 3,
    self_esteem: 3,
    peer_pressure: 3,
    bullying: 1,
    safety: 3,
    anxiety_level: 3,
    teacher_student_relationship: 3,
    basic_needs: 3,
    living_conditions: 3,
    academic_performance: 3
  });

  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  const factorDescriptions = {
    blood_pressure: {
      title: "Blood Pressure Level",
      description: "Rate your blood pressure based on recent measurements",
      ratings: {
        1: "Very Low (< 90/60 mmHg)",
        2: "Low Normal (90/60 - 110/70 mmHg)",
        3: "Normal (110/70 - 120/80 mmHg)",
        4: "Pre-High (120/80 - 140/90 mmHg)",
        5: "High (> 140/90 mmHg)"
      }
    },
    self_esteem: {
      title: "Self Esteem",
      description: "How do you feel about yourself generally?",
      ratings: {
        1: "Very Low (Constant negative self-image)",
        2: "Low (Frequent self-doubt)",
        3: "Moderate (Mixed feelings)",
        4: "Good (Generally positive self-image)",
        5: "High (Strong confidence and self-worth)"
      }
    },
    peer_pressure: {
      title: "Peer Pressure",
      description: "How much pressure do you feel from your peers?",
      ratings: {
        1: "None (No pressure at all)",
        2: "Mild (Occasional pressure)",
        3: "Moderate (Regular pressure)",
        4: "High (Frequent pressure)",
        5: "Severe (Constant pressure)"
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
    safety: {
      title: "Safety at School",
      description: "How safe do you feel in your school environment?",
      ratings: {
        1: "Very Unsafe (Constant fear)",
        2: "Somewhat Unsafe (Regular concerns)",
        3: "Neutral (Occasional concerns)",
        4: "Mostly Safe (Minor concerns)",
        5: "Very Safe (No concerns)"
      }
    },
    anxiety_level: {
      title: "Anxiety Level",
      description: "How frequently do you experience anxiety?",
      ratings: {
        1: "Rarely or Never",
        2: "Occasional Mild Anxiety",
        3: "Regular Moderate Anxiety",
        4: "Frequent Strong Anxiety",
        5: "Constant Severe Anxiety"
      }
    },
    teacher_student_relationship: {
      title: "Teacher-Student Relationship",
      description: "How would you rate your relationship with teachers?",
      ratings: {
        1: "Very Poor (No support)",
        2: "Poor (Minimal support)",
        3: "Fair (Basic support)",
        4: "Good (Regular support)",
        5: "Excellent (Strong support)"
      }
    },
    basic_needs: {
      title: "Basic Needs",
      description: "Are your basic needs (food, shelter, supplies) being met?",
      ratings: {
        1: "Severely Lacking",
        2: "Partially Met",
        3: "Adequately Met",
        4: "Well Met",
        5: "Fully Met"
      }
    },
    living_conditions: {
      title: "Living Conditions",
      description: "Rate your current living environment",
      ratings: {
        1: "Very Poor (Unsafe/Unstable)",
        2: "Poor (Basic needs barely met)",
        3: "Adequate (Basic needs met)",
        4: "Good (Comfortable)",
        5: "Excellent (Very comfortable)"
      }
    },
    academic_performance: {
      title: "Academic Performance",
      description: "How well are you performing academically?",
      ratings: {
        1: "Failing (Below 40%)",
        2: "Poor (40-60%)",
        3: "Average (60-75%)",
        4: "Good (75-90%)",
        5: "Excellent (Above 90%)"
      }
    }
  };

  const getStressLevelColor = (level) => {
    switch(level) {
      case 'Low': return 'bg-purple-100 text-purple-800';
      case 'Medium': return 'bg-amber-100 text-amber-800';
      case 'High': return 'bg-rose-100 text-rose-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Ensure data is sent in correct order
      const orderedData = {
        blood_pressure: parseInt(formData.blood_pressure),
        self_esteem: parseInt(formData.self_esteem),
        peer_pressure: parseInt(formData.peer_pressure),
        bullying: parseInt(formData.bullying),
        safety: parseInt(formData.safety),
        anxiety_level: parseInt(formData.anxiety_level),
        teacher_student_relationship: parseInt(formData.teacher_student_relationship),
        basic_needs: parseInt(formData.basic_needs),
        living_conditions: parseInt(formData.living_conditions),
        academic_performance: parseInt(formData.academic_performance)
      };

      const response = await axios.post(
        'http://localhost:8000/predict-stress-premium',
        orderedData,
        {
          headers: { 'Content-Type': 'application/json' }
        }
      );

      setPrediction(response.data);
    } catch (error) {
      toast.error('Failed to get prediction');
    } finally {
      setLoading(false);
    }
  };

  const getRecommendations = (stressLevel) => {
    // Handle null/undefined stress level
    if (!stressLevel) return {
      color: 'bg-gray-50 border-l-4 border-gray-400',
      textColor: 'text-gray-800',
      title: 'Loading...',
      items: []
    };

    // Convert to title case to handle any case inconsistencies
    const level = stressLevel.charAt(0).toUpperCase() + stressLevel.slice(1).toLowerCase();
    
    switch(level) {
      case 'Low':
        return {
          color: 'bg-green-50 border-l-4 border-green-400',
          textColor: 'text-green-800',
          title: 'Maintain Your Well-being',
          items: [
            'Continue your healthy daily routines',
            'Practice regular exercise and mindfulness',
            'Maintain good sleep habits',
            'Stay connected with friends and family',
            'Set new personal growth goals'
          ]
        };
      case 'Medium':
        return {
          color: 'bg-amber-50 border-l-4 border-amber-400',
          textColor: 'text-amber-800',
          title: 'Stress Management Tips',
          items: [
            'Try deep breathing exercises daily',
            'Take regular study breaks',
            'Talk to someone you trust about your concerns',
            'Create a balanced schedule',
            'Consider joining study groups'
          ]
        };
      case 'High':
        return {
          color: 'bg-red-50 border-l-4 border-red-400',
          textColor: 'text-red-800',
          title: 'Important Actions to Take',
          items: [
            'Schedule an appointment with a counselor',
            'Practice immediate stress-relief techniques',
            'Adjust your academic workload if possible',
            'Prioritize sleep and rest',
            'Reach out to teachers or advisors for support'
          ]
        };
      default:
        return {
          color: 'bg-gray-50 border-l-4 border-gray-400',
          textColor: 'text-gray-800',
          title: 'Assessment Complete',
          items: []
        };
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
            {/* Premium Header */}
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center p-3 bg-green-100 rounded-full mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Premium Stress Assessment</h1>
              <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
                Get a comprehensive analysis of your stress levels using our advanced assessment model
              </p>
            </div>

            {/* Assessment Form */}
            <form onSubmit={handleSubmit}>
              <div className="space-y-6">
                {Object.entries(formData).map(([key, value]) => (
                  <div key={key} className="bg-white/80 backdrop-blur-sm rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-4 sm:p-6 border border-gradient-to-r from-green-100 to-blue-100">
                    <div className="mb-4">
                      <h3 className="text-lg sm:text-xl font-semibold text-gray-900">
                        {factorDescriptions[key]?.title || key.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                      </h3>
                      <p className="text-gray-600 mt-1">
                        {factorDescriptions[key]?.description || 'Rate your level from 1 to 5'}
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
                              : 'border-gray-200 bg-white/80 hover:bg-gray-50/80'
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
                            {factorDescriptions[key]?.ratings[rating]}
                          </span>
                        </label>
                      ))}
                    </div>

                    <div className="mt-4 p-3 sm:p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg">
                      <p className="text-xs sm:text-sm text-gray-600">
                        Current: <span className="font-medium">{factorDescriptions[key]?.ratings[value]}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex justify-center">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-xl
                           hover:from-green-700 hover:to-green-600 transform hover:scale-105 transition-all
                           duration-200 shadow-md hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="flex items-center">
                      <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                      </svg>
                      Processing Advanced Analysis...
                    </div>
                  ) : 'Get Premium Assessment'}
                </button>
              </div>
            </form>

            {/* Results Section */}
            {prediction && (
              <div className="bg-white shadow-lg rounded-2xl p-4 sm:p-8 mt-8 border border-green-100">
                <h2 className="text-xl sm:text-2xl font-bold text-center mb-6">Your Premium Stress Analysis</h2>
                
                <div className="flex justify-center mb-8">
                  <div className={`${getStressLevelColor(prediction.stress_level)} 
                    px-6 sm:px-8 py-3 sm:py-4 rounded-xl text-lg sm:text-xl font-medium shadow-sm border border-current`}>
                    {prediction.stress_level} Stress Level
                  </div>
                </div>

                {/* Recommendations Section */}
                {prediction.stress_level && (
                  <div className={`${getRecommendations(prediction.stress_level)?.color || ''} p-4 sm:p-6 rounded-lg mb-6`}>
                    <h3 className={`${getRecommendations(prediction.stress_level)?.textColor || ''} font-medium mb-3`}>
                      {getRecommendations(prediction.stress_level)?.title || 'Assessment Complete'}
                    </h3>
                    <ul className={`space-y-2 ${getRecommendations(prediction.stress_level).textColor}`}>
                      {getRecommendations(prediction.stress_level).items.map((item, index) => (
                        <li key={index} className="flex items-center">
                          <span className="mr-2">•</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Mini Games Section for High Stress */}
                {prediction.stress_level === 'High' && (
                  <div className="mt-8">
                    <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-4">
                      Stress Relief Activities
                    </h3>
                    <StressReliefGames />
                  </div>
                )}

                {/* Detailed Analysis */}
                <div className="bg-green-50 rounded-xl p-4 sm:p-6">
                  <h3 className="font-medium text-gray-900 mb-4">Comprehensive Analysis</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {prediction.input_values && Object.entries(prediction.input_values).map(([key, value]) => (
                      <div key={key} className="bg-white p-4 rounded-lg shadow-sm">
                        <p className="text-sm font-medium text-gray-700">
                          {key.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                        </p>
                        <div className="flex items-center mt-2">
                          <div className="flex-1 h-2 bg-green-100 rounded-full">
                            <div 
                              className="h-full bg-green-600 rounded-full"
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

export default StressPredictorPro;
