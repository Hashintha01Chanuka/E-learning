import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../../../client/src/context/AppContext";
import { assets, dummyDashboardData } from "../../../client/src/assets/assets";
import Loading from "../../../client/src/components/students/Loading";
import axios from "axios";
import { toast } from "react-toastify";

const Dashboard = () => {
  const { currency, backendUrl, isEducator, getAdminToken } = useContext(AppContext);
  const [dashboardData, setDashboardData] = useState(null);

  const fetchDashboardData = async () => {
    try {
      const token = await getAdminToken();

      const { data } = await axios.get(backendUrl + "/api/admin/dashboard", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (data.success) {
        setDashboardData(data.dashboardData);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (isEducator) {
      fetchDashboardData();
    }
  }, [isEducator]);

  return dashboardData ? (
    <div className="container-fluid section-padding">
      <div className="space-y-6 sm:space-y-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Stats Cards */}
          <div className="bg-white p-4 sm:p-6 rounded-xl shadow-md border border-gray-200">
            <div className="flex items-center gap-4">
              <div className="p-2 sm:p-3 bg-green-100 rounded-full">
                <img
                  src={assets.patients_icon}
                  alt="enrollments"
                  className="w-6 sm:w-8 h-6 sm:h-8"
                />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold text-gray-800">
                  {dashboardData.enrolledStudentsData.length}
                </p>
                <p className="text-sm sm:text-base text-gray-600">
                  Total Enrollments
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 sm:p-6 rounded-xl shadow-md border border-gray-200">
            <div className="flex items-center gap-4">
              <div className="p-2 sm:p-3 bg-blue-100 rounded-full">
                <img
                  src={assets.appointments_icon}
                  alt="courses"
                  className="w-6 sm:w-8 h-6 sm:h-8"
                />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold text-gray-800">
                  {dashboardData.totalCourses}
                </p>
                <p className="text-sm sm:text-base text-gray-600">
                  Total Courses
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 sm:p-6 rounded-xl shadow-md border border-gray-200">
            <div className="flex items-center gap-4">
              <div className="p-2 sm:p-3 bg-yellow-100 rounded-full">
                <img
                  src={assets.earning_icon}
                  alt="earnings"
                  className="w-6 sm:w-8 h-6 sm:h-8"
                />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold text-gray-800">
                  {currency} {dashboardData.totalEarnings}
                </p>
                <p className="text-sm sm:text-base text-gray-600">
                  Total Earnings
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Enrollments Table */}
        <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-gray-200">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
              Latest Enrollments
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    #
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Course
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {dashboardData.enrolledStudentsData.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {index + 1}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {item.student.name}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {item.courseTitle}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  ) : (
    <Loading />
  );
};

export default Dashboard;
