import React, { useEffect, useState, useContext, useRef } from "react";
import { assets } from "../../assets/assets";
import { Link } from "react-router-dom";
import { AppContext } from "../../context/AppContext";
import axios from "axios";
import { toast } from "react-toastify";


const Feedback = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [stats, setStats] = useState({
    averageRating: 0,
    totalRatings: 0,
    ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  });
  const { backendUrl } = useContext(AppContext);
  const [currentSlide, setCurrentSlide] = useState(0);
  const sliderRef = useRef(null);

  const fetchFeedbackData = async () => {
    try {
      const [feedbacksRes, statsRes] = await Promise.all([
        axios.get(`${backendUrl}/api/feedback/all`),
        axios.get(`${backendUrl}/api/feedback/stats`),
      ]);

      if (feedbacksRes.data.success) {
        setFeedbacks(feedbacksRes.data.feedbacks);
      }
      if (statsRes.data.success) {
        setStats(statsRes.data.stats);
      }
    } catch (error) {
      toast.error("Failed to load feedback data");
    }
  };

  const nextSlide = () => {
    if (currentSlide < feedbacks.length - 3) {
      setCurrentSlide((prev) => prev + 1);
    } else {
      setCurrentSlide(0); // Loop back to start
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide((prev) => prev - 1);
    } else {
      setCurrentSlide(feedbacks.length - 3); // Loop to end
    }
  };

  // Auto slide every 5 seconds
  useEffect(() => {
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, [currentSlide, feedbacks.length]);

  useEffect(() => {
    fetchFeedbackData();
  }, []);

  return (
    <section className="py-8 sm:py-16 px-4 sm:px-6 lg:px-36 bg-gradient-to-b from-gray-50 to-white">
      {/* Main Header */}
      <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
        <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-3 sm:mb-4">
          Student Success Stories
        </h2>
        <p className="text-gray-600 text-base sm:text-lg px-4">
          Join our community of successful learners and share your journey
        </p>
      </div>

      {/* Feedback Cards - Responsive Slider */}
      <div className="relative max-w-7xl mx-auto mb-8 sm:mb-16">
        <div className="overflow-hidden">
          <div
            ref={sliderRef}
            className="flex transition-transform duration-500 ease-out"
            style={{
              transform: `translateX(-${
                currentSlide * (100 / (window.innerWidth >= 768 ? 3 : 1))
              }%)`,
            }}
          >
            {feedbacks.map((feedback, index) => (
              <div
                key={index}
                className="flex-none w-full md:w-1/3 px-2 py-4"
                style={{ boxSizing: "border-box" }}
              >
                <div
                  className="bg-white rounded-xl shadow-md hover:shadow-lg border border-gray-100 transition-all duration-300 overflow-hidden h-full flex flex-col"
                  style={{
                    minHeight: 220,
                    borderTop: "2px solid #e5e7eb", // subtle gray instead of green
                    background:
                      "linear-gradient(135deg, #f9fafb 0%, #fff 100%)", // lighter gray gradient
                  }}
                >
                  <div className="p-4 flex flex-col flex-1 gap-3">
                    <div className="flex items-center gap-3 mb-3">
                      <img
                        className="h-12 w-12 sm:h-14 sm:w-14 rounded-full object-cover ring-2 ring-green-100"
                        src={feedback.image}
                        alt={feedback.name}
                        onError={(e) => (e.target.src = assets.profile_img_1)}
                      />
                      <div>
                        <h3 className="text-base sm:text-lg font-semibold text-gray-800">
                          {feedback.name}
                        </h3>
                        <p className="text-xs sm:text-sm text-gray-600">
                          {feedback.role || "Student"}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <img
                          key={i}
                          className="h-4 w-4 sm:h-5 sm:w-5"
                          src={
                            i < Math.floor(feedback.rating)
                              ? assets.star
                              : assets.star_blank
                          }
                          alt="star"
                        />
                      ))}
                    </div>
                    <p className="text-sm sm:text-base text-gray-600 italic line-clamp-4">
                      {feedback.feedback}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Buttons - Responsive */}
        <button
          onClick={prevSlide}
          className="absolute -left-2 sm:-left-4 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur-sm
                   p-2 sm:p-3 rounded-full shadow-lg z-10 hover:bg-white transition-all duration-200
                   hover:scale-110 focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          <svg
            className="w-4 h-4 sm:w-6 sm:h-6 text-gray-800"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>

        <button
          onClick={nextSlide}
          className="absolute -right-2 sm:-right-4 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur-sm
                   p-2 sm:p-3 rounded-full shadow-lg z-10 hover:bg-white transition-all duration-200
                   hover:scale-110 focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          <svg
            className="w-4 h-4 sm:w-6 sm:h-6 text-gray-800"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>

        {/* Slide Indicators - Touch Friendly */}
        <div className="flex justify-center gap-1.5 sm:gap-2 mt-4 sm:mt-6">
          {[
            ...Array(
              Math.ceil(feedbacks.length / (window.innerWidth >= 768 ? 3 : 1))
            ),
          ].map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 
                      ${
                        currentSlide === idx
                          ? "w-6 bg-green-600"
                          : "w-1.5 bg-gray-300"
                      }`}
            />
          ))}
        </div>
      </div>

      {/* Call to Action - Mobile Optimized */}
      <div className="text-center px-4">
        <Link
          to="/add-feedback"
          className="inline-flex items-center px-8 py-4 mt-8 text-base font-semibold text-white bg-green-600 rounded-xl hover:bg-green-700 transition-all duration-200 shadow-lg shadow-green-500/30 hover:shadow-green-500/40 active:scale-95"
          style={{ fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif" }}
        >
          Share Your Experience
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
              d="M14 5l7 7m0 0l-7 7m7-7H3"
            />
          </svg>
        </Link>
      </div>
      
    </section>
  );
};

export default Feedback;
