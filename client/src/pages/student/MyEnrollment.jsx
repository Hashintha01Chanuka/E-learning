import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../../context/AppContext';
import Loading from '../../components/students/Loading';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Link, useNavigate } from 'react-router-dom';
import DashboardSidebar from '../../components/students/DashboardSidebar';

const MyEnrollment = () => {
  const {
    enrolledCourses,
    userData,
    fetchUserEnrolledCourses,
    backendUrl,
    getToken,
    calculateNoOfLectures
  } = useContext(AppContext);

  const [progressArray, setProgressArray] = useState([]);
  const [activeTab, setActiveTab] = useState('inProgress');
  const [stats, setStats] = useState({
    totalCourses: 0,
    completed: 0,
    inProgress: 0,
    totalStudyHours: 0,
    totalQuizzes: 0,
    quizzesPassed: 0,
    lastLogin: null,
    activeDays: 0
  });

  const navigate = useNavigate();

  const getCourseProgress = async () => {
    try {
      const token = await getToken();
      const tempProgressArray = await Promise.all(
        enrolledCourses.map(async (course) => {
          const { data } = await axios.post(
            `${backendUrl}/api/user/get-course-progress`,
            { courseId: course._id },
            { headers: { Authorization: `Bearer ${token}` } }
          );
          const totalLectures = calculateNoOfLectures(course);
          const lectureCompleted = data.progressData?.lectureCompleted.length || 0;
          const completedQuizzes = data.progressData?.completedQuizzes || [];
          const progress = (lectureCompleted / (totalLectures || 1)) * 100;
          return {
            totalLectures,
            lectureCompleted,
            completedQuizzes,
            progress
          };
        })
      );
      setProgressArray(tempProgressArray);
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (userData) fetchUserEnrolledCourses();
  }, [userData]);

  useEffect(() => {
    if (enrolledCourses.length > 0) getCourseProgress();
  }, [enrolledCourses]);

  useEffect(() => {
    if (!enrolledCourses || progressArray.length === 0) return;

    let completed = 0,
      inProgress = 0,
      totalStudyMinutes = 0,
      totalQuizzes = 0,
      quizzesPassed = 0,
      activeDaysSet = new Set();

    enrolledCourses.forEach((course, idx) => {
      const progress = progressArray[idx];
      if (!progress) return;
      const percent = progress.progress;
      if (percent === 100) completed++;
      else if (percent > 0) inProgress++;

      course.courseContent?.forEach((chapter) =>
        chapter.chapterContent.forEach((lecture) => {
          totalStudyMinutes += Number(lecture.lectureDuration || 0);
        })
      );

      totalQuizzes += progress.completedQuizzes.length;
      quizzesPassed += progress.completedQuizzes.filter((q) => q.passed).length;

      if (course.enrolledDate) {
        activeDaysSet.add(new Date(course.enrolledDate).toDateString());
      }

      course.progress = percent;
    });

    // Fix: Use userData.lastLogin if available, else fallback to userData.updatedAt or userData.createdAt
    let lastLogin = null;
    if (userData?.lastLogin) {
      lastLogin = new Date(userData.lastLogin);
    } else if (userData?.updatedAt) {
      lastLogin = new Date(userData.updatedAt);
    } else if (userData?.createdAt) {
      lastLogin = new Date(userData.createdAt);
    }

    setStats({
      totalCourses: enrolledCourses.length,
      completed,
      inProgress,
      totalStudyHours: Math.round(totalStudyMinutes / 60),
      totalQuizzes,
      quizzesPassed,
      lastLogin,
      activeDays: activeDaysSet.size
    });
  }, [enrolledCourses, progressArray, userData]);

  const filteredCourses = {
    notStarted: enrolledCourses.filter((c) => c.progress === 0),
    inProgress: enrolledCourses.filter((c) => c.progress > 0 && c.progress < 100),
    completed: enrolledCourses.filter((c) => c.progress === 100)
  };

  if (!enrolledCourses) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <DashboardSidebar />
      <div className="md:pl-64 flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">My Dashboard</h1>
                <p className="mt-1 text-sm text-gray-500">Your learning summary at a glance</p>
              </div>
              <Link
                to="/course-list"
                className="inline-flex items-center justify-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors w-full sm:w-auto"
              >
                Explore Courses
              </Link>
            </div>
          </div>

          {/* Overview Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
            {[
              { title: 'Total Enrolled Courses', value: stats.totalCourses },
              { title: 'Completed Courses', value: stats.completed, color: 'text-green-700' },
              { title: 'In-Progress Courses', value: stats.inProgress, color: 'text-blue-700' },
              { title: 'Total Study Hours', value: stats.totalStudyHours, color: 'text-purple-700' },
              {
                title: 'Quizzes Attempted / Passed',
                value: `${stats.totalQuizzes} / ${stats.quizzesPassed}`,
                color: 'text-indigo-700'
              },
              {
                title: 'Last Login',
                value: stats.lastLogin ? stats.lastLogin.toLocaleDateString() : 'N/A'
              }
              // Removed Active Days card
            ].map((item, idx) => (
              <div key={idx} className="bg-white p-6 rounded-xl shadow-sm border flex flex-col justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">{item.title}</p>
                  <p className={`text-3xl font-bold ${item.color || 'text-gray-900'}`}>{item.value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="mb-4 flex space-x-4">
            {['inProgress', 'notStarted', 'completed'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-md text-sm font-medium ${
                  activeTab === tab
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {tab === 'inProgress' && 'In Progress'}
                {tab === 'notStarted' && 'Not Started'}
                {tab === 'completed' && 'Completed'}
              </button>
            ))}
          </div>

          {/* Course Cards */}
          <div className="grid gap-4">
            {filteredCourses[activeTab].length === 0 ? (
              <div className="text-center py-12 bg-white shadow-sm rounded-lg">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">
                  No courses {activeTab.replace(/([A-Z])/g, ' $1').toLowerCase()}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  {activeTab === 'notStarted'
                    ? 'Start learning by exploring these courses.'
                    : 'Check other categories or explore new courses.'}
                </p>
                <div className="mt-6">
                  <button
                    onClick={() => navigate('/course-list')}
                    className="inline-flex items-center px-4 py-2 text-white bg-green-600 hover:bg-green-700 rounded-md"
                  >
                    Browse Courses
                  </button>
                </div>
              </div>
            ) : (
              filteredCourses[activeTab].map((course) => (
                <div key={course._id} className="bg-white shadow-sm rounded-lg hover:shadow-md transition-shadow">
                  <div className="p-4 sm:p-6 flex gap-4">
                    <img
                      src={course.courseThumbnail}
                      alt={course.courseTitle}
                      className="h-32 w-48 object-cover rounded"
                    />
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-800">{course.courseTitle}</h3>
                      <p className="text-sm text-gray-500 mt-1">{course.educator?.name || 'Instructor'}</p>
                      <span
                        className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-medium ${
                          course.progress === 100
                            ? 'bg-green-100 text-green-800'
                            : course.progress > 0
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {course.progress === 100
                          ? 'Completed'
                          : course.progress > 0
                          ? `${Math.round(course.progress)}% Complete`
                          : 'Not Started'}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyEnrollment;
