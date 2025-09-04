import React, { useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import { assets } from '../../assets/assets';

const BestInstructorsSection = () => {
  const { allCourses } = useContext(AppContext);

  // Aggregate instructors from courses
  const instructorMap = {};
  if (Array.isArray(allCourses)) {
    allCourses.forEach(course => {
      if (course.educator && course.educator._id) {
        const id = course.educator._id;
        if (!instructorMap[id]) {
          instructorMap[id] = {
            ...course.educator,
            courses: [],
            students: 0,
            ratings: [],
          };
        }
        instructorMap[id].courses.push(course.courseTitle);
        instructorMap[id].students += course.enrolledStudents?.length || 0;
        instructorMap[id].ratings = instructorMap[id].ratings.concat(course.courseRatings?.map(r => r.rating) || []);
      }
    });
  }
  // Convert to array and sort by students count
  const instructors = Object.values(instructorMap)
    .map(inst => ({
      ...inst,
      avgRating: inst.ratings.length
        ? (inst.ratings.reduce((a, b) => a + b, 0) / inst.ratings.length).toFixed(1)
        : 'N/A'
    }))
    .sort((a, b) => b.students - a.students)
    .slice(0, 4);

  if (instructors.length === 0) return null;

  return (
    <section className="py-16 md:px-40 px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-4">
            Best Instructors
          </h2>
          <p className="text-base text-gray-600 max-w-2xl mx-auto">
            Meet our top-rated instructors who inspire and empower learners every day.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {instructors.map((inst, idx) => (
            <div
              key={inst._id || idx}
              className="bg-gray-50 rounded-xl shadow hover:shadow-md transition-shadow duration-200 border border-gray-100 flex flex-col items-center p-6"
            >
              <img
                src={inst.imageUrl || assets.avatar}
                alt={inst.name}
                className="w-20 h-20 rounded-full object-cover border-2 border-green-100 shadow mb-3"
              />
              <h3 className="text-lg font-bold text-gray-800 mb-1">{inst.name}</h3>
              <p className="text-green-600 font-medium mb-1">{inst.title || 'Instructor'}</p>
              <div className="flex items-center gap-1 mb-1">
                <span className="text-yellow-500 font-bold">{inst.avgRating}</span>
                <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.967a1 1 0 00.95.69h4.175c.969 0 1.371 1.24.588 1.81l-3.38 2.455a1 1 0 00-.364 1.118l1.287 3.966c.3.922-.755 1.688-1.54 1.118l-3.38-2.454a1 1 0 00-1.176 0l-3.38 2.454c-.784.57-1.838-.196-1.54-1.118l1.287-3.966a1 1 0 00-.364-1.118L2.049 9.394c-.783-.57-.38-1.81.588-1.81h4.175a1 1 0 00.95-.69l1.286-3.967z" />
                </svg>
                <span className="text-gray-500 text-xs">({inst.ratings.length})</span>
              </div>
              <div className="text-gray-600 text-xs mb-2">{inst.students} students</div>
              <div className="flex flex-wrap gap-2 justify-center mt-1">
                {inst.courses.slice(0, 2).map((title, i) => (
                  <span key={i} className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs font-medium">
                    {title}
                  </span>
                ))}
                {inst.courses.length > 2 && (
                  <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs font-medium">
                    +{inst.courses.length - 2} more
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};


export default BestInstructorsSection;
