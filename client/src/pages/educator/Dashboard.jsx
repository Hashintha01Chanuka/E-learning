import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../../context/AppContext';
import { assets } from '../../assets/assets';
import Loading from '../../components/students/Loading';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';
import { Line } from 'react-chartjs-2';

const Dashboard = () => {
  const { currency, backendUrl, isEducator, getToken, userData } = useContext(AppContext);
  const [dashboardData, setDashboardData] = useState(null);
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: []
  });

  const fetchDashboardData = async () => {
    try {
      const token = await getToken();

      const { data } = await axios.get(backendUrl + '/api/educator/dashboard', { headers: { Authorization: `Bearer ${token}` } });

      if (data.success) {
        setDashboardData(data.dashboardData)
      } else {
        toast.error(data.message)
      }  
    } catch (error) {
      toast.error(error.message)
    }
  }

  useEffect(() => {
    if (isEducator) {
      fetchDashboardData()
    }
  },[isEducator])

  return dashboardData ? (
    <div className="w-full flex flex-col items-center md:block md:pl-0 pl-0 !pl-0">
      {/* Welcome Banner - Responsive */}
      <div className="w-full max-w-3xl md:max-w-none flex flex-col items-center md:items-stretch">
        <div className="bg-gradient-to-r from-white to-green-50 rounded-2xl p-4 sm:p-8 shadow-sm border border-gray-100 mb-4 sm:mb-0 w-full">
          <h1 className="text-lg sm:text-2xl md:text-3xl font-bold text-gray-900">
            Welcome back, {userData?.name}
          </h1>
          <p className="mt-2 text-xs sm:text-sm md:text-base text-gray-600">Here's what's happening with your courses today.</p>
        </div>

        {/* Stats Grid - Responsive */}
        <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 lg:gap-8 mt-4 sm:mt-8 w-full">
          <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 border border-gray-100">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="p-2 sm:p-3 bg-green-100 rounded-lg">
                <img src={assets.patients_icon} alt="students" className="w-7 h-7 sm:w-8 sm:h-8" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold text-gray-800">
                  {dashboardData.enrolledStudentsData.length}
                </p>
                <p className="text-xs sm:text-sm text-gray-600">Total Students</p>
              </div>
            </div>
            <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t">
              <p className="text-xs sm:text-sm text-green-600 hover:text-green-700">
                Wow Good job! You have {dashboardData.enrolledStudentsData.length} students enrolled in your courses.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 border border-gray-100">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="p-2 sm:p-3 bg-blue-100 rounded-lg">
                <img src={assets.appointments_icon} alt="courses" className="w-7 h-7 sm:w-8 sm:h-8" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold text-gray-800">
                  {dashboardData.totalCourses}
                </p>
                <p className="text-xs sm:text-sm text-gray-600">Active Courses</p>
              </div>
            </div>
            <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t">
              <Link to="/educator/my-course" className="text-xs sm:text-sm text-blue-600 hover:text-blue-700">
                Manage courses →
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 border border-gray-100">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="p-2 sm:p-3 bg-yellow-100 rounded-lg">
                <img src={assets.earning_icon} alt="earnings" className="w-7 h-7 sm:w-8 sm:h-8" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold text-gray-800">
                  {currency} {dashboardData.totalEarnings.toFixed(2)}
                </p>
                <p className="text-xs sm:text-sm text-gray-600">Total Earnings</p>
              </div>
            </div>
            <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t">
              <span className="text-xs sm:text-sm text-gray-600">
                Last updated: {new Date().toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        {/* Activity Section - Responsive */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-6 lg:gap-8 mt-4 sm:mt-8 w-full">
          {/* Recent Enrollments - Responsive */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-4 lg:mb-0">
            <div className="p-4 sm:p-6 border-b border-gray-100">
              <h2 className="text-base sm:text-lg font-semibold text-gray-800">Recent Enrollments</h2>
            </div>
            <div className="divide-y max-h-[400px] overflow-y-auto">
              {dashboardData.enrolledStudentsData.slice(0, 5).map((item, index) => (
                <div key={index} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                    <img 
                      src={item.student.imageUrl || item.student.image || assets.avatar}
                      alt="Student"
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{item.student.name}</p>
                      <p className="text-xs sm:text-sm text-gray-500 truncate">{item.courseTitle}</p>
                    </div>
                    <div className="text-xs text-gray-500">
                      {item.purchaseDate
                        ? new Date(item.purchaseDate).toLocaleDateString()
                        : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions - Responsive */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6">
            <h2 className="text-base sm:text-lg font-semibold text-gray-800 mb-3 sm:mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <Link
                to="/educator/add-course"
                className="flex flex-col items-center p-3 sm:p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <img src={assets.add_icon} alt="Add Course" className="w-7 h-7 sm:w-8 sm:h-8 mb-1 sm:mb-2" />
                <span className="text-xs sm:text-sm font-medium text-gray-700">Add New Course</span>
              </Link>
              <Link
                to="/educator/my-course"
                className="flex flex-col items-center p-3 sm:p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <img src={assets.my_course_icon} alt="Manage Courses" className="w-7 h-7 sm:w-8 sm:h-8 mb-1 sm:mb-2" />
                <span className="text-xs sm:text-sm font-medium text-gray-700">Manage Courses</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  ) : <Loading />;
};

export default Dashboard;

