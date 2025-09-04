import React, { useState, useContext, useEffect } from "react";
import { FeedbackContext } from "../../context/FeedbackContext";
import { useNavigate } from "react-router-dom";
import { assets } from "../../assets/assets";
import { AppContext } from "../../context/AppContext";
import axios from "axios";
import { toast } from "react-toastify";
import { useClerk } from "@clerk/clerk-react";
import Footer from "../../components/students/Footer";

const initialFeedbacks = [
  {
    name: "Maheesh Kumara",
    role: "Student Moratuwa",
    image: assets.profile_img_1,
    rating: 5,
    feedback:
      "The platform has transformed my learning experience. The courses are engaging and the instructors are top-notch.",
  },
  {
    name: "Kasun Ekanayaka",
    role: "Student SLTC",
    image: assets.profile_img_2,
    rating: 4,
    feedback:
      "I highly recommend this platform to anyone looking to enhance their knowledge and skills in various fields.",
  },
  {
    name: "Janani Perera",
    role: "Student SLIIT",
    image: assets.profile_img_3,
    rating: 4.5,
    feedback:
      "The courses are well-structured and the instructors are knowledgeable. I appreciate the flexibility of learning at my own pace.",
  },
];

function AddFeedback() {
  const { addFeedback } = useContext(FeedbackContext);
  const { backendUrl } = useContext(AppContext);
  const navigate = useNavigate();
  const { openSignIn } = useClerk(); // <-- Add this line

  // Existing state
  const [name, setName] = useState("");
  const [position, setPosition] = useState("");
  const [feedbackText, setFeedbackText] = useState("");
  const [rating, setRating] = useState(0);
  const [image, setImage] = useState(null);

  // New state for stats
  const [stats, setStats] = useState({
    averageRating: 0,
    totalRatings: 0,
    ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  });

  // New state for UX
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Fetch stats
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await axios.get(`${backendUrl}/api/feedback/stats`);
        if (data.success) {
          setStats(data.stats);
        }
      } catch (error) {
        toast.error("Failed to load feedback statistics");
      }
    };
    fetchStats();
  }, [backendUrl]);

  // Fetch real feedbacks from backend
  const [realFeedbacks, setRealFeedbacks] = useState([]);

  useEffect(() => {
    const fetchRealFeedbacks = async () => {
      try {
        const { data } = await axios.get(`${backendUrl}/api/feedback/all`);
        if (data.success && Array.isArray(data.feedbacks)) {
          setRealFeedbacks(data.feedbacks);
        }
      } catch {
        setRealFeedbacks([]);
      }
    };
    fetchRealFeedbacks();
  }, [backendUrl]);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    // Check if user is signed in (FeedbackContext requires auth for addFeedback)
    if (!window.Clerk?.user && !window.Clerk?.session) {
      openSignIn(); // <-- Open Clerk sign-in if not signed in
      return;
    }
    if (!name || !position || !feedbackText || rating === 0) {
      setErrorMsg("Please fill out all fields and select a rating.");
      return;
    }
    setSubmitting(true);

    const newFeedback = {
      name,
      role: position,
      feedback: feedbackText,
      rating,
      image: image || "https://randomuser.me/api/portraits/lego/2.jpg",
    };

    try {
      const result = await addFeedback(newFeedback);
      if (result) {
        setSuccessMsg("Thank you for your feedback!");
        setTimeout(() => {
          navigate("/");
        }, 1500);
      }
    } catch {
      setErrorMsg("Failed to submit feedback. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="p-4 sm:p-10 max-w-6xl mx-auto">
        {/* Rating Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mt-12 mb-16">
          <div className="space-y-3">
            {[5, 4, 3, 2, 1].map((star) => (
              <div key={star} className="flex items-center space-x-3">
                <p className="text-sm w-10">{star} Stars</p>
                <div className="w-full bg-teal-100 rounded h-2 relative">
                  <div
                    className="bg-teal-900 h-2 rounded transition-all duration-500"
                    style={{
                      width: `${
                        ((stats.ratingDistribution[star] || 0) /
                          stats.totalRatings) *
                          100 || 0
                      }%`,
                    }}
                  ></div>
                </div>
                <span className="text-sm">
                  {stats.ratingDistribution[star] || 0}
                </span>
              </div>
            ))}
          </div>
          <div className="text-center bg-gradient-to-br from-green-50 to-cyan-50 p-8 rounded-2xl shadow-lg border border-green-100">
            <h2 className="text-5xl font-extrabold text-green-700 mb-2">
              {stats.averageRating.toFixed(1)}
            </h2>
            <div className="flex justify-center mt-2 mb-2">
              {[...Array(5)].map((_, i) => (
                <img
                  key={i}
                  src={
                    i < Math.floor(stats.averageRating)
                      ? assets.star
                      : assets.star_blank
                  }
                  alt="star"
                  className="h-6 w-6"
                />
              ))}
            </div>
            <p className="mt-2 text-base text-gray-600">
              {stats.totalRatings} Ratings
            </p>
          </div>
        </div>

        {/* Grid with Left (feedbacks) and Right (form) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mt-16">
          {/* Left: Real Feedbacks */}
          <div className="space-y-6">
            {(realFeedbacks.length > 0 ? realFeedbacks : initialFeedbacks)
              .slice(0, 5)
              .map((testimonial, index) => (
                <div
                  className="border border-gray-200 pb-4 rounded-xl bg-white shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden"
                  key={index}
                >
                  <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-green-50 to-cyan-50">
                    <img
                      className="h-12 w-12 rounded-full object-cover border-2 border-green-200"
                      src={testimonial.image}
                      alt={testimonial.name}
                    />
                    <div>
                      <h1 className="text-base font-semibold text-gray-900">
                        {testimonial.name}
                      </h1>
                      <p className="text-gray-700 text-xs">
                        {testimonial.role}
                      </p>
                      <div className="flex gap-0.5 mt-0.5">
                        {[...Array(5)].map((_, i) => (
                          <img
                            className="h-4"
                            key={i}
                            src={
                              i < Math.floor(testimonial.rating)
                                ? assets.star
                                : assets.star_blank
                            }
                            alt="star"
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="px-4 pt-2 pb-2">
                    <p className="text-gray-600 text-sm italic">
                      "{testimonial.feedback}"
                    </p>
                  </div>
                </div>
              ))}
          </div>

          {/* Right: Feedback Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-6 border p-8 rounded-2xl shadow-xl bg-white flex flex-col justify-center"
          >
            <h2 className="text-2xl font-bold text-gray-800 mb-2 text-center">
              Share Your Experience
            </h2>
            <p className="text-gray-500 mb-4 text-sm text-center">
              We value your feedback! Please fill out the form below to help us
              improve.
            </p>
            {errorMsg && (
              <div className="bg-red-100 text-red-700 px-4 py-2 rounded mb-2 text-sm text-center">
                {errorMsg}
              </div>
            )}
            {successMsg && (
              <div className="bg-green-100 text-green-700 px-4 py-2 rounded mb-2 text-sm text-center">
                {successMsg}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4">
              <input
                type="text"
                placeholder="Your Name"
                className="w-full h-12 border p-2 rounded focus:ring-2 focus:ring-green-500"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={submitting}
                required
              />
              <input
                type="text"
                placeholder="Your Position (e.g., Student, Developer)"
                className="w-full h-12 border p-2 rounded focus:ring-2 focus:ring-green-500"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                disabled={submitting}
                required
              />
            </div>

            <textarea
              placeholder="Your feedback"
              className="w-full h-32 border p-2 rounded focus:ring-2 focus:ring-green-500"
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              disabled={submitting}
              required
            />

            <div className="flex items-center gap-4">
              <input
                type="file"
                id="upload"
                onChange={handleImageUpload}
                className="hidden"
                accept="image/*"
                disabled={submitting}
              />
              <label
                htmlFor="upload"
                className="border border-zinc-500 px-2 py-1 text-xs cursor-pointer hover:bg-gray-50 rounded"
              >
                {image ? "Image Selected" : "Choose Image"}
              </label>
              {image && (
                <img
                  src={image}
                  alt="Preview"
                  className="h-10 w-10 rounded-full object-cover border border-gray-200"
                />
              )}
            </div>

            <div className="flex gap-2 items-center justify-center">
              <span className="text-gray-700 text-sm mr-2">Your Rating:</span>
              {[...Array(5)].map((_, i) => (
                <span
                  key={i}
                  onClick={() => setRating(i + 1)}
                  className={`cursor-pointer text-2xl transition-colors duration-150 ${
                    rating > i ? "text-yellow-500" : "text-gray-300"
                  }`}
                  aria-label={`Rate ${i + 1} star${i === 0 ? "" : "s"}`}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") setRating(i + 1);
                  }}
                  role="button"
                >
                  ★
                </span>
              ))}
            </div>

            <button
              type="submit"
              className={`border border-green-600 px-8 py-4 text-base rounded font-semibold transition-all duration-500
              ${
                submitting
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-green-600 text-white hover:bg-green-700"
              }
            `}
              disabled={submitting}
            >
              {submitting ? (
                <span className="flex items-center gap-2 justify-center">
                  <svg
                    className="animate-spin h-5 w-5 text-green-600"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Submitting...
                </span>
              ) : (
                "Submit Feedback"
              )}
            </button>
          </form>
        </div>
      </div>

      <Footer />
    </>
  );
}

export default AddFeedback;
