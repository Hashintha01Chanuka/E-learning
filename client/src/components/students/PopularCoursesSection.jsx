import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../../context/AppContext';
import CourseCard from './CourseCard';
import axios from 'axios';

const PopularCoursesSection = () => {
  const { backendUrl } = useContext(AppContext);
  const [popularCourses, setPopularCourses] = useState([]);

  useEffect(() => {
    const fetchPopular = async () => {
      try {
        const { data } = await axios.get(`${backendUrl}/api/course/popular`);
        if (data.success) {
          setPopularCourses(data.courses);
        }
      } catch {
        setPopularCourses([]);
      }
    };
    fetchPopular();
  }, [backendUrl]);

  if (!Array.isArray(popularCourses) || popularCourses.length === 0) {
    return null;
  }

  return (
    <section className="py-16 md:px-40 px-8">
      <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 text-center mb-4">Popular Courses</h2>
      <p className="text-sm md:text-base text-gray-600 mt-3 text-center mb-8">
        Check out our most popular courses, loved by hundreds of learners.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {popularCourses.map(course => (
          <CourseCard key={course._id} course={course} />
        ))}
      </div>
    </section>
  );
};

export default PopularCoursesSection;
