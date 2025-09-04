import React, { useContext } from "react";
import { Link } from "react-router-dom";
import { AppContext } from "../../context/AppContext";
import CourseCard from "./CourseCard";

const CourseSection = () => {
  const { allCourses } = useContext(AppContext);

  // More comprehensive null checks
  if (!Array.isArray(allCourses)) {
    return (
      <div className="py-16 md:px-40 px-8">
        <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 text-center mb-4">
          Learn from the Best
        </h2>
        <p className="text-gray-600 mt-3">Loading courses...</p>
      </div>
    );
  }

  // Filter out invalid courses
  const validCourses = allCourses.filter(
    (course) =>
      course &&
      typeof course === "object" &&
      course._id &&
      course.status === "approved" &&
      course.isPublished === true
  );

  if (validCourses.length === 0) {
    return (
      <div className="py-16 md:px-40 px-8">
        <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 text-center mb-4">
          Learn from the Best
        </h2>
        <p className="text-gray-600 mt-3">
          No courses available at the moment.
        </p>
      </div>
    );
  }

  return (
    <div className="py-16 md:px-40 px-8">
      <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 text-center mb-4">
        Learn from the Best
      </h2>
      <p className="text-sm md:text-base text-gray-600 mt-3 text-center">
        Discover our top-rated courses across various categories. From coding
        and design to business and wellness, our courses are crafted to deliver
        results.
      </p>

      <div className="grid grid-cols-auto px-4 md:px-0 md:my-16 my-10 gap-4">
        {validCourses.slice(0, 4).map((course) => (
          <CourseCard key={course._id} course={course} />
        ))}
      </div>

      <div className="flex justify-center">
        <Link
          to={"/course-list"}
          onClick={() => scrollTo(0, 0)}
          className="inline-flex items-center px-8 py-4 mt-8 text-base font-semibold text-white bg-green-600 rounded-xl hover:bg-green-700 transition-all duration-200 shadow-lg shadow-green-500/30 hover:shadow-green-500/40 active:scale-95"
        >
          Show all courses
          <svg
            className="ml-3 w-5 h-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M17 8l4 4m0 0l-4 4m4-4H3"
            />
          </svg>
        </Link>
      </div>
    </div>
  );
};

export default CourseSection;
