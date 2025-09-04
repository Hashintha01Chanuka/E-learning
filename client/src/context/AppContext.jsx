import { createContext, useEffect, useState } from "react";
import { dummyCourses } from "../assets/assets";
import { useNavigate } from "react-router-dom";
import humanizeDuration from "humanize-duration";
import { useAuth, useUser } from "@clerk/clerk-react";
import axios from "axios";
import { toast } from "react-toastify";

export const AppContext = createContext();

export const AppContextProvider = (props) => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  const currency = "Rs."; // Changed to Sri Lankan Rupees
  const navigate = useNavigate();

  const { getToken } = useAuth();

  const getAdminToken = () => localStorage.getItem("adminToken");
  
  const { user } = useUser();

  const [allCourses, setAllCourses] = useState([]);
  const [isEducator, setIsEducator] = useState(false);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [userData, setUserData] = useState(null);
  const [categories, setCategories] = useState([]);

  // Improve fetch all courses with better error handling
  const fetchAllCourses = async () => {
    try {
      setAllCourses([]); // Reset courses while loading
      if (!backendUrl) {
        console.error("Backend URL not configured");
        return;
      }

      const { data } = await axios.get(`${backendUrl}/api/course/all`);

      if (data.success && Array.isArray(data.courses)) {
        setAllCourses(data.courses.filter((course) => course && course._id));
      } else {
        setAllCourses([]);
        toast.error(data.message || "Failed to fetch courses");
      }
    } catch (error) {
      console.error("Error fetching courses:", error);
      setAllCourses([]);
      toast.error("Failed to load courses");
    }
  };

  //Fetch UserData
  const fetchUserData = async () => {
    if (user.publicMetadata.role === "educator") {
      setIsEducator(true);
    }

    try {
      const token = await getToken();

      const { data } = await axios.get(backendUrl + "/api/user/data", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (data.success) {
        setUserData(data.user);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const fetchEducatorData = async () => {
    try {
      if (!isEducator) return;

      const token = await getToken();
      if (!token) {
        toast.error("Authentication required");
        return;
      }

      const { data } = await axios.get(`${backendUrl}/api/educator/dashboard`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (data.success) {
        // Handle successful response
        return data.dashboardData;
      } else {
        toast.error(data.message || "Failed to fetch educator data");
      }
    } catch (error) {
      console.error("Educator data fetch error:", error);
      const message = error.response?.data?.message || error.message;
      toast.error(`Error: ${message}`);
      if (error.response?.status === 403) {
        setIsEducator(false);
      }
    }
  };

  // function to calculate average rating of course
  const calculateRating = (course) => {
    if (!course || !course.courseRatings) {
      return 0;
    }
    if (course.courseRatings.length === 0) {
      return 0;
    }
    let totalRating = 0;
    course.courseRatings.forEach((rating) => {
      totalRating += rating.rating;
    });
    return Math.floor(totalRating / course.courseRatings.length);
  };
  // function to calculate course chapter time
  const calculatorChapterTime = (chapter) => {
    let time = 0;

    chapter.chapterContent.map((lecture) => (time += lecture.lectureDuration));
    return humanizeDuration(time * 60 * 1000, { units: ["h", "m"] });
  };
  // function to calculate course duration

  const calculateCourseDuration = (course) => {
    if (!course || !course.courseContent) {
      return "0h 0m";
    }
    let time = 0;

    course.courseContent.map((chapter) =>
      chapter.chapterContent.map((lecture) => (time += lecture.lectureDuration))
    );
    return humanizeDuration(time * 60 * 1000, { units: ["h", "m"] });
  };

  // function to calculate to no of lectures in the course
  const calculateNoOfLectures = (course) => {
    if (!course || !course.courseContent) {
      return 0;
    }
    let totalLectures = 0;
    course.courseContent.forEach((chapter) => {
      if (Array.isArray(chapter.chapterContent)) {
        totalLectures += chapter.chapterContent.length;
      }
    });
    return totalLectures;
  };

  // Fetch user Enrolled Courses

  const fetchUserEnrolledCourses = async () => {
    try {
      const token = await getToken();

      const { data } = await axios.get(
        backendUrl + "/api/user/enrolled-courses",
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data.success) {
        setEnrolledCourses(data.enrolledCourses.reverse());
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data } = await axios.get(`${backendUrl}/api/categories/all`);
      if (data.success) {
        setCategories(data.categories);
      } else {
        console.warn("No categories found:", data.message);
        setCategories([]);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
      // Use fallback categories from COURSE_CATEGORIES constant
      const fallbackCategories = Object.keys(COURSE_CATEGORIES).map(
        (category) => ({
          name: category,
          subcategories: COURSE_CATEGORIES[category].map((sub) => ({
            name: sub,
            slug: sub.toLowerCase().replace(/\s+/g, "-"),
          })),
        })
      );
      setCategories(fallbackCategories);
    }
  };

  useEffect(() => {
    fetchAllCourses();
  }, [backendUrl]);

  useEffect(() => {
    if (user) {
      fetchUserData();
      fetchUserEnrolledCourses();
    }
  }, [user]);

  useEffect(() => {
    if (user && isEducator) {
      fetchEducatorData();
    }
  }, [user, isEducator]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const value = {
    currency,
    allCourses,
    navigate,
    calculateRating,
    isEducator,
    setIsEducator,
    calculateNoOfLectures,
    calculateCourseDuration,
    calculatorChapterTime,
    enrolledCourses,
    fetchUserEnrolledCourses,
    backendUrl,
    userData,
    setUserData,
    getToken,
    fetchAllCourses,
    categories,
    fetchCategories,
    getAdminToken,
  };

  return (
    <AppContext.Provider value={value}>{props.children}</AppContext.Provider>
  );
};
