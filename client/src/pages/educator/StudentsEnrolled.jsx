import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import { assets } from '../../assets/assets';
import Loading from '../../components/students/Loading';
import axios from 'axios';
import { toast } from 'react-toastify';

const RECENT_ENROLLMENTS_COUNT = 10;

const StudentsEnrolled = () => {
  const [enrolledStudents, setEnrolledStudents] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('all');
  const { backendUrl, getToken } = useContext(AppContext)
  // Sorting state for summary table
  const [sortBy, setSortBy] = useState('course'); // 'course' or 'count'
  const [sortOrder, setSortOrder] = useState('desc'); // 'asc' or 'desc'
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalCourse, setModalCourse] = useState(null);
  const [modalStudents, setModalStudents] = useState([]);

  const fetchEnrolledStudents = async () => {
    try {
      const token = await getToken();
      const { data } = await axios.get(backendUrl + '/api/educator/enrolled-students', { headers: { Authorization: `Bearer ${token}` } });
      if (data.success) {
        setEnrolledStudents(data.enrolledStudents.reverse())
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }
  useEffect(() => {
    fetchEnrolledStudents()
  },[])

  const filteredStudents = enrolledStudents?.filter(student => {
    // Add null checks
    if (!student || !student.student || !student.student.name || !student.courseTitle) {
      return false;
    }
    const matchesSearch = (
      student.student.name.toLowerCase().includes(searchTerm?.toLowerCase() || '') ||
      student.courseTitle.toLowerCase().includes(searchTerm?.toLowerCase() || '')
    );
    const matchesCourse = selectedCourse === 'all' || student.courseTitle === selectedCourse;
    return matchesSearch && matchesCourse;
  });

  const calculateStats = () => {
    if (!enrolledStudents || !Array.isArray(enrolledStudents)) {
      return {
        totalStudents: 0,
        activeCourses: 0,
        thisMonth: 0,
        averageProgress: 0
      };
    }
    const stats = {
      totalStudents: enrolledStudents.length,
      activeCourses: [...new Set(enrolledStudents.map(item => item.courseTitle))].length,
      thisMonth: enrolledStudents.filter(s => 
        new Date(s.purchaseDate).getMonth() === new Date().getMonth()
      ).length,
      averageProgress: enrolledStudents.reduce((acc, curr) => acc + (curr.progress || 0), 0) / enrolledStudents.length
    };
    return stats;
  };

  const courses = enrolledStudents ? [...new Set(enrolledStudents.map(item => item.courseTitle))] : [];

  // Course summary: { [courseTitle]: [students] }
  const courseSummary = React.useMemo(() => {
    if (!enrolledStudents) return {};
    return enrolledStudents.reduce((acc, curr) => {
      if (!acc[curr.courseTitle]) acc[curr.courseTitle] = [];
      acc[curr.courseTitle].push(curr);
      return acc;
    }, {});
  }, [enrolledStudents]);

  // Sorted summary array
  const sortedSummary = React.useMemo(() => {
    const arr = Object.entries(courseSummary).map(([course, students]) => ({
      course,
      count: students.length,
      students
    }));
    if (sortBy === 'course') {
      arr.sort((a, b) => sortOrder === 'asc' ? a.course.localeCompare(b.course) : b.course.localeCompare(a.course));
    } else {
      arr.sort((a, b) => sortOrder === 'asc' ? a.count - b.count : b.count - a.count);
    }
    return arr;
  }, [courseSummary, sortBy, sortOrder]);

  // Export CSV
  const handleExportCSV = () => {
    const header = 'Course,Number of Students\n';
    const rows = sortedSummary.map(row => `${JSON.stringify(row.course)},${row.count}`).join('\n');
    const csv = header + rows;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'course_enrollment_summary.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Open modal for course details
  const openModal = (course, students) => {
    setModalCourse(course);
    setModalStudents(students);
    setModalOpen(true);
  };
  const closeModal = () => {
    setModalOpen(false);
    setModalCourse(null);
    setModalStudents([]);
  };

  return enrolledStudents ? (
    <div className="min-h-screen bg-gray-50/50">
      {/* Header with Stats */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-2xl font-bold text-gray-900">Student Enrollments</h1>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <p className="text-sm text-gray-500">Total Students</p>
              <p className="text-2xl font-bold text-gray-900">{calculateStats().totalStudents}</p>
            </div>
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <p className="text-sm text-gray-500">Active Courses</p>
              <p className="text-2xl font-bold text-green-600">{calculateStats().activeCourses}</p>
            </div>
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <p className="text-sm text-gray-500">This Month</p>
              <p className="text-2xl font-bold text-blue-600">{calculateStats().thisMonth}</p>
            </div>
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <p className="text-sm text-gray-500">Average Progress</p>
              <p className="text-2xl font-bold text-purple-600">{Math.round(calculateStats().averageProgress)}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Enrollments Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <h2 className="text-lg font-semibold mb-4">Recent Enrollments (Last {RECENT_ENROLLMENTS_COUNT})</h2>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
          <div className="divide-y divide-gray-200">
            {enrolledStudents.slice(0, RECENT_ENROLLMENTS_COUNT).map((item, index) => (
              <div key={index} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  <img
                    src={item.student.image || assets.avatar}
                    alt=""
                    className="w-10 h-10 rounded-full object-cover border-2 border-gray-100"
                  />
                  <div>
                    <h3 className="font-medium text-gray-900">{item.student.name}</h3>
                    <div className="text-sm text-gray-500">
                      <p>{item.student.email}</p>
                      <p className="inline-block mr-2">{item.courseTitle}</p>
                      <span className="inline-block">Enrolled: {new Date(item.purchaseDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Course Enrollment Summary Table */}
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold">Enrollment Count by Course</h2>
          <button
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
            onClick={handleExportCSV}
          >
            Export CSV
          </button>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer select-none"
                  onClick={() => {
                    if (sortBy === 'course') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                    else { setSortBy('course'); setSortOrder('asc'); }
                  }}
                >
                  Course {sortBy === 'course' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
                </th>
                <th
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer select-none"
                  onClick={() => {
                    if (sortBy === 'count') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                    else { setSortBy('count'); setSortOrder('desc'); }
                  }}
                >
                  Number of Students {sortBy === 'count' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sortedSummary.map(row => (
                <tr key={row.course}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{row.course}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{row.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  ) : <Loading />;
};

export default StudentsEnrolled;
