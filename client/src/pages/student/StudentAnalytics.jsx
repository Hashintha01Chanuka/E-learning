import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Bar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
} from 'chart.js';
import LearningHeatmap from '../../components/students/LearningHeatmap';
import { AppContext } from '../../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import Loading from '../../components/students/Loading';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

const StudentAnalytics = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { backendUrl, getToken } = useContext(AppContext);
  const [performanceData, setPerformanceData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const token = await getToken();
        const { data } = await axios.get(
          `${backendUrl}/api/user/analytics/${courseId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (data.success) {
          setPerformanceData(data.data);
        } else {
          toast.error('Failed to load analytics');
        }
      } catch (error) {
        toast.error(error.response?.data?.message || 'Error loading analytics');
        navigate(`/course/${courseId}`);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalytics();
  }, [courseId]);

  const quizScoresData = {
    labels: performanceData?.quizzes.map(q => `${q.chapterTitle}: ${q.title}`) || [],
    datasets: [{
      label: 'Quiz Scores',
      data: performanceData?.quizzes.map(q => q.score) || [],
      backgroundColor: performanceData?.quizzes.map(q => 
        q.passed ? 'rgba(34, 197, 94, 0.6)' : 'rgba(239, 68, 68, 0.6)'
      ),
      borderColor: performanceData?.quizzes.map(q => 
        q.passed ? 'rgb(34, 197, 94)' : 'rgb(239, 68, 68)'
      ),
      borderWidth: 1
    }]
  };

  const learningProgressData = {
    labels: performanceData?.weeklyProgress.map(w => w.week) || [],
    datasets: [{
      label: 'Learning Progress',
      data: performanceData?.weeklyProgress.map(w => w.completionPercentage) || [],
      borderColor: 'rgb(59, 130, 246)',
      tension: 0.3,
      fill: false
    }]
  };

  // Add new chart data configuration
  const learningActivityData = {
    labels: ['Videos', 'Quizzes', 'Notes', 'Discussion', 'Resources'],
    datasets: [{
      label: 'Time Spent (hours)',
      data: performanceData?.activityBreakdown?.map(item => item.timeSpent) || [],
      backgroundColor: [
        'rgba(59, 130, 246, 0.6)', // blue
        'rgba(34, 197, 94, 0.6)',  // green
        'rgba(234, 179, 8, 0.6)',  // yellow
        'rgba(168, 85, 247, 0.6)', // purple
        'rgba(239, 68, 68, 0.6)'   // red
      ],
      borderColor: [
        'rgb(59, 130, 246)',
        'rgb(34, 197, 94)',
        'rgb(234, 179, 8)',
        'rgb(168, 85, 247)',
        'rgb(239, 68, 68)'
      ],
      borderWidth: 1
    }]
  };

  const learningActivityOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
      },
      title: {
        display: true,
        text: 'Learning Activity Distribution'
      }
    }
  };

  // Add state for activity chart range
  const [activityRange, setActivityRange] = useState(7); // 7 or 30

  // Prepare daily activity count for the last N days
  const getDailyActivityData = (range = 7) => {
    const activityMap = {};
    (performanceData?.activities || []).forEach(activity => {
      if (activity && activity.timestamp) {
        const dateObj = new Date(activity.timestamp);
        if (!isNaN(dateObj.getTime())) {
          const date = dateObj.toISOString().slice(0, 10);
          activityMap[date] = (activityMap[date] || 0) + 1;
        }
      }
    });

    const days = [];
    const counts = [];
    for (let i = range - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      days.push(d.toLocaleDateString());
      counts.push(activityMap[dateStr] || 0);
    }
    return { days, counts };
  };

  const dailyActivity = getDailyActivityData(activityRange);

  const dailyActivityChartData = {
    labels: dailyActivity.days,
    datasets: [{
      label: 'Activities per Day',
      data: dailyActivity.counts,
      borderColor: 'rgb(34,197,94)',
      backgroundColor: 'rgba(34,197,94,0.15)',
      tension: 0.3,
      fill: true,
      pointRadius: 4,
      pointBackgroundColor: 'rgb(34,197,94)'
    }]
  };

  const dailyActivityChartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: { display: true, text: `Your Daily Learning Activity (Last ${activityRange} Days)` }
    },
    scales: {
      x: { ticks: { maxTicksLimit: activityRange } },
      y: { beginAtZero: true, title: { display: true, text: 'Activity Count' } }
    }
  };

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Learning Analytics</h1>
          <button
            onClick={() => navigate(-1)} // Changed to go back to previous page
            className="px-4 py-2 text-sm bg-gray-100 rounded-lg hover:bg-gray-200"
          >
            Back to Course
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="text-gray-500 text-sm">Course Progress</h3>
            <p className="text-3xl font-bold text-gray-800 mt-2">
              {performanceData?.overallProgress || 0}%
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="text-gray-500 text-sm">Average Quiz Score</h3>
            <p className="text-3xl font-bold text-gray-800 mt-2">
              {performanceData?.averageQuizScore || 0}%
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="text-gray-500 text-sm">Learning Streak</h3>
            <p className="text-3xl font-bold text-gray-800 mt-2">
              {performanceData?.learningStreak || 0} days
            </p>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="text-lg font-semibold mb-4">Quiz Performance</h3>
            <Bar data={quizScoresData} />
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="text-lg font-semibold mb-4">Learning Progress</h3>
            <Line data={learningProgressData} />
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold">Daily Learning Activity</h3>
              <div className="flex gap-2">
                <button
                  className={`px-3 py-1 rounded text-xs font-medium border ${activityRange === 7 ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-700 border-gray-300'}`}
                  onClick={() => setActivityRange(7)}
                >
                  7 Days
                </button>
                <button
                  className={`px-3 py-1 rounded text-xs font-medium border ${activityRange === 30 ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-700 border-gray-300'}`}
                  onClick={() => setActivityRange(30)}
                >
                  30 Days
                </button>
              </div>
            </div>
            <Line 
              data={dailyActivityChartData}
              options={dailyActivityChartOptions}
            />
            <div className="mt-4 text-xs text-gray-500">
              See how many learning actions you performed each day. Today and previous days are shown for self-reflection.
            </div>
          </div>
        </div>

        {/* Learning Activity Section - Updated */}
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold">Learning Activity</h3>
            <div className="text-sm text-gray-500">
              Last active: {performanceData?.activitySummary?.lastActivity ? 
                new Date(performanceData.activitySummary.lastActivity).toLocaleDateString() : 
                'No activity yet'}
            </div>
          </div>

          {/* Activity Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="text-sm text-blue-600 font-medium">Lectures Completed</h4>
              <p className="text-2xl font-bold text-blue-800">
                {performanceData?.activitySummary?.totalLectures || 0}
              </p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <h4 className="text-sm text-green-600 font-medium">Quizzes Taken</h4>
              <p className="text-2xl font-bold text-green-800">
                {performanceData?.activitySummary?.completedQuizzes || 0}
              </p>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <h4 className="text-sm text-yellow-600 font-medium">Avg Quiz Score</h4>
              <p className="text-2xl font-bold text-yellow-800">
                {Math.round(performanceData?.activitySummary?.averageQuizScore || 0)}%
              </p>
            </div>
          </div>

          {/* Activity Timeline */}
          <div className="space-y-4">
            {performanceData?.activities?.map((activity, index) => (
              <div key={index} 
                   className={`flex items-center gap-4 p-3 rounded-lg
                     ${activity.type === 'quiz' ? 
                       activity.passed ? 'bg-green-50' : 'bg-red-50' : 
                       'bg-blue-50'}`}>
                <div className={`p-2 rounded-full
                  ${activity.type === 'quiz' ? 
                    activity.passed ? 'bg-green-100' : 'bg-red-100' : 
                    'bg-blue-100'}`}>
                  {activity.type === 'quiz' ? '📝' : '▶️'}
                </div>
                <div className="flex-1">
                  <p className="font-medium">
                    {activity.description}
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(activity.timestamp).toLocaleString()}
                  </p>
                </div>
                {activity.type === 'quiz' && (
                  <div className={`px-3 py-1 rounded-full text-sm font-medium
                    ${activity.passed ? 
                      'bg-green-100 text-green-800' : 
                      'bg-red-100 text-red-800'}`}>
                    {activity.score}%
                  </div>
                )}
              </div>
            ))}
            
            {(!performanceData?.activities || performanceData.activities.length === 0) && (
              <div className="text-center py-8 text-gray-500">
                No learning activity recorded yet
              </div>
            )}
          </div>
        </div>

        {/* Activity Heatmap */}
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h3 className="text-lg font-semibold mb-4">Learning Activity</h3>
          <LearningHeatmap activities={performanceData?.activities || []} />
        </div>

        {/* Quiz Results Section */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">Quiz Performance</h3>
          {performanceData?.quizzes.length > 0 ? (
            <>
              <Bar data={quizScoresData} />
              <div className="mt-6 space-y-4">
                <h4 className="font-medium text-gray-700">Recent Quiz Results</h4>
                <div className="grid gap-4">
                  {performanceData.quizzes.map((quiz, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{quiz.title}</p>
                        <p className="text-sm text-gray-500">{quiz.chapterTitle}</p>
                        <p className="text-xs text-gray-400">
                          {new Date(quiz.date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className={`text-lg font-bold ${
                          quiz.passed ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {quiz.score}%
                        </p>
                        <span className={`text-xs px-2 py-1 rounded ${
                          quiz.passed 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {quiz.passed ? 'Passed' : 'Failed'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No quiz attempts yet
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentAnalytics;
