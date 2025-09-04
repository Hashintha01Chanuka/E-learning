import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth, useClerk } from "@clerk/clerk-react";
import bg2 from '../../assets/bg2.png';
import bgq from '../../assets/bgq.png'; // Add this import

const Hero = () => {
  const { isSignedIn } = useAuth();
  const { openSignIn } = useClerk();

  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-green-100 to-white">
      {/* Decorative blob shapes */}
      <div className="absolute inset-0 z-0">
        <div className="absolute -left-20 top-0 h-72 w-72 rounded-full bg-green-100/40 blur-3xl" />
        <div className="absolute right-0 bottom-0 h-96 w-96 rounded-full bg-cyan-100/40 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8 pt-20 pb-16 sm:pt-32 sm:pb-20 lg:pt-40 lg:pb-28">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Image (now first on large screens) */}
          <div className="relative lg:order-1 order-2 lg:mr-8">
            <div className="absolute -z-10 aspect-square w-full bg-gradient-to-tr from-green-50 to-cyan-50 rounded-full blur-2xl opacity-70" />
            <img 
              src={bgq} 
              alt="Online Learning"
              className="relative w-full h-auto max-w-2xl rounded-2xl 
                       transform hover:scale-[1.02] transition-transform duration-300"
            />
          </div>

          {/* Right Content (now second on large screens) */}
          <div className="text-center lg:text-left lg:order-2 order-1">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-gray-900">
              Empower Your Future
              <span className="block mt-2 bg-gradient-to-r from-green-600 to-cyan-600 bg-clip-text text-transparent px-2 py-2">
                Through Learning
              </span>
            </h1>
            
            <p className="mt-6 text-lg sm:text-xl leading-8 text-gray-600 max-w-xl mx-auto lg:mx-0">
              Join our community of learners and unlock your potential with expert-led courses designed for your success.
            </p>

            <div className="mt-8 flex flex-wrap gap-4 justify-center lg:justify-start">
             
              <Link
                to="/course-list"
                className="inline-flex items-center px-8 py-4 text-base font-semibold text-white 
                         bg-green-600 rounded-xl hover:bg-green-700 transition-all duration-200 
                         shadow-lg shadow-green-500/30 hover:shadow-green-500/40"
              >
               Explore Courses
                
              </Link>
              <button
                onClick={() => {
                  if (isSignedIn) {
                    window.location.href = "/my-learning";
                  } else {
                    openSignIn();
                  }
                }}
                
                  className="inline-flex items-center px-8 py-4 text-base font-semibold 
                         text-gray-700 bg-white rounded-xl hover:bg-gray-50 transition-all 
                         duration-200 shadow-lg hover:shadow-xl"
              >
                {isSignedIn ? "Get Started" : "Get Started"}
                <svg className="ml-3 w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
              
            </div>

            <div className="mt-10 flex items-center gap-x-6 justify-center lg:justify-start">
              <div className="flex -space-x-4">
                {[...Array(4)].map((_, i) => (
                  <div 
                    key={i} 
                  >
                    {/* ...avatar or decorative... */}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;