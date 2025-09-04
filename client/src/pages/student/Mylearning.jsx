import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../../context/AppContext';
import { Line } from 'rc-progress';
import Loading from '../../components/students/Loading';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';
import DashboardSidebar from '../../components/students/DashboardSidebar';

const Mylearning = () => {
  const {
    enrolledCourses,
    calculateCourseDuration,
    navigate,
    userData,
    fetchUserEnrolledCourses,
    backendUrl,
    getToken,
    calculateNoOfLectures
  } = useContext(AppContext);

  const [progressArray, setProgressArray] = useState([]);
  const [activeTab, setActiveTab] = useState('inProgress');

  const [filteredCourses, setFilteredCourses] = useState({
    inProgress: [],
    completed: [],
  });

  // Fetch progress for each enrolled course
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
          const lectureCompleted = data.progressData ? data.progressData.lectureCompleted.length : 0;

          return { totalLectures, lectureCompleted };
        })
      );

      setProgressArray(tempProgressArray);
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (userData) {
      fetchUserEnrolledCourses();
    }
  }, [userData]);

  useEffect(() => {
    if (enrolledCourses.length > 0) {
      getCourseProgress();
    }
  }, [enrolledCourses]);

  useEffect(() => {
    if (enrolledCourses && progressArray.length > 0) {
      const categorized = enrolledCourses.reduce((acc, course, index) => {
        const progress = progressArray[index];
        if (!progress) return acc;

        // Prevent division by zero and over-100% progress
        let completion = 0;
        if (progress.totalLectures > 0) {
          completion = Math.min((progress.lectureCompleted / progress.totalLectures) * 100, 100);
        }

        if (completion === 100) {
          acc.completed.push({ ...course, progress: completion });
        } else {
          acc.inProgress.push({ ...course, progress: completion });
        }

        return acc;
      }, {
        inProgress: [],
        completed: [],
      });

      setFilteredCourses(categorized);
    }
  }, [enrolledCourses, progressArray]);

  if (!enrolledCourses) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <DashboardSidebar />
      <div className="md:pl-64 flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">My Learning</h1>
                <p className="mt-1 text-sm text-gray-500">
                  Track your learning progress and manage your courses
                </p>
              </div>
              <Link to="/course-list" className="inline-flex items-center justify-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors w-full sm:w-auto">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                Explore Courses
              </Link>
            </div>
          </div>

          {/* Tabs: In Progress, Completed */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="border-b border-gray-200 overflow-x-auto">
              <nav className="flex min-w-full" aria-label="Tabs">
                {['inProgress', 'completed'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`
                      ${activeTab === tab ? 'border-green-500 text-green-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}
                      whitespace-nowrap pb-3 px-1 border-b-2 font-medium pl-3 py-2 m-2
                    `}
                  >
                    {tab === 'inProgress' ? 'In Progress' : 'Completed'}
                  </button>
                ))}
              </nav>
            </div>

            {/* Course Cards */}
            <div className="p-4 sm:p-6">
              <div className="space-y-4">
                {filteredCourses[activeTab].length === 0 ? (
                  <div className="text-center py-12 bg-white rounded-lg shadow-sm">
                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No courses {activeTab.replace(/([A-Z])/g, ' $1').toLowerCase()}</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Check other categories or explore new courses.
                    </p>
                    <div className="mt-6">
                      <button
                        onClick={() => navigate('/course-list')}
                        className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                      >
                        Browse Courses
                      </button>
                    </div>
                  </div>
                ) : (
                  filteredCourses[activeTab].map(course => (
                    <div key={course._id} className="bg-white shadow-sm rounded-lg hover:shadow-md transition-shadow">
                      <div className="p-4 sm:p-6">
                        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                          <div className="flex-shrink-0">
                            <img src={course.courseThumbnail} alt={course.courseTitle} className="h-32 w-full sm:w-48 object-cover rounded" />
                          </div>

                          <div className="flex-1 space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                              <div>
                                <h3 className="text-lg font-medium text-gray-900">{course.courseTitle}</h3>
                                <div className="mt-1 flex items-center text-sm text-gray-500">
                                  <svg className="mr-1.5 h-5 w-5 flex-shrink-0 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
                                  </svg>
                                  {course.educator?.name || 'Instructor'}
                                </div>
                              </div>
                              <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                                course.progress === 100 ? 'bg-green-100 text-green-800' :
                                course.progress > 0 ? 'bg-blue-100 text-blue-800' :
                                'bg-gray-100 text-gray-800'
                              }`}>
                                {
                                  course.progress === 100 ? 'Completed' :
                                  `${Math.round(course.progress)}% Complete`
                                }
                              </span>
                            </div>

                            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                              <div className="w-full sm:w-48">
                                <Line
                                  percent={course.progress}
                                  strokeWidth={2}
                                  strokeColor="#16a34a"
                                  trailWidth={2}
                                  className="rounded-full"
                                />
                              </div>
                              <button
                                onClick={() => navigate(`/player/${course._id}`)}
                                className="w-full sm:w-auto inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                              >
                                {
                                  course.progress === 100 ? 'Review Course' : 'Continue Learning'
                                }
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Mylearning;
