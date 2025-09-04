import React, { useContext } from 'react';
import { assets } from '../../assets/assets';
import { AppContext } from '../../context/AppContext';
import { Link } from 'react-router-dom';

const CourseCard = ({ course }) => {
  const { currency, calculateRating } = useContext(AppContext);
 
  // Add more comprehensive null checks
  if (!course || typeof course !== 'object' || !course._id) {
    console.warn('Invalid course data received:', course);
    return null;
  }

  // Safely destructure with default values and additional validation
  try {
    const {
      _id,
      courseTitle = 'Untitled Course',
      courseThumbnail = '',
      coursePrice = 0,
      discount = 0,
      educator = {},
      courseRatings = []
    } = course;

    const rating = calculateRating(course);
    const finalPrice = ((coursePrice - (discount * coursePrice) / 100) || 0).toFixed(2);

    return (
      <Link to={`/course/${_id}`} onClick={() => scrollTo(0,0)} 
        className="border border-gray-500/30 pb-6 overflow-hidden rounded-lg">
        <img src={courseThumbnail} alt={courseTitle} className="w-full" />
        <div className="p-3 text-left">
          <h3 className="text-base font-semibold">{courseTitle}</h3>
          <p className='text-gray-500'>{educator?.name || 'Instructor'}</p>

          <div className="flex items-center space-x-2">
            <p>{rating}</p>
            <div className="flex"> 
              {[...Array(5)].map((_, i) => (
                <img key={i} 
                     src={i < Math.floor(rating) ? assets.star : assets.star_blank}  
                     alt="star" 
                     className="w-3.5 h-3.5" />
              ))}     
            </div>    
            
            <p className="text-gray-500">({courseRatings?.length || 0})</p>
          </div>
          <p className="text-base font-semibold text-gray-800">
            {currency}{finalPrice}
          </p>
        </div>
      </Link>  
    );
  } catch (error) {
    console.error('Error rendering CourseCard:', error);
    return null;
  }
};

export default CourseCard;
