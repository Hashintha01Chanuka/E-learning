import React, { useEffect, useState, useContext } from "react";
import { AppContext } from "../../../client/src/context/AppContext";
import axios from "axios";
import { toast } from "react-toastify";
import VideoPlayer from "../../../client/src/components/VideoPlayer";
import { useNavigate } from "react-router-dom";

const Pending = () => {
  const { backendUrl, getAdminToken } = useContext(AppContext);
  const [pendingCourses, setPendingCourses] = useState([]);
  const [previewCourse, setPreviewCourse] = useState(null);
  const [previewVideoUrl, setPreviewVideoUrl] = useState(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const navigate = useNavigate();

  const fetchPendingCourses = async () => {
    try {
      const token = await getAdminToken();
      const { data } = await axios.get(
        `${backendUrl}/api/admin/pending-courses`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      console.log(data);

      if (data.success) {
        setPendingCourses(data.courses);
      } else {
        toast.error("Failed to fetch courses.");
      }
    } catch (error) {
      toast.error("Server error while fetching courses.");
    }
  };

  const handleAction = async (courseId, action) => {
    try {
      const token = await getAdminToken();
      const { data } = await axios.post(
        `${backendUrl}/api/admin/course-status/${courseId}`,
        { action },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (data.success) {
        toast.success(data.message);
        fetchPendingCourses();
        closePreview();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error("Action failed. Please try again.");
    }
  };

  const handlePreview = async (course) => {
    try {
      const response = await axios.get(
        `${backendUrl}/api/course/${course._id}`
      );
      const { data } = response;

      if (!data.success) {
        toast.error(data.message || "Failed to fetch course");
        return;
      }

      const fullCourse = data.courseData;

      if (!fullCourse.courseContent || fullCourse.courseContent.length === 0) {
        toast.error("This course does not contain any chapters yet.");
        return;
      }

      const lectures = fullCourse.courseContent.flatMap(
        (chapter) => chapter.chapterContent || []
      );

      const previewLecture = lectures.find((lecture) => lecture.isPreviewFree);

      if (
        previewLecture &&
        (previewLecture.videoFile || previewLecture.lectureUrl)
      ) {
        const videoUrl = previewLecture.videoFile || previewLecture.lectureUrl;
        setPreviewCourse(fullCourse);
        setPreviewVideoUrl(videoUrl);
        setIsPreviewOpen(true);
      } else {
        toast.info("No previewable lectures found for this course.");
      }
    } catch (error) {
      console.error("Preview fetch error:", error);
      toast.error("Failed to load course preview.");
    }
  };

  const closePreview = () => {
    setIsPreviewOpen(false);
    setPreviewCourse(null);
    setPreviewVideoUrl(null);
  };

  useEffect(() => {
    fetchPendingCourses();
  }, []);

  return (
    <div className="p-4 md:p-8">
      <h2 className="pb-4 text-xl font-semibold text-gray-800">
        Pending Courses for Review
      </h2>

      <div className="overflow-auto border rounded-md bg-white shadow">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="p-3">Course</th>
              <th className="p-3">Educator</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {pendingCourses.length > 0 ? (
              pendingCourses.map((course) => (
                <tr
                  key={course._id}
                  className="cursor-pointer hover:bg-gray-100 transition"
                  onClick={(e) => {
                    // Avoid triggering on button click
                    if (
                      e.target.closest("button") ||
                      e.target.tagName.toLowerCase() === "button"
                    )
                      return;
                    navigate(`/course/${course._id}`);
                  }}
                >
                  <td className="p-3 flex items-center gap-3">
                    <img
                      src={course.courseThumbnail}
                      alt="Thumbnail"
                      className="w-16 h-12 object-cover rounded-md"
                    />
                    <span>{course.courseTitle}</span>
                  </td>
                  <td className="p-3">
                    {course.educator?.name || course.educator}
                  </td>
                  <td className="p-3 capitalize">{course.status}</td>
                  <td className="p-3">
                    <div className="flex justify-center gap-4">
                      {/* <button
                        onClick={() => handlePreview(course)}
                        className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded"
                      >
                        Preview
                      </button> */}
                      <button
                        onClick={() => handleAction(course._id, "approve")}
                        className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleAction(course._id, "reject")}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="p-4 text-center text-gray-500">
                  No pending courses found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Video Preview Modal */}
      {isPreviewOpen && previewVideoUrl && (
        <div
          className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center"
          onClick={closePreview}
        >
          <div
            className="bg-white rounded-lg p-4 w-full max-w-3xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-lg font-semibold">
                Preview: {previewCourse?.courseTitle}
              </h3>
              <button
                onClick={closePreview}
                className="text-3xl text-red-500 hover:text-red-700 hover:rounded flex items-center justify-center transition-all duration-300"
                aria-label="Close"
              >
                &times;
              </button>
            </div>
            <VideoPlayer videoUrl={previewVideoUrl} />
          </div>
        </div>
      )}
    </div>
  );
};

export default Pending;
