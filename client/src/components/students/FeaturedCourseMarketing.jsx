import React, { useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import { Link } from 'react-router-dom';

const FeaturedCourseMarketing = () => {
  const { allCourses, calculateRating, currency } = useContext(AppContext);

  // Pick the most popular course (by enrolled students)
  const featuredCourse = Array.isArray(allCourses)
    ? [...allCourses]
        .filter(c => c && typeof c === 'object' && c._id)
        .sort((a, b) => (b.enrolledStudents?.length || 0) - (a.enrolledStudents?.length || 0))[0]
    : null;

  if (!featuredCourse) return null;

  const discountPrice = (featuredCourse.coursePrice - (featuredCourse.discount * featuredCourse.coursePrice) / 100).toFixed(2);

  return (
    <section className="py-16 px-4 md:px-0 bg-gradient-to-br from-green-50 to-cyan-50">
      <div className="max-w-4xl mx-auto rounded-3xl shadow-xl border border-green-100 bg-white/90 flex flex-col md:flex-row overflow-hidden">
        {/* Left: Info */}
        <div className="flex-1 flex flex-col justify-center p-8 md:p-12">
          <span className="inline-block mb-3 px-4 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold tracking-wide w-max">
            {featuredCourse.discount > 0 ? `${featuredCourse.discount}% OFF` : 'Featured'}
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">{featuredCourse.courseTitle}</h2>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-yellow-500 font-semibold">{calculateRating(featuredCourse)}</span>
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <svg key={i} className={`w-5 h-5 ${i < Math.floor(calculateRating(featuredCourse)) ? 'text-yellow-400' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.967a1 1 0 00.95.69h4.175c.969 0 1.371 1.24.588 1.81l-3.38 2.455a1 1 0 00-.364 1.118l1.287 3.966c.3.922-.755 1.688-1.54 1.118l-3.38-2.454a1 1 0 00-1.176 0l-3.38 2.454c-.784.57-1.838-.196-1.54-1.118l1.287-3.966a1 1 0 00-.364-1.118L2.049 9.394c-.783-.57-.38-1.81.588-1.81h4.175a1 1 0 00.95-.69l1.286-3.967z" />
                </svg>
              ))}
            </div>
            <span className="text-gray-500 text-sm">({featuredCourse.courseRatings?.length || 0} reviews)</span>
          </div>
          <p className="text-gray-600 mb-6 line-clamp-3">{featuredCourse.courseDescription?.replace(/<[^>]+>/g, '').slice(0, 120) || 'Start learning today with our most popular course!'}</p>
          <div className="flex items-end gap-4 mb-6">
            <span className="text-3xl font-bold text-green-700">{currency}{discountPrice}</span>
            {featuredCourse.discount > 0 && (
              <span className="text-lg text-gray-400 line-through">{currency}{featuredCourse.coursePrice}</span>
            )}
          </div>
          <Link
            to={`/course/${featuredCourse._id}`}
            className="inline-flex items-center px-8 py-4 text-base font-semibold text-white bg-gradient-to-r from-green-600 to-cyan-600 rounded-xl shadow-lg hover:from-cyan-600 hover:to-green-600 hover:shadow-xl transition-all duration-200 active:scale-95"
          >
            Enroll Now & Save
            <svg className="ml-3 w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
        {/* Right: Image */}
        <div className="flex-shrink-0 w-full md:w-1/2 flex items-center justify-center bg-gradient-to-tl from-green-100/60 to-cyan-100/40">
          <img
            src={featuredCourse.courseThumbnail}
            alt={featuredCourse.courseTitle}
            className="rounded-2xl shadow-lg m-8 w-full max-w-xs object-cover"
          />
        </div>
      </div>
    </section>
  );
};

export default FeaturedCourseMarketing;
