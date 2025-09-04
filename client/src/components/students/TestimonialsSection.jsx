import React from 'react'
import {assets, dummyTestimonial } from '../../assets/assets'

const TestimonialsSection = () => {
  return (
    <div className='pd-14 px-8 md:px-0'>
      <h2 className='text-3xl font-medium text-gray-800'>Testimonials</h2>
      <p className='md:text-base text-gray-500 mt-3'>
        Hear from our learners as they share their journeys of transformation, success, and 
        how our <br /> platform has made a difference in their lives.
      </p>
      
      {/* Updated grid to show 3 cards with increased width and better spacing */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-14 max-w-7xl mx-auto">
        {dummyTestimonial.map((testimonial, index) => (
          <div 
            key={index} 
            className="flex flex-col text-left border border-gray-500/30 rounded-xl 
                     bg-white shadow-lg hover:shadow-xl transition-shadow duration-300 
                     overflow-hidden min-h-[320px]"
          >
            {/* Header section with user info */}
            <div className="flex items-center gap-4 p-6 bg-gray-500/10">
              <img 
                className='h-16 w-16 rounded-full object-cover shadow-md' 
                src={testimonial.image} 
                alt={testimonial.name} 
              />
              <div>
                <h1 className='text-xl font-medium text-gray-800'>{testimonial.name}</h1>
                <p className='text-gray-600'>{testimonial.role}</p>
                <div className="flex gap-1 mt-2">
                  {[...Array(5)].map((_, i) => (
                    <img 
                      className='h-5 w-5' 
                      key={i} 
                      src={i < Math.floor(testimonial.rating) ? assets.star : assets.star_blank} 
                      alt='star' 
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Feedback content */}
            <div className="p-6 flex-grow">
              <p className='text-gray-600 text-lg leading-relaxed'>
                "{testimonial.feedback}"
              </p>
            </div>

            {/* Footer with read more link */}
            <div className="px-6 pb-4">
              <button 
                className='text-green-600 hover:text-green-700 font-medium 
                         transition-colors duration-200 flex items-center gap-2'
              >
                Read More 
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default TestimonialsSection
