import React, { useContext, useEffect, useState } from 'react'
import { AppContext } from '../../context/AppContext'
import Loading from '../../components/students/Loading'
import { toast } from 'react-toastify'
import axios from 'axios'
import CourseHeatmap from '../../components/educator/CourseHeatmap'
import { COURSE_CATEGORIES } from '../../constants/courseCategories';

const MyCourse = () => {

  const { currency, backendUrl, isEducator, getToken } = useContext(AppContext)

  const [courses, setCourses] = useState(null)
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false);
  const [groupCourseId, setGroupCourseId] = useState(null);
  const [courseGroups, setCourseGroups] = useState({});

  const fetchEducatorCourses = async () => {
    try {
      const token = await getToken();

      const { data } = await axios.get(backendUrl + '/api/educator/courses', { headers: { Authorization: `Bearer ${token}` } });

      data.success && setCourses(data.courses)
       
    } catch (error) {
      toast.error(error.message)
    }
  }

  const fetchCourseGroups = async (courseId) => {
    try {
      const token = await getToken();
      const { data } = await axios.get(
        `${backendUrl}/api/study-groups?courseId=${courseId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        // Defensive: Some groups may not have .course populated, or .course._id may be undefined
        // Also, check if group.course is string (sometimes populated as just courseId)
        const relevantGroups = data.groups.filter(
          g =>
            (g.course && String(g.course._id) === String(courseId)) ||
            (typeof g.course === 'string' && String(g.course) === String(courseId))
        );
        setCourseGroups(prev => ({ ...prev, [courseId]: relevantGroups }));
      }
    } catch (error) {
      toast.error('Failed to fetch study groups for course');
    }
  }

  const handleEdit = (course) => {
    setEditingCourse(course);
    setShowEditModal(true);
  };

  const handleUpdate = async (courseId, updatedData) => {
    try {
      const token = await getToken();
      const formData = new FormData();
      formData.append('courseData', JSON.stringify(updatedData));
      
      if (updatedData.newImage) {
        formData.append('image', updatedData.newImage);
      }

      const { data } = await axios.put(
        `${backendUrl}/api/educator/update-course/${courseId}`,
        formData,
        { 
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      if (data.success) {
        toast.success('Course updated successfully');
        fetchEducatorCourses();
        setShowEditModal(false);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update course');
    }
  };

  const handleDelete = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course?')) {
      return;
    }

    try {
      const token = await getToken();
      const { data } = await axios.delete(
        `${backendUrl}/api/educator/delete-course/${courseId}`,
        { 
          headers: { 
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (data.success) {
        toast.success('Course deleted successfully');
        fetchEducatorCourses();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete course');
    }
  };

  const handleCreateGroup = async (courseId, groupData) => {
    try {
      const token = await getToken();
      const { data } = await axios.post(
        `${backendUrl}/api/study-groups`,
        { ...groupData, courseId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        toast.success('Study group created and linked to course');
        setShowCreateGroupModal(false);
      } else {
        toast.error(data.message || 'Failed to create group');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create group');
    }
  };

  useEffect(() => {
    if (isEducator) {
      fetchEducatorCourses()
    }
    fetchEducatorCourses()
  }, [isEducator])

  // Mobile-only message
  if (window.innerWidth < 768) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white rounded-xl shadow-md p-8 max-w-md w-full text-center">
          <h2 className="text-xl font-bold mb-4 text-gray-900">PC Version Required</h2>
          <p className="text-gray-700 mb-2">
            Please use the desktop/PC version to view, add, or edit your courses.
          </p>
          <p className="text-gray-500 text-sm">
            Course management is only available on larger screens for the best experience.
          </p>
        </div>
      </div>
    );
  }

  return courses ? (
    <div className='h-screen flex flex-col items-start justify-between md:p-8 md:pb-0 p-4 pt-8 pb-0'>
      <div className='w-full'>
        <h2 className='pb-4 text-lg font-medium'>My Courses</h2>
        <div className='flex  flex-col items-center max-w-4xl w-full overflow-hidden rounded-md bg-white border border-gray-500/20'>
          <table className='md:table-auto table-fixed w-full overflow-hidden'>
            <thead className='text-gray-900 border-b border-gray-500/20 text-sm text-left'>
              <tr>
                <th className='px-4 py-3 font-semibold truncate'>All Courses</th>
                <th className='px-4 py-3 font-semibold truncate'>Earnings</th>
                <th className='px-4 py-3 font-semibold truncate'>Students</th>
                <th className='px-4 py-3 font-semibold truncate'>Published On</th>
                <th className='px-4 py-3 font-semibold truncate'>Actions</th>
              </tr>
            </thead>
            <tbody className='text-sm text-gray-500'>
              {courses.map((course) => (
                <tr key={course._id} className='border-b border-gray-500/20'>
                  <td className='md:px-4 pl-2 md:pl-4 py-3 flex items-center space-x-3 truncate'>
                    <img src={course.courseThumbnail} alt="Course Image" className='w-16' />
                    <span className='truncate hidden md:block'>
                      {course.courseTitle}
                    </span>
                  </td>
                  <td className='px-4 py-3'>{currency} {Math.floor(course.
                    enrolledStudents.length * (course.coursePrice - course.discount * course.coursePrice / 100))}

                  </td>

                  <td className='px-4 py-3'>{course.enrolledStudents.length} </td>
                  <td className='px-4 py-3'>{new Date(course.createdAt).toLocaleDateString()}</td>
                  <td className='px-4 py-3'>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleEdit(course)}
                        className='text-blue-600 hover:text-blue-800'
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(course._id)}
                        className='text-red-600 hover:text-red-800'
                      >
                        Delete
                      </button>
                      <button
                        onClick={() => { setGroupCourseId(course._id); setShowCreateGroupModal(true); }}
                        className='text-green-600 hover:text-green-800'
                      >
                        Create Study Group
                      </button>
                      <button
                        onClick={() => fetchCourseGroups(course._id)}
                        className='text-yellow-600 hover:text-yellow-800'
                      >
                        View Study Groups
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

            </tbody>
          </table>
        </div>

      </div>
      {showEditModal && editingCourse && (
        <EditCourseModal
          course={editingCourse}
          onClose={() => setShowEditModal(false)}
          onUpdate={handleUpdate}
        />
      )}
      {showCreateGroupModal && (
        <CreateGroupModal
          onClose={() => setShowCreateGroupModal(false)}
          onCreate={(groupData) => handleCreateGroup(groupCourseId, groupData)}
        />
      )}
      {/* Study Groups Section */}
      <div className="w-full max-w-4xl mx-auto mt-8">
        {Object.entries(courseGroups).map(([courseId, groups]) => (
          <div key={courseId} className="mt-6">
            <h3 className="font-semibold mb-2">Study Groups for {courses.find(c => c._id === courseId)?.courseTitle}</h3>
            {groups.map(group => (
              <div key={group._id} className="border rounded-lg p-3 mb-2 flex justify-between items-center">
                <div>
                  <span className="font-semibold">{group.name}</span>
                  <span className="ml-2 text-xs text-gray-500">{group.description}</span>
                </div>
                {/* You can add a button to view/manage join requests here */}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  ) : <Loading />
}

const EditCourseModal = ({ course, onClose, onUpdate }) => {
  const [formData, setFormData] = useState({
    courseTitle: course.courseTitle || '',
    courseDescription: course.courseDescription || '',
    coursePrice: course.coursePrice || 0,
    discount: course.discount || 0,
    isPublished: course.isPublished || false,
    newImage: null,
    courseContent: Array.isArray(course.courseContent) ? course.courseContent : [],
    category: course.category || '',
    mainCategory: course.mainCategory || '',
    subCategory: course.subCategory || '',
  });
  const [customMainCategory, setCustomMainCategory] = useState(formData.mainCategory === 'Other' ? formData.mainCategory : '');
  const [customSubCategory, setCustomSubCategory] = useState((formData.mainCategory === 'Other' || formData.subCategory === 'Other') ? formData.subCategory : '');

  const [activeTab, setActiveTab] = useState('basic'); // ['basic', 'content', 'quiz']
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewImage, setPreviewImage] = useState(course.courseThumbnail);
  const [videoUploadProgress, setVideoUploadProgress] = useState({}); // { [lectureId]: percent }
  const [uploadingLecture, setUploadingLecture] = useState(null); // lectureId being uploaded
  const [isUploadingAttachment, setIsUploadingAttachment] = useState({}); // { [lectureKey]: boolean }
  const [attachmentUploadError, setAttachmentUploadError] = useState({}); // { [lectureKey]: string }
  const [attachmentUploadSuccess, setAttachmentUploadSuccess] = useState({}); // { [lectureKey]: string }
  const { backendUrl, getToken } = useContext(AppContext); // <-- Add this line

  // 1. Add state for lecture editing popup/modal:
  const [showLecturePopup, setShowLecturePopup] = useState(false);
  const [editingLecture, setEditingLecture] = useState(null); // {chapterId, lectureId}
  const [lectureDetails, setLectureDetails] = useState({
    lectureTitle: '',
    lectureDuration: '',
    isPreviewFree: false,
    videoFile: null,
    attachments: []
  });
  const [isUploadingPopupAttachment, setIsUploadingPopupAttachment] = useState(false);

  // 2. Function to open the lecture edit popup:
  const openLecturePopup = (chapterId, lectureIndex) => {
    const chapter = formData.courseContent.find(c => c.chapterId === chapterId);
    const lecture = chapter?.chapterContent[lectureIndex];
    if (lecture) {
      setLectureDetails({
        lectureTitle: lecture.lectureTitle || '',
        lectureDuration: lecture.lectureDuration || '',
        isPreviewFree: lecture.isPreviewFree || false,
        videoFile: lecture.videoFile || null,
        attachments: Array.isArray(lecture.attachments) ? [...lecture.attachments] : []
      });
      setEditingLecture({ chapterId, lectureId: lecture.lectureId });
      setShowLecturePopup(true);
    }
  };

  // 3. Function to handle attachment upload in the popup:
  const handlePopupAttachmentUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsUploadingPopupAttachment(true);
    try {
      const token = await getToken();
      const formDataUpload = new FormData();
      formDataUpload.append('attachment', file);
      const { data } = await axios.post(
        `${backendUrl}/api/educator/upload-attachment`,
        formDataUpload,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );
      if (data.success) {
        setLectureDetails(prev => ({
          ...prev,
          attachments: [...(prev.attachments || []), {
            fileName: file.name,
            fileType: file.type,
            fileUrl: data.fileUrl
          }]
        }));
      } else {
        toast.error(data.message || 'Failed to upload attachment');
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to upload attachment');
    } finally {
      setIsUploadingPopupAttachment(false);
    }
  };

  // 4. Function to save lecture changes to courseContent:
  const saveLectureEdits = () => {
    if (!editingLecture) return;
    const { chapterId, lectureId } = editingLecture;
    const updatedContent = Array.isArray(formData.courseContent) ? [...formData.courseContent] : [];
    const chapter = updatedContent.find(c => c.chapterId === chapterId);
    if (!chapter) return;
    if (!Array.isArray(chapter.chapterContent)) chapter.chapterContent = [];
    const lectureIdx = chapter.chapterContent.findIndex(l => l.lectureId === lectureId);
    if (lectureIdx === -1) return;
    chapter.chapterContent[lectureIdx] = {
      ...chapter.chapterContent[lectureIdx],
      lectureTitle: lectureDetails.lectureTitle,
      lectureDuration: lectureDetails.lectureDuration,
      isPreviewFree: lectureDetails.isPreviewFree,
      videoFile: lectureDetails.videoFile,
      attachments: lectureDetails.attachments
    };
    setFormData({ ...formData, courseContent: updatedContent });
    setShowLecturePopup(false);
    setEditingLecture(null);
  };

  // 5. Render the lecture edit popup/modal:
  {showLecturePopup && (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full">
        <h2 className="text-lg font-semibold mb-4">Edit Lecture</h2>
        <div className="mb-2">
          <label>Lecture Title</label>
          <input type="text" value={lectureDetails.lectureTitle} onChange={e => setLectureDetails(prev => ({ ...prev, lectureTitle: e.target.value }))} className="w-full border rounded py-1 px-2" />
        </div>
        <div className="mb-2">
          <label>Duration (minutes)</label>
          <input type="number" value={lectureDetails.lectureDuration} onChange={e => setLectureDetails(prev => ({ ...prev, lectureDuration: e.target.value }))} className="w-full border rounded py-1 px-2" />
        </div>
        <div className="mb-2">
          <label>Attachments</label>
          <input type="file" onChange={handlePopupAttachmentUpload} className="w-full border rounded py-1 px-2" disabled={isUploadingPopupAttachment} />
          {isUploadingPopupAttachment && <div className="text-xs text-blue-600 mt-1">Uploading...</div>}
          <ul className="mt-2 space-y-1">
            {(lectureDetails.attachments || []).map((att, idx) => (
              <li key={idx} className="flex items-center gap-2 text-xs">
                <a href={att.fileUrl} target="_blank" rel="noopener noreferrer" className="underline">{att.fileName}</a>
                <button type="button" className="text-red-500 hover:underline" onClick={() => setLectureDetails(prev => ({ ...prev, attachments: prev.attachments.filter((_, i) => i !== idx) }))}>Remove</button>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex gap-2 my-4">
          <label>Is Preview Free?</label>
          <input type="checkbox" checked={lectureDetails.isPreviewFree} onChange={e => setLectureDetails(prev => ({ ...prev, isPreviewFree: e.target.checked }))} />
        </div>
        <div className="flex gap-2">
          <button className="bg-green-500 text-white px-4 py-2 rounded" onClick={saveLectureEdits}>Save</button>
          <button className="bg-gray-300 px-4 py-2 rounded" onClick={() => setShowLecturePopup(false)}>Cancel</button>
        </div>
      </div>
    </div>
  )}

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, newImage: file }));
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  // Upload video to cloudinary and return the URL
  const uploadLectureVideo = async (file, lectureId) => {
    try {
      setUploadingLecture(lectureId);
      const token = await getToken();
      const formData = new FormData();
      formData.append('video', file);
      formData.append('lectureData', JSON.stringify({ lectureId }));

      const { data } = await axios.post(
        `${backendUrl}/api/educator/upload-lecture`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          },
          onUploadProgress: (progressEvent) => {
            if (progressEvent.total) {
              setVideoUploadProgress(prev => ({
                ...prev,
                [lectureId]: Math.round((progressEvent.loaded * 100) / progressEvent.total)
              }));
            }
          }
        }
      );
      setUploadingLecture(null);
      if (data.success) {
        return data.videoUrl;
      } else {
        throw new Error(data.message || 'Failed to upload video');
      }
    } catch (error) {
      setUploadingLecture(null);
      toast.error(error?.response?.data?.message || 'Failed to upload video');
      return '';
    }
  };

  // Handle video file input change: upload immediately and update lecture's videoFile with URL
  const handleLectureVideoChange = async (chapterIndex, lectureIndex, file) => {
    if (!file) return;
    const lectureId = formData.courseContent[chapterIndex].chapterContent[lectureIndex].lectureId;
    setVideoUploadProgress(prev => ({ ...prev, [lectureId]: 0 }));

    // Prepare FormData for upload
    const token = await getToken();
    const formDataUpload = new FormData();
    formDataUpload.append('video', file);
    formDataUpload.append('lectureData', JSON.stringify({ lectureId }));

    try {
      setUploadingLecture(lectureId);
      const { data } = await axios.post(
        `${backendUrl}/api/educator/upload-lecture`,
        formDataUpload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          },
          onUploadProgress: (progressEvent) => {
            if (progressEvent.total) {
              setVideoUploadProgress(prev => ({
                ...prev,
                [lectureId]: Math.round((progressEvent.loaded * 100) / progressEvent.total)
              }));
            }
          }
        }
      );
      setUploadingLecture(null);
      if (data.success) {
        // Update lecture's videoFile with cloudinary URL
        const updatedContent = Array.isArray(formData.courseContent) ? [...formData.courseContent] : [];
        updatedContent[chapterIndex].chapterContent[lectureIndex].videoFile = data.videoUrl;
        setFormData({ ...formData, courseContent: updatedContent });
        setVideoUploadProgress(prev => ({ ...prev, [lectureId]: 100 }));
      } else {
        toast.error(data.message || 'Failed to upload video');
      }
    } catch (error) {
      setUploadingLecture(null);
      toast.error(error?.response?.data?.message || 'Failed to upload video');
    }
  };

  const handleLectureVideoRemove = (chapterIndex, lectureIndex) => {
    const updatedContent = Array.isArray(formData.courseContent) ? [...formData.courseContent] : [];
    updatedContent[chapterIndex].chapterContent[lectureIndex].videoFile = null;
    setFormData({ ...formData, courseContent: updatedContent });
  };

  const addNewQuiz = (chapterIndex) => {
    const updatedContent = Array.isArray(formData.courseContent) ? [...formData.courseContent] : [];
    if (!updatedContent[chapterIndex].quizzes) {
      updatedContent[chapterIndex].quizzes = [];
    }
    
    updatedContent[chapterIndex].quizzes.push({
      quizId: Date.now().toString(),
      quizTitle: 'New Quiz',
      timeLimit: 30,
      passingScore: 70,
      questions: []
    });
    
    setFormData({ ...formData, courseContent: updatedContent });
  };

  const deleteQuiz = (chapterIndex, quizIndex) => {
    if (!window.confirm('Are you sure you want to delete this quiz?')) return;
    
    const updatedContent = Array.isArray(formData.courseContent) ? [...formData.courseContent] : [];
    updatedContent[chapterIndex].quizzes.splice(quizIndex, 1);
    setFormData({ ...formData, courseContent: updatedContent });
  };

  const addQuestion = (chapterIndex, quizIndex) => {
    const updatedContent = Array.isArray(formData.courseContent) ? [...formData.courseContent] : [];
    if (!updatedContent[chapterIndex].quizzes[quizIndex].questions) {
      updatedContent[chapterIndex].quizzes[quizIndex].questions = [];
    }

    updatedContent[chapterIndex].quizzes[quizIndex].questions.push({
      questionId: Date.now().toString(),
      questionText: '',
      options: [
        { optionId: Date.now() + '1', optionText: '', isCorrect: false },
        { optionId: Date.now() + '2', optionText: '', isCorrect: false }
      ],
      isMultipleChoice: false
    });

    setFormData({ ...formData, courseContent: updatedContent });
  };

  const addOption = (chapterIndex, quizIndex, questionIndex) => {
    const updatedContent = Array.isArray(formData.courseContent) ? [...formData.courseContent] : [];
    updatedContent[chapterIndex].quizzes[quizIndex].questions[questionIndex].options.push({
      optionId: Date.now().toString(),
      optionText: '',
      isCorrect: false
    });
    setFormData({ ...formData, courseContent: updatedContent });
  };

  const deleteQuestion = (chapterIndex, quizIndex, questionIndex) => {
    if (!window.confirm('Are you sure you want to delete this question?')) return;
    
    const updatedContent = Array.isArray(formData.courseContent) ? [...formData.courseContent] : [];
    updatedContent[chapterIndex].quizzes[quizIndex].questions.splice(questionIndex, 1);
    setFormData({ ...formData, courseContent: updatedContent });
  };

  // When submitting, upload any new video files and replace with URLs
  const handleSubmit = async () => {
    try {
      // Validate required fields
      if (!formData.mainCategory || !formData.subCategory) {
        toast.error('Both main category and sub category are required');
        return;
      }

      setIsSubmitting(true);

      // Deep copy to avoid mutating state
      const updatedData = JSON.parse(JSON.stringify(formData));

      // Ensure all videoFile fields are URLs (skip if already string)
      for (let chapter of updatedData.courseContent) {
        for (let lecture of chapter.chapterContent) {
          // If videoFile is not a string (should not happen now), skip or warn
          if (!lecture.videoFile || typeof lecture.videoFile !== 'string') {
            toast.error('Please wait for all videos to finish uploading before saving.');
            setIsSubmitting(false);
            return;
          }
          // Ensure lectureUrl is a string
          if (!lecture.lectureUrl) {
            lecture.lectureUrl = '';
          }
        }
      }

      await onUpdate(course._id, {
        ...updatedData,
        mainCategory: updatedData.mainCategory === 'Other' ? customMainCategory : updatedData.mainCategory,
        subCategory: (updatedData.mainCategory === 'Other' || updatedData.subCategory === 'Other') ? customSubCategory : updatedData.subCategory
      });
    } catch (error) {
      toast.error('Failed to update course');
    } finally {
      setIsSubmitting(false);
    }
  };

  const addNewChapter = () => {
    const updatedContent = Array.isArray(formData.courseContent) ? [...formData.courseContent] : [];
    updatedContent.push({
      chapterId: Date.now().toString(),
      chapterTitle: 'New Chapter',
      chapterContent: [], // Always initialize as array
      quizzes: [],
      chapterOrder: updatedContent.length + 1
    });
    setFormData({ ...formData, courseContent: updatedContent });
  };

  // Add deleteChapter function
  const deleteChapter = (chapterIndex) => {
    if (!window.confirm('Are you sure you want to delete this chapter?')) return;
    const updatedContent = Array.isArray(formData.courseContent) ? [...formData.courseContent] : [];
    updatedContent.splice(chapterIndex, 1);
    setFormData({ ...formData, courseContent: updatedContent });
  };

  // Add this function to handle attachment uploads for a lecture
  const handleAttachmentUpload = async (chapterId, lectureId, e) => {
    const file = e.target.files[0];
    if (!file) return;
    const lectureKey = `${chapterId}-${lectureId}`;
    setIsUploadingAttachment(prev => ({ ...prev, [lectureKey]: true }));
    setAttachmentUploadError(prev => ({ ...prev, [lectureKey]: '' }));
    setAttachmentUploadSuccess(prev => ({ ...prev, [lectureKey]: '' }));

    try {
      const token = await getToken();
      const formDataUpload = new FormData();
      formDataUpload.append('attachment', file);
      const { data } = await axios.post(
        `${backendUrl}/api/educator/upload-attachment`,
        formDataUpload,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      // Use safeCourseContent for lookup
      const chapterIndex = safeCourseContent.findIndex(c => String(c.chapterId) === String(chapterId));
      if (chapterIndex === -1) {
        setAttachmentUploadError(prev => ({ ...prev, [lectureKey]: 'Chapter not found.' }));
        setIsUploadingAttachment(prev => ({ ...prev, [lectureKey]: false }));
        return;
      }
      const lectureIndex = (safeCourseContent[chapterIndex].chapterContent || []).findIndex(l => String(l.lectureId) === String(lectureId));
      if (lectureIndex === -1) {
        setAttachmentUploadError(prev => ({ ...prev, [lectureKey]: 'Lecture not found.' }));
        setIsUploadingAttachment(prev => ({ ...prev, [lectureKey]: false }));
        return;
      }

      // Update the actual formData.courseContent state
      const updatedContent = Array.isArray(formData.courseContent) ? [...formData.courseContent] : [];
      if (!updatedContent[chapterIndex].chapterContent) updatedContent[chapterIndex].chapterContent = [];
      if (!updatedContent[chapterIndex].chapterContent[lectureIndex].attachments)
        updatedContent[chapterIndex].chapterContent[lectureIndex].attachments = [];
      updatedContent[chapterIndex].chapterContent[lectureIndex].attachments.push({
        fileName: file.name,
        fileType: file.type,
        fileUrl: data.fileUrl
      });
      setFormData({ ...formData, courseContent: updatedContent });
      setAttachmentUploadSuccess(prev => ({ ...prev, [lectureKey]: 'Attachment uploaded successfully!' }));
    } catch (error) {
      let message = 'Failed to upload attachment';
      if (error.response && error.response.data && error.response.data.message) {
        message = error.response.data.message;
      } else if (error.message) {
        message = error.message;
      }
      setAttachmentUploadError(prev => ({ ...prev, [lectureKey]: message }));
    } finally {
      setIsUploadingAttachment(prev => ({ ...prev, [lectureKey]: false }));
    }
  };

  // Defensive initialization for all chapters before rendering (optional, for extra safety):
  const safeCourseContent = (Array.isArray(formData.courseContent) ? formData.courseContent : []).map(chapter => ({
    ...chapter,
    chapterContent: Array.isArray(chapter.chapterContent) ? chapter.chapterContent : [],
  }));

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg w-full max-w-4xl h-[85vh] flex flex-col">
        {/* Sticky Header */}
        <div className="sticky top-0 bg-white px-6 py-4 border-b flex items-center justify-between z-10">
          <h2 className="text-xl font-bold">Edit Course</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tab Navigation - Sticky */}
        <div className="sticky top-[73px] bg-white z-10 px-6 border-b">
          <div className="flex">
            <button
              className={`px-4 py-2 ${activeTab === 'basic' ? 'border-b-2 border-green-600 text-green-600' : ''}`}
              onClick={() => setActiveTab('basic')}
            >
              Basic Details
            </button>
            <button
              className={`px-4 py-2 ${activeTab === 'content' ? 'border-b-2 border-green-600 text-green-600' : ''}`}
              onClick={() => setActiveTab('content')}
            >
              Course Content
            </button>
            <button
              className={`px-4 py-2 ${activeTab === 'quiz' ? 'border-b-2 border-green-600 text-green-600' : ''}`}
              onClick={() => setActiveTab('quiz')}
            >
              Quizzes
            </button>
          </div>
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {/* Basic Details Tab */}
          {activeTab === 'basic' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Course Title</label>
                  <input
                    type="text"
                    value={formData.courseTitle}
                    onChange={(e) => setFormData({...formData, courseTitle: e.target.value})}
                    className="w-full p-2 border rounded focus:ring-1 focus:ring-green-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Course Price (LKR)</label>
                  <input
                    type="number"
                    value={formData.coursePrice}
                    onChange={(e) => setFormData({...formData, coursePrice: e.target.value})}
                    className="w-full p-2 border rounded focus:ring-1 focus:ring-green-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Main Category</label>
                <select
                  value={formData.mainCategory}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      mainCategory: e.target.value,
                      subCategory: e.target.value === 'Other' ? 'Other' : '',
                    });
                    setCustomMainCategory('');
                    setCustomSubCategory('');
                  }}
                  className="w-full p-2 border rounded focus:ring-1 focus:ring-green-500"
                  required
                >
                  <option value="">Select a main category</option>
                  {Object.keys(COURSE_CATEGORIES).map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                  <option value="Other">Other</option>
                </select>
                {formData.mainCategory === 'Other' && (
                  <input
                    type="text"
                    value={customMainCategory}
                    onChange={e => setCustomMainCategory(e.target.value)}
                    className="mt-2 w-full p-2 border rounded focus:ring-1 focus:ring-green-500"
                    placeholder="Enter custom main category"
                    required
                  />
                )}
              </div>

              {formData.mainCategory && (
                <div>
                  <label className="block text-sm font-medium mb-1">Sub Category</label>
                  <select
                    value={formData.mainCategory === 'Other' ? 'Other' : formData.subCategory}
                    onChange={(e) => {
                      setFormData({
                        ...formData,
                        subCategory: e.target.value
                      });
                      setCustomSubCategory('');
                    }}
                    className="w-full p-2 border rounded focus:ring-1 focus:ring-green-500"
                    required
                    disabled={formData.mainCategory === 'Other'}
                  >
                    <option value="">Select a sub category</option>
                    {formData.mainCategory !== 'Other' &&
                      COURSE_CATEGORIES[formData.mainCategory]?.map(sub => (
                        <option key={sub} value={sub}>{sub}</option>
                      ))}
                    {formData.mainCategory !== 'Other' && <option value="Other">Other</option>}
                    {formData.mainCategory === 'Other' && <option value="Other">Other</option>}
                  </select>
                  {/* Always show custom subcategory input if mainCategory is Other */}
                  {formData.mainCategory === 'Other' ? (
                    <input
                      type="text"
                      value={customSubCategory}
                      onChange={e => setCustomSubCategory(e.target.value)}
                      className="mt-2 w-full p-2 border rounded focus:ring-1 focus:ring-green-500"
                      placeholder="Enter custom sub category"
                      required
                    />
                  ) : (
                    formData.subCategory === 'Other' && (
                      <input
                        type="text"
                        value={customSubCategory}
                        onChange={e => setCustomSubCategory(e.target.value)}
                        className="mt-2 w-full p-2 border rounded focus:ring-1 focus:ring-green-500"
                        placeholder="Enter custom sub category"
                        required
                      />
                    )
                  )}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={formData.courseDescription}
                  onChange={(e) => setFormData({...formData, courseDescription: e.target.value})}
                  className="w-full p-2 border rounded h-32 focus:ring-1 focus:ring-green-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Discount (%)</label>
                  <input
                    type="number"
                    value={formData.discount}
                    onChange={(e) => setFormData({...formData, discount: e.target.value})}
                    className="w-full p-2 border rounded focus:ring-1 focus:ring-green-500"
                    min="0"
                    max="100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Course Image</label>
                  <div className="flex items-center gap-4">
                    <input
                      type="file"
                      onChange={handleImageChange}
                      className="hidden"
                      id="courseImage"
                      accept="image/*"
                    />
                    <label
                      htmlFor="courseImage"
                      className="px-4 py-2 bg-gray-100 rounded cursor-pointer hover:bg-gray-200"
                    >
                      Choose Image
                    </label>
                    {previewImage && (
                      <img src={previewImage} alt="Preview" className="h-20 w-20 object-cover rounded" />
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Course Content Tab */}
          {activeTab === 'content' && (
            <div className="space-y-6">
              <div className="bg-blue-50 p-4 rounded-lg mb-6">
                <h3 className="font-medium text-blue-800 mb-2">Course Structure Guide</h3>
                <ul className="text-sm text-blue-600 space-y-1">
                  <li>• Create chapters to organize your course content</li>
                  <li>• Add lectures within each chapter</li>
                  <li>• Upload video content for each lecture</li>
                  <li>• Mark preview lectures to showcase your course</li>
                </ul>
              </div>

              {safeCourseContent.map((chapter, chapterIndex) => (
                <div key={chapter.chapterId} className="border rounded-lg p-4 bg-white shadow-sm">
                  <div className="flex justify-between items-center mb-4 bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="font-medium text-gray-500">Chapter {chapterIndex + 1}</span>
                      <input
                        type="text"
                        value={chapter.chapterTitle}
                        onChange={(e) => {
                          const updatedContent = Array.isArray(formData.courseContent) ? [...formData.courseContent] : [];
                          updatedContent[chapterIndex].chapterTitle = e.target.value;
                          setFormData({ ...formData, courseContent: updatedContent });
                        }}
                        className="w-full p-2 border rounded focus:ring-1 focus:ring-green-500"
                        placeholder="Enter chapter title"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          const updatedContent = Array.isArray(formData.courseContent) ? [...formData.courseContent] : [];
                          if (!updatedContent[chapterIndex].chapterContent) {
                            updatedContent[chapterIndex].chapterContent = [];
                          }
                          updatedContent[chapterIndex].chapterContent.push({
                            lectureId: Date.now().toString(),
                            lectureTitle: 'New Lecture',
                            lectureDuration: 0,
                            isPreviewFree: false,
                            videoFile: '', // Ensure videoFile is a string
                            lectureUrl: '', // Ensure lectureUrl is a string
                            lectureOrder: updatedContent[chapterIndex].chapterContent.length + 1
                          });
                          setFormData({ ...formData, courseContent: updatedContent });
                        }}
                        className="text-green-600 hover:text-green-700 text-sm font-medium px-3 py-1 border border-green-600 rounded-md hover:bg-green-50"
                      >
                        + New Lecture
                      </button>
                      <button
                        onClick={() => deleteChapter(chapterIndex)}
                        className="text-red-600 hover:text-red-700"
                        title="Delete Chapter"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4 ml-6">
                    {(chapter.chapterContent || []).map((lecture, lectureIndex) => (
                      <div key={lecture.lectureId} className="border p-4 rounded-lg bg-gray-50">
                        <div className="flex items-start gap-4">
                          <span className="text-sm text-gray-500 mt-2">Lecture {lectureIndex + 1}</span>
                          <div className="flex-1 space-y-3">
                            <input
                              type="text"
                              value={lecture.lectureTitle}
                              onChange={(e) => {
                                const updatedContent = Array.isArray(formData.courseContent) ? [...formData.courseContent] : [];
                                updatedContent[chapterIndex].chapterContent[lectureIndex].lectureTitle = e.target.value;
                                setFormData({ ...formData, courseContent: updatedContent });
                              }}
                              placeholder="Lecture Title"
                              className="w-full p-2 border rounded focus:ring-1 focus:ring-green-500"
                            />
                            
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="block text-sm text-gray-600 mb-1">Duration (minutes)</label>
                                <input
                                  type="number"
                                  value={lecture.lectureDuration}
                                  onChange={(e) => {
                                    const updatedContent = Array.isArray(formData.courseContent) ? [...formData.courseContent] : [];
                                    updatedContent[chapterIndex].chapterContent[lectureIndex].lectureDuration = e.target.value;
                                    setFormData({ ...formData, courseContent: updatedContent });
                                  }}
                                  className="w-full p-2 border rounded focus:ring-1 focus:ring-green-500"
                                  min="0"
                                />
                              </div>
                              <div>
                                <label className="block text-sm text-gray-600 mb-1">Video Content</label>
                                <input
                                  type="file"
                                  onChange={(e) => handleLectureVideoChange(chapterIndex, lectureIndex, e.target.files[0])}
                                  accept="video/*"
                                  className="w-full p-1 text-sm"
                                />
                                {videoUploadProgress[lecture.lectureId] !== undefined && (
                                  <div className="text-xs text-green-600 mt-1">
                                    Uploading: {videoUploadProgress[lecture.lectureId]}%
                                    {uploadingLecture === lecture.lectureId && (
                                      <div className="w-full bg-gray-200 rounded h-2 mt-1">
                                        <div
                                          className="bg-green-500 h-2 rounded"
                                          style={{ width: `${videoUploadProgress[lecture.lectureId]}%` }}
                                        />
                                      </div>
                                    )}
                                  </div>
                                )}
                                {lecture.videoFile && typeof lecture.videoFile === 'string' && (
                                  <div className="text-xs text-blue-600 mt-1 break-all">
                                    Video uploaded: <a href={lecture.videoFile} target="_blank" rel="noopener noreferrer">View</a>
                                  </div>
                                )}
                              </div>
                            </div>

                            <label className="flex items-center gap-2 text-sm text-gray-600">
                              <input
                                type="checkbox"
                                checked={lecture.isPreviewFree}
                                onChange={(e) => {
                                  const updatedContent = Array.isArray(formData.courseContent) ? [...formData.courseContent] : [];
                                  updatedContent[chapterIndex].chapterContent[lectureIndex].isPreviewFree = e.target.checked;
                                  setFormData({ ...formData, courseContent: updatedContent });
                                }}
                                className="rounded text-green-600"
                              />
                              Make this lecture free for preview
                            </label>
                          </div>
                          <button
                            onClick={() => openLecturePopup(chapter.chapterId, lectureIndex)}
                            className="text-blue-500 hover:underline ml-2"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm('Are you sure you want to delete this lecture?')) {
                                const updatedContent = Array.isArray(formData.courseContent) ? [...formData.courseContent] : [];
                                updatedContent[chapterIndex].chapterContent.splice(lectureIndex, 1);
                                setFormData({ ...formData, courseContent: updatedContent });
                              }
                            }}
                            className="text-red-600 hover:text-red-700"
                            title="Delete Lecture"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                        <div className="mb-2">
                          <label className="block text-xs text-gray-600 mb-1">Attachments</label>
                          <input
                            type="file"
                            onChange={e => handleAttachmentUpload(chapter.chapterId, lecture.lectureId, e)}
                            className="block w-full border rounded py-1 px-2 text-xs"
                            multiple={false}
                            accept="*/*"
                            disabled={isUploadingAttachment[`${chapter.chapterId}-${lecture.lectureId}`]}
                          />
                          {isUploadingAttachment[`${chapter.chapterId}-${lecture.lectureId}`] && (
                            <div className="text-xs text-blue-600 mt-1">Uploading...</div>
                          )}
                          {attachmentUploadError && attachmentUploadError[`${chapter.chapterId}-${lecture.lectureId}`] && (
                            <div className="text-xs text-red-600 mt-1">{attachmentUploadError[`${chapter.chapterId}-${lecture.lectureId}`]}</div>
                          )}
                          {attachmentUploadSuccess && attachmentUploadSuccess[`${chapter.chapterId}-${lecture.lectureId}`] && (
                            <div className="text-xs text-green-600 mt-1">{attachmentUploadSuccess[`${chapter.chapterId}-${lecture.lectureId}`]}</div>
                          )}
                          <ul className="mt-2 space-y-1">
                            {(lecture.attachments || []).map((att, idx) => (
                              <li key={idx} className="flex items-center gap-2 text-xs">
                                <a href={att.fileUrl} target="_blank" rel="noopener noreferrer" className="underline">{att.fileName}</a>
                                <button
                                  type="button"
                                  className="text-red-500 hover:underline"
                                  onClick={() => {
                                    const updatedContent = Array.isArray(formData.courseContent) ? [...formData.courseContent] : [];
                                    updatedContent[chapterIndex].chapterContent[lectureIndex].attachments = (lecture.attachments || []).filter((_, i) => i !== idx);
                                    setFormData({ ...formData, courseContent: updatedContent });
                                  }}
                                >Remove</button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <button
                onClick={addNewChapter}
                className="w-full py-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:text-gray-800 hover:border-gray-400 flex items-center justify-center gap-2 bg-gray-50 hover:bg-gray-100"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Add New Chapter
              </button>
            </div>
          )}

          {/* Quizzes Tab */}
          {activeTab === 'quiz' && (
            <div className="space-y-6">
              {safeCourseContent.map((chapter, chapterIndex) => (
                <div key={chapter.chapterId} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-medium">{chapter.chapterTitle} - Quizzes</h3>
                    <button
                      onClick={() => addNewQuiz(chapterIndex)}
                      className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700"
                    >
                      Add Quiz
                    </button>
                  </div>
                  
                  <div className="space-y-6">
                    {chapter.quizzes?.map((quiz, quizIndex) => (
                      <div key={quiz.quizId} className="p-4 bg-gray-50 rounded-lg relative">
                        {/* Quiz Header */}
                        <div className="border-b pb-4 mb-4">
                          <div className="flex justify-between items-start mb-4">
                            <h4 className="font-medium">Quiz Settings</h4>
                            <button
                              onClick={() => deleteQuiz(chapterIndex, quizIndex)}
                              className="text-red-600 hover:text-red-800"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-4">
                            <input
                              type="text"
                              value={quiz.quizTitle}
                              onChange={(e) => {
                                const updatedContent = Array.isArray(formData.courseContent) ? [...formData.courseContent] : [];
                                updatedContent[chapterIndex].quizzes[quizIndex].quizTitle = e.target.value;
                                setFormData({ ...formData, courseContent: updatedContent });
                              }}
                              className="w-full p-2 border rounded"
                              placeholder="Quiz Title"
                            />
                            <input
                              type="number"
                              value={quiz.timeLimit}
                              onChange={(e) => {
                                const updatedContent = Array.isArray(formData.courseContent) ? [...formData.courseContent] : [];
                                updatedContent[chapterIndex].quizzes[quizIndex].timeLimit = e.target.value;
                                setFormData({ ...formData, courseContent: updatedContent });
                              }}
                              className="w-full p-2 border rounded"
                              placeholder="Time (minutes)"
                              min="1"
                            />
                            <input
                              type="number"
                              value={quiz.passingScore}
                              onChange={(e) => {
                                const updatedContent = Array.isArray(formData.courseContent) ? [...formData.courseContent] : [];
                                updatedContent[chapterIndex].quizzes[quizIndex].passingScore = e.target.value;
                                setFormData({ ...formData, courseContent: updatedContent });
                              }}
                              className="w-full p-2 border rounded"
                              placeholder="Pass Score (%)"
                              min="0"
                              max="100"
                            />
                          </div>
                        </div>

                        {/* Questions Section */}
                        <div className="space-y-6">
                          {quiz.questions?.map((question, questionIndex) => (
                            <div key={question.questionId} className="border p-4 rounded bg-white">
                              <div className="flex justify-between items-start mb-4">
                                <input
                                  type="text"
                                  value={question.questionText}
                                  onChange={(e) => {
                                    const updatedContent = Array.isArray(formData.courseContent) ? [...formData.courseContent] : [];
                                    updatedContent[chapterIndex].quizzes[quizIndex].questions[questionIndex].questionText = e.target.value;
                                    setFormData({ ...formData, courseContent: updatedContent });
                                  }}
                                  className="flex-1 p-2 border rounded mr-2"
                                  placeholder="Question Text"
                                />
                                <button
                                  onClick={() => deleteQuestion(chapterIndex, quizIndex, questionIndex)}
                                  className="text-red-600 hover:text-red-800"
                                >
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                  </svg>
                                </button>
                              </div>

                              {/* Options */}
                              <div className="space-y-2 ml-4">
                                {question.options.map((option, optionIndex) => (
                                  <div key={option.optionId} className="flex items-center gap-2">
                                    <input
                                      type="text"
                                      value={option.optionText}
                                      onChange={(e) => {
                                        const updatedContent = Array.isArray(formData.courseContent) ? [...formData.courseContent] : [];
                                        // Fix: Use correct indices for question and option
                                        updatedContent[chapterIndex].quizzes[quizIndex].questions[questionIndex].options[optionIndex].optionText = e.target.value;
                                        setFormData({ ...formData, courseContent: updatedContent });
                                      }}
                                      className="flex-1 p-2 border rounded"
                                      placeholder={`Option ${optionIndex + 1}`}
                                    />
                                    <label className="flex items-center gap-1">
                                      <input
                                        type="checkbox"
                                        checked={option.isCorrect}
                                        onChange={(e) => {
                                          const updatedContent = Array.isArray(formData.courseContent) ? [...formData.courseContent] : [];
                                          updatedContent[chapterIndex].quizzes[quizIndex].questions[questionIndex].options[optionIndex].isCorrect = e.target.checked;
                                          setFormData({ ...formData, courseContent: updatedContent });
                                        }}
                                      />
                                      Correct
                                    </label>
                                  </div>
                                ))}
                                <button
                                  onClick={() => addOption(chapterIndex, quizIndex, questionIndex)}
                                  className="text-sm text-blue-600 hover:text-blue-800 mt-2"
                                >
                                  + Add Option
                                </button>
                              </div>
                            </div>
                          ))}
                          <button
                            onClick={() => addQuestion(chapterIndex, quizIndex)}
                            className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:text-gray-700 hover:border-gray-400"
                          >
                            + Add Question
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="sticky bottom-0 bg-white px-6 py-4 border-t flex justify-end gap-4">
          <button
            onClick={onClose}
            className="px-6 py-2 border rounded hover:bg-gray-50"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-green-300"
          >
            {isSubmitting ? 'Updating...' : 'Update Course'}
          </button>
        </div>
      </div>
    </div>
  );
};

const CreateGroupModal = ({ onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name) {
      return toast.error('Group name is required');
    }

    setIsSubmitting(true);
    try {
      await onCreate({ name, description, isPublic });
      setName('');
      setDescription('');
      setIsPublic(false);
    } catch (error) {
      toast.error('Failed to create group');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg w-full max-w-md p-6">
        <h3 className="text-lg font-medium mb-4">Create Study Group</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Group Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-2 border rounded focus:ring-1 focus:ring-green-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2 border rounded h-20 focus:ring-1 focus:ring-green-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="rounded text-green-600"
            />
            <span className="text-sm text-gray-700">Make this group public</span>
          </div>
          <div className="flex justify-end gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 border rounded hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-green-300"
            >
              {isSubmitting ? 'Creating...' : 'Create Group'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MyCourse;


