import React, { useContext, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppContext } from "../../../client/src/context/AppContext";
import Loading from "../../../client/src/components/students/Loading";
import { assets } from "../../../client/src/assets/assets";
import humanizeDuration from "humanize-duration";
import Footer from "../../../client/src/components/students/Footer";
import YouTube from "react-youtube";
import { toast } from "react-toastify";
import axios from "axios";
import ReactPlayer from "react-player/lazy";

const VideoPlayer = ({ videoUrl }) => {
  if (!videoUrl) {
    return <div>No video available</div>;
  }

  const videoStyle = {
    WebkitUserSelect: "none",
    WebkitTouchCallout: "none",
    userSelect: "none",
  };

  return (
    <div style={{ position: "relative" }}>
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          pointerEvents: "none",
          zIndex: 1,
        }}
      />
      <video
        className="w-full aspect-video"
        controls
        controlsList="nodownload noplaybackrate"
        playsInline
        disablePictureInPicture
        onContextMenu={(e) => e.preventDefault()}
        style={videoStyle}
      >
        <source src={videoUrl} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
    </div>
  );
};

const CourseDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [courseData, setCourseData] = useState(null);
  const [openSections, setOpenSections] = useState({});
  const [isAlreadyEnrolled, setIsAlreadyEnrolled] = useState(false);
  const [playerData, setPlayerData] = useState(null);

  const {
    allCourses,
    calculateRating,
    calculateNoOfLectures,
    calculateCourseDuration,
    currency,
    backendUrl,
    userData,
    getToken,
    calculatorChapterTime,
  } = useContext(AppContext);

  const fetchCourseData = async () => {
    try {
      if (!id || id === "undefined") {
        toast.error("Invalid course ID");
        navigate("/course-list");
        return;
      }

      const response = await axios.get(`${backendUrl}/api/course/${id}`, {
        validateStatus: function (status) {
          return status < 500;
        },
      });

      const { data } = response;

      if (data.success) {
        setCourseData(data.courseData);
      } else {
        toast.error(data.message || "Failed to fetch course");
        navigate("/course-list");
      }
    } catch (error) {
      console.error("Fetch error:", error);
      toast.error(error?.response?.data?.message || "Failed to load course");
      navigate("/course-list");
    }
  };

  const enrollCourse = async () => {
    try {
      if (!userData) {
        return toast.warn("Login to Enroll");
      }
      if (isAlreadyEnrolled) {
        return toast.warn("Already Enrolled");
      }

      const token = await getToken();
      const { data } = await axios.post(
        `${backendUrl}/api/user/purchase`,
        { courseId: courseData._id },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (data.success && data.url) {
        window.location.href = data.url;
      } else {
        toast.error(data.message || "Failed to process enrollment");
      }
    } catch (error) {
      console.error("Enrollment error:", error);
      toast.error(
        error.response?.data?.message || "Failed to enroll in course"
      );
    }
  };

  const handlePreview = (lecture) => {
    if (lecture.isPreviewFree) {
      const videoUrl = lecture.videoFile || lecture.lectureUrl;
      if (videoUrl) {
        setPlayerData({
          ...lecture,
          videoUrl,
        });
      } else {
        toast.error("Preview video not available");
      }
    } else {
      toast.info("This lecture is not available for preview");
    }
  };

  useEffect(() => {
    if (!id) {
      toast.error("Invalid course ID");
      navigate("/course-list");
      return;
    }
    fetchCourseData();
  }, [id]);

  useEffect(() => {
    if (userData && courseData) {
      setIsAlreadyEnrolled(userData.enrolledCourses.includes(courseData._id));
    }
  }, [userData, courseData]);

  const toggleSection = (index) => {
    setOpenSections((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  return courseData ? (
    <>
      <div className="flex md:flex-row flex-col-reverse gap-20 relative items-start justify-between md:px-36 px-8 md:pt-30 pt-20 text-left">
        <div className="absolute top-0 left-0 w-full h-section-height -z-1 bg-gradient-to-b from-cyan-100/70"></div>

        {/* left column */}
        <div className="w-full max-w-4xl z-10 text-gray-700">
          <h1 className="md:text-course-details-heading-large text-course-details-heading-small text-xl font-semibold text-gray-800">
            {courseData.courseTitle}
          </h1>
          <p
            className="pt-4 md:text-base text-sm"
            
            dangerouslySetInnerHTML={{
              __html: courseData.courseDescription.slice(0, 200),
            }}
          ></p>

          <p className="text-sm text-green-600">
            Course by{" "}
            <span className="text-blue-600 underline">
              {courseData.educator?.name || "Unknown Instructor"}
            </span>
          </p>
          <div className="pt-8 text-gray-800">
            <h2 className="text-xl font-semibold">Course Structure</h2>
            <div className="pt-4">
              {courseData.courseContent.map((chapter, index) => (
                <div
                  key={index}
                  className="border border-gray-300 bg-white mb-2 rounded"
                >
                  <div
                    className="flex items-center justify-between px-4 py-3 cursor-pointer select-none"
                    onClick={() => toggleSection(index)}
                  >
                    <div className="flex items-center gap-2">
                      <img
                        className={`transform transition-transform ${
                          openSections[index] ? "rotate-180" : ""
                        } `}
                        src={assets.down_arrow_icon}
                        alt="arrow icon"
                      />
                      <p className="font-medium md:text-base text-sm">
                        {chapter.chapterTitle}
                      </p>
                    </div>
                    <p>
                      {chapter.chapterContent.length} lectures -
                      {calculatorChapterTime(chapter)}{" "}
                    </p>
                  </div>

                  <div
                    className={`overflow-hidden transition-all duration-300 ${
                      openSections[index] ? "max-h-96" : "max-h-0"
                    } `}
                  >
                    <ul className="list-disc md:pl-10 pl-4 pr-4 py-2 text-gray-600 border-t border-gray-300">
                      {chapter.chapterContent.map((lecture, i) => (
                        <li key={i} className="flex items-start gap-2 py-1">
                          <img
                            src={assets.play_icon}
                            alt="play icon"
                            className="w-4 h-4 mt-1"
                          />
                          <div className="flex items-center justify-between w-full text-gray-800 text-x5 md:text-default">
                            <p>{lecture.lectureTitle}</p>
                            <div className="flex gap-2">
                              {lecture.isPreviewFree && (
                                <button
                                  onClick={() => handlePreview(lecture)}
                                  className="text-blue-500 cursor-pointer hover:text-blue-700"
                                >
                                  Preview
                                </button>
                              )}
                              <p>
                                {humanizeDuration(
                                  lecture.lectureDuration * 60 * 1000,
                                  { units: ["h", "m"] }
                                )}
                              </p>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="py-2 text-sm md:text-default">
            <h3 className="text-xl font-semibold text-gray-800">
              Course Description
            </h3>
            <p
              className="pt-3 rich-text "
              dangerouslySetInnerHTML={{ __html: courseData.courseDescription }}
            ></p>
          </div>
        </div>

        {/* right column */}
        <div className="max-w-course-card z-10 shadow-custom-card rounded-t md:rounded-none overflow-hidden bg-white min-w-[300px] sm:min-w-[420px]">
          {playerData ? (
            <div>
              <VideoPlayer
                videoUrl={playerData.videoUrl}
                key={playerData.lectureId}
              />
            </div>
          ) : (
            <img src={courseData.courseThumbnail} alt="" className="w-full" />
          )}
        </div>
      </div>
    </>
  ) : (
    <Loading />
  );
};

export default CourseDetails;
