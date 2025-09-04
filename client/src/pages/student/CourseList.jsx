import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../../context/AppContext';
import SearchBar from '../../components/students/SearchBar';
import { useParams } from 'react-router-dom';
import CoursesCard from '../../components/students/CourseCard';
import Footer from '../../components/students/Footer';
import { COURSE_CATEGORIES } from '../../constants/courseCategories';

const CourseList = () => {
  const { navigate, allCourses } = useContext(AppContext);
  const { input } = useParams();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSubCategory, setSelectedSubCategory] = useState('all');
  const [filteredCourses, setFilteredCourses] = useState([]);

  // Helper to get all unique main categories from allCourses
  const allMainCategories = React.useMemo(() => {
    if (!allCourses) return [];
    const set = new Set();
    allCourses.forEach(course => set.add(course.mainCategory));
    return Array.from(set);
  }, [allCourses]);

  // Helper to get all unique subcategories for the selected main category
  const allSubCategories = React.useMemo(() => {
    if (!allCourses || selectedCategory === 'all') return [];
    const set = new Set();
    allCourses.filter(course => course.mainCategory === selectedCategory)
      .forEach(course => set.add(course.subCategory));
    return Array.from(set);
  }, [allCourses, selectedCategory]);

  useEffect(() => {
    if (allCourses && allCourses.length > 0) {
      let filtered = [...allCourses];

      // Apply search filter
      if (input) {
        filtered = filtered.filter(course => 
          course.courseTitle.toLowerCase().includes(input.toLowerCase())
        );
      }

      // Apply category filters
      if (selectedCategory !== 'all') {
        filtered = filtered.filter(course => course.mainCategory === selectedCategory);
        if (selectedSubCategory !== 'all') {
          filtered = filtered.filter(course => course.subCategory === selectedSubCategory);
        }
      }

      setFilteredCourses(filtered);
    }
  }, [allCourses, input, selectedCategory, selectedSubCategory]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Explore Courses</h1>
                <p className="text-sm text-gray-500 mt-1">
                  Discover top courses from expert instructors
                </p>
              </div>
              <SearchBar data={input} />
            </div>

            {/* Category Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setSelectedSubCategory('all');
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="all">All Categories</option>
                {allMainCategories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>

              {selectedCategory !== 'all' && (
                <select
                  value={selectedSubCategory}
                  onChange={(e) => setSelectedSubCategory(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="all">All {selectedCategory} Courses</option>
                  {allSubCategories.map(sub => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Course Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {filteredCourses.length === 0 ? (
          <div className="text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No courses found</h3>
            <p className="mt-1 text-sm text-gray-500">
              Try adjusting your search or filter criteria
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {selectedCategory === 'all' ? (
              // Group courses by main category
              <>
                {allMainCategories.map(category => {
                const categoryCourses = filteredCourses.filter(course => 
                  course.mainCategory === category
                );
                if (categoryCourses.length === 0) return null;
                return (
                  <div key={category}>
                    <h2 className="text-xl font-semibold text-gray-900 mb-6">{category}</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {categoryCourses.map(course => (
                        <CoursesCard key={course._id} course={course} />
                      ))}
                    </div>
                  </div>
                );
                })}
              </>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredCourses.map(course => (
                  <CoursesCard key={course._id} course={course} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default CourseList;
