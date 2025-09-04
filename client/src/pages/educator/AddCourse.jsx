import React, { useState, useContext } from 'react';
import { assets } from '../../assets/assets';
import { AppContext } from '../../context/AppContext';
import { toast } from 'react-toastify';
import axios from 'axios';
import uniqid from 'uniqid';
import { COURSE_CATEGORIES } from '../../constants/courseCategories';

const AddCourse = () => {
  const { backendUrl, getToken } = useContext(AppContext)

  const [courseTitle, setCourseTitle] = useState('')
  const [coursePrice, setCoursePrice] = useState(0)
  const [discount, setDiscount] = useState(0)
  const [image, setImage] = useState(null)
  const [chapters, setChapters] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [currentChapterId, setCurrentChapterId] = useState(null)
  const [lectureDetails, setLectureDetails] = useState(
    {
      lectureTitle: '',
      lectureDuration: '',
      isPreviewFree: false,
      videoFile: null,
      attachments: [] // New: attachments array
    }
  )
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0); // Add this state
  const [showQuizPopup, setShowQuizPopup] = useState(false);
  const [quizData, setQuizData] = useState({
    quizTitle: '',
    questions: [],
    timeLimit: 30,
    passingScore: 70
  });
  const [courseDescription, setCourseDescription] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('basic'); // ['basic', 'content', 'preview']
  const [mainCategory, setMainCategory] = useState('');
  const [subCategory, setSubCategory] = useState('');
  const [customMainCategory, setCustomMainCategory] = useState(''); // For custom main category
  const [customSubCategory, setCustomSubCategory] = useState('');   // For custom sub category
  const [isUploadingAttachment, setIsUploadingAttachment] = useState(false);

  const handleChapter = (action, chapterId) => {
    if (action === 'add') {
      const title = prompt('Enter Chapter Name:');
      if (title) {
        const newChapter = {
          chapterId: uniqid(),
          chapterTitle: title,
          chapterContent: [],
          collapsed: false,
          chapterOrder: chapters.length > 0 ? chapters.slice(-1)[0].chapterOrder + 1 : 1,

        };
        setChapters([...chapters, newChapter]);
      }
    } else if (action === 'remove') {
      setChapters(chapters.filter((chapter) => chapter.chapterId !== chapterId));

    } else if (action === 'toggle') {
      setChapters(
        chapters.map((chapter) =>
          chapter.chapterId === chapterId ? { ...chapter, collapsed: !chapter.collapsed } : chapter)
      );
    }

  };

  const handleLecture = (action, chapterId, lectureIndex) => {
    if (action === 'add') {
      setCurrentChapterId(chapterId);
      setShowPopup(true);
    } else if (action === 'remove') {
      setChapters(
        chapters.map((chapter) => {
          if (chapter.chapterId === chapterId) {
            chapter.chapterContent.splice(lectureIndex, 1);
          }
          return chapter;
        })
      );
    }
  };

  // Add this function to handle video file selection
  const handleVideoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLectureDetails(prev => ({
        ...prev,
        videoFile: file,
        lectureUrl: URL.createObjectURL(file) // Create temporary preview URL
      }));
    }
  };

  // Add this function to handle attachment uploads
  const handleAttachmentUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsUploadingAttachment(true);
    try {
      const token = await getToken();
      const formData = new FormData();
      formData.append('attachment', file);
      const { data } = await axios.post(
        `${backendUrl}/api/educator/upload-attachment`,
        formData,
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
            fileName: file.name, // Use the original file name from the File object
            fileType: file.type, // Use the original file type from the File object
            fileUrl: data.fileUrl
          }]
        }));
      } else {
        toast.error(data.message || 'Failed to upload attachment');
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to upload attachment');
    } finally {
      setIsUploadingAttachment(false);
    }
  };

  // Modify the addLecture function
  const addLecture = async () => {
    try {
      setIsUploading(true);
      setUploadProgress(0);

      if (!lectureDetails.videoFile || !lectureDetails.lectureTitle || !lectureDetails.lectureDuration) {
        toast.error('Please fill all required fields');
        setIsUploading(false);
        return;
      }

      if (lectureDetails.videoFile.size > 1024 * 1024 * 1024) {
        toast.error('Video file size must be less than 1GB');
        setIsUploading(false);
        return;
      }

      const token = await getToken();
      const formData = new FormData();

      formData.append('video', lectureDetails.videoFile);

      // Add lecture metadata
      const lectureId = uniqid();
      const lectureData = {
        lectureId,
        lectureTitle: lectureDetails.lectureTitle,
        lectureDuration: parseInt(lectureDetails.lectureDuration),
        isPreviewFree: Boolean(lectureDetails.isPreviewFree),
        lectureOrder: chapters.find(c => c.chapterId === currentChapterId)?.chapterContent.length + 1 || 1,
        chapterId: currentChapterId
      };

      formData.append('lectureData', JSON.stringify(lectureData));

      const { data } = await axios.post(
        `${backendUrl}/api/educator/upload-lecture`,
        formData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          },
          onUploadProgress: (progressEvent) => {
            if (progressEvent.total) {
              setUploadProgress(Math.round((progressEvent.loaded * 100) / progressEvent.total));
            }
          }
        }
      );

      if (data.success) {
        const newLecture = {
          ...lectureData,
          videoFile: data.videoUrl,
          attachments: lectureDetails.attachments || []
        };

        setChapters(chapters.map(chapter => {
          if (chapter.chapterId === currentChapterId) {
            return {
              ...chapter,
              chapterContent: [...chapter.chapterContent, newLecture]
            };
          }
          return chapter;
        }));

        toast.success('Lecture added successfully');
        setShowPopup(false);
        setLectureDetails({
          lectureTitle: '',
          lectureDuration: '',
          isPreviewFree: false,
          videoFile: null,
          attachments: [] // Reset attachments on success
        });
        setUploadProgress(0);
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error?.response?.data?.message || 'Failed to upload video');
      setUploadProgress(0);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    try {
      e.preventDefault();
      
      // Validate required fields
      if (!courseTitle.trim()) {
        toast.error('Please enter course title');
        return;
      }

      if (!courseDescription.trim()) {
        toast.error('Please enter course description');
        return;
      }

      if (!coursePrice || coursePrice <= 0) {
        toast.error('Please enter a valid course price');
        return;
      }

      if (!discount || discount < 0 || discount > 100) {
        toast.error('Please enter a valid discount percentage (0-100)');
        return;
      }

      if (!image) {
        toast.error('Please select a course thumbnail');
        return;
      }

      if (!chapters.length) {
        toast.error('Please add at least one chapter');
        return;
      }

      // Validate chapters have content
      const emptyChapters = chapters.filter(chapter => !chapter.chapterContent.length);
      if (emptyChapters.length) {
        toast.error('Each chapter must have at least one lecture');
        return;
      }

      const token = await getToken();
      if (!token) {
        toast.error('Authorization required');
        return;
      }

      const courseData = {
        courseTitle,
        courseDescription,  // Use courseDescription directly
        mainCategory: mainCategory === 'Other' ? customMainCategory : mainCategory,
        subCategory: (mainCategory === 'Other' || subCategory === 'Other') ? customSubCategory : subCategory,
        coursePrice: Number(coursePrice),
        discount: Number(discount),
        courseContent: chapters.map(chapter => ({
          ...chapter,
          chapterContent: chapter.chapterContent.map(lecture => ({
            ...lecture,
            lectureDuration: Number(lecture.lectureDuration)
          }))
        }))
      };

      const formData = new FormData();
      formData.append('courseData', JSON.stringify(courseData));
      formData.append('image', image);
  
      const { data } = await axios.post(
        `${backendUrl}/api/educator/add-course`,
        formData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );
  
      if (data.success) {
        toast.success('Course created successfully');
        // Reset form without quillRef
        setCourseTitle('');
        setCourseDescription('');
        setCoursePrice(0);
        setDiscount(0);
        setImage(null);
        setChapters([]);
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      console.error('Course creation error:', error);
      toast.error(error.response?.data?.message || 'Failed to create course');
    }
  };

  const addQuizToChapter = (chapterId) => {
    const newQuiz = {
      ...quizData,
      quizId: uniqid(),
      questions: quizData.questions.map(q => ({
        ...q,
        questionId: uniqid(),
        options: q.options.map(opt => ({
          ...opt,
          optionId: uniqid()
        }))
      }))
    };

    setChapters(chapters.map(chapter => {
      if (chapter.chapterId === chapterId) {
        // Ensure quizzes array exists
        const quizzes = Array.isArray(chapter.quizzes) ? chapter.quizzes : [];
        return {
          ...chapter,
          quizzes: [...quizzes, newQuiz]
        };
      }
      return chapter;
    }));

    setShowQuizPopup(false);
    setQuizData({
      quizTitle: '',
      questions: [],
      timeLimit: 30,
      passingScore: 70
    });
  };

  const addQuestionToQuiz = () => {
    setQuizData(prev => ({
      ...prev,
      questions: [
        ...prev.questions,
        {
          questionText: '',
          options: [],
          isMultipleChoice: false
        }
      ]
    }));
  };

  // Mobile-only message
  if (window.innerWidth < 768) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white rounded-xl shadow-md p-8 max-w-md w-full text-center">
          <h2 className="text-xl font-bold mb-4 text-gray-900">PC Version Required</h2>
          <p className="text-gray-700 mb-2">
            Please use the desktop/PC version to add a course or edit course details.
          </p>
          <p className="text-gray-500 text-sm">
            Course creation and editing is only available on larger screens for the best experience.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gray-50'>
      <div className='max-w-5xl mx-auto px-4 py-8'>
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-2xl font-bold text-gray-800">Create New Course</h1>
          </div>

          {/* Tab Navigation */}
          <div className="border-b mb-6">
            <div className="flex space-x-8">
              <button
                className={`pb-4 px-2 ${
                  activeTab === 'basic'
                    ? 'border-b-2 border-green-600 text-green-600 font-medium'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('basic')}
              >
                Basic Details
              </button>
              <button
                className={`pb-4 px-2 ${
                  activeTab === 'content'
                    ? 'border-b-2 border-green-600 text-green-600 font-medium'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('content')}
              >
                Course Content
              </button>
              <button
                className={`pb-4 px-2 ${
                  activeTab === 'preview'
                    ? 'border-b-2 border-green-600 text-green-600 font-medium'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('preview')}
              >
                Preview & Price
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Details Tab */}
            {activeTab === 'basic' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Course Title
                  </label>
                  <input
                    type="text"
                    value={courseTitle}
                    onChange={e => setCourseTitle(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="e.g., Complete Web Development 2024"
                    required
                  />
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Main Category
                    </label>
                    <select
                      value={mainCategory}
                      onChange={(e) => {
                        setMainCategory(e.target.value);
                        if (e.target.value === 'Other') {
                          setSubCategory('Other');
                        } else {
                          setSubCategory('');
                        }
                        setCustomMainCategory('');
                        setCustomSubCategory('');
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      required
                    >
                      <option value="">Select a main category</option>
                      {Object.keys(COURSE_CATEGORIES).map(category => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                      <option value="Other">Other</option>
                    </select>
                    {mainCategory === 'Other' && (
                      <input
                        type="text"
                        value={customMainCategory}
                        onChange={e => setCustomMainCategory(e.target.value)}
                        className="mt-2 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        placeholder="Enter custom main category"
                        required
                      />
                    )}
                  </div>

                  {mainCategory && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Sub Category
                      </label>
                      <select
                        value={mainCategory === 'Other' ? 'Other' : subCategory}
                        onChange={(e) => {
                          setSubCategory(e.target.value);
                          setCustomSubCategory('');
                        }}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        required
                        disabled={mainCategory === 'Other'}
                      >
                        <option value="">Select a sub category</option>
                        {mainCategory !== 'Other' &&
                          COURSE_CATEGORIES[mainCategory]?.map(sub => (
                            <option key={sub} value={sub}>{sub}</option>
                          ))}
                        {mainCategory !== 'Other' && <option value="Other">Other</option>}
                        {mainCategory === 'Other' && <option value="Other">Other</option>}
                      </select>
                      {/* Always show custom subcategory input if mainCategory is Other */}
                      {mainCategory === 'Other' ? (
                        <input
                          type="text"
                          value={customSubCategory}
                          onChange={e => setCustomSubCategory(e.target.value)}
                          className="mt-2 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                          placeholder="Enter custom sub category"
                          required
                        />
                      ) : (
                        subCategory === 'Other' && (
                          <input
                            type="text"
                            value={customSubCategory}
                            onChange={e => setCustomSubCategory(e.target.value)}
                            className="mt-2 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                            placeholder="Enter custom sub category"
                            required
                          />
                        )
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Course Description
                  </label>
                  <div className="mt-1 relative">
                    <textarea
                      value={courseDescription}
                      onChange={(e) => setCourseDescription(e.target.value)}
                      rows={8}
                      className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm p-4 resize-y"
                      placeholder="Enter a detailed description of your course..."
                      required
                    />
                    <div className="absolute bottom-2 right-2 text-sm text-gray-500">
                      {courseDescription.length}/2000
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setActiveTab('content')}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Next: Add Content
                  </button>
                </div>
              </div>
            )}

            {/* Course Content Tab */}
            {activeTab === 'content' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Course Content</h3>
                  <button
                    type="button"
                    onClick={() => handleChapter('add')}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                  >
                    Add Chapter
                  </button>
                </div>

                <div className="space-y-4">
                  {chapters.map((chapter, chapterIndex) => (
                    <div key={chapter.chapterId} className="border border-gray-200 rounded-lg overflow-hidden">
                      <div className="bg-gray-50 px-4 py-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleChapter('toggle', chapter.chapterId)}
                            className="text-gray-500 hover:text-gray-700"
                          >
                            <svg className={`w-5 h-5 transform transition-transform ${chapter.collapsed ? '-rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                            </svg>
                          </button>
                          <span className="font-medium text-gray-900">Chapter {chapterIndex + 1}: {chapter.chapterTitle}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleChapter('remove', chapter.chapterId)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>

                      {!chapter.collapsed && (
                        <div className="p-4 space-y-4">
                          {chapter.chapterContent.map((lecture, lectureIndex) => (
                            <div key={lectureIndex} className="flex justify-between items-center mb-2">
                              <span>
                                {lectureIndex + 1}. {lecture.lectureTitle} - {lecture.lectureDuration} mins
                                {lecture.isPreviewFree && <span className="ml-2 text-green-600">(Free Preview)</span>}
                              </span>
                              <img
                                src={assets.cross_icon}
                                alt="Remove"
                                onClick={() => handleLecture('remove', chapter.chapterId, lectureIndex)}
                                className="w-5 h-5 cursor-pointer"
                              />
                            </div>
                          ))}
                          
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleLecture('add', chapter.chapterId)}
                              className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                            >
                              Add Lecture
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCurrentChapterId(chapter.chapterId);
                                setShowQuizPopup(true);
                              }}
                              className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-blue-600 bg-blue-50 hover:bg-blue-100"
                            >
                              Add Quiz
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Show quizzes if any */}
                      {!chapter.collapsed && Array.isArray(chapter.quizzes) && chapter.quizzes.length > 0 && (
                        <div className="p-4 border-t border-gray-200 mt-4">
                          <h4 className="font-semibold text-gray-700 mb-2">Quizzes</h4>
                          {chapter.quizzes.map((quiz, quizIdx) => (
                            <div key={quiz.quizId} className="p-3 mb-2 bg-blue-50 rounded">
                              <div className="flex justify-between items-center">
                                <span className="font-medium">{quiz.quizTitle || 'Untitled Quiz'}</span>
                                <span className="text-xs text-gray-500">
                                  {quiz.questions.length} questions | {quiz.timeLimit} min | Pass: {quiz.passingScore}%
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex justify-between mt-6">
                  <button
                    type="button"
                    onClick={() => setActiveTab('basic')}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('preview')}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Next: Preview & Price
                  </button>
                </div>
              </div>
            )}

            {/* Preview & Price Tab */}
            {activeTab === 'preview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Course Thumbnail
                    </label>
                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg">
                      <div className="space-y-1 text-center">
                        {image ? (
                          <div className="relative">
                            <img
                              src={URL.createObjectURL(image)}
                              alt="Preview"
                              className="mx-auto h-32 w-auto rounded"
                            />
                            <button
                              type="button"
                              onClick={() => setImage(null)}
                              className="absolute top-0 right-0 -mt-2 -mr-2 bg-red-500 text-white rounded-full p-1"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                        ) : (
                          <>
                            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 48 48">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" />
                            </svg>
                            <div className="flex text-sm text-gray-600">
                              <label htmlFor="thumbnail" className="relative cursor-pointer bg-white rounded-md font-medium text-green-600 hover:text-green-500">
                                <span>Upload a file</span>
                                <input
                                  id="thumbnail"
                                  type="file"
                                  className="sr-only"
                                  onChange={e => setImage(e.target.files[0])}
                                  accept="image/*"
                                />
                              </label>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Course Price (LKR)
                      </label>
                      <input
                        type="number"
                        value={coursePrice}
                        onChange={e => setCoursePrice(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        placeholder="0.00"
                        min="0"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Discount (%)
                      </label>
                      <input
                        type="number"
                        value={discount}
                        onChange={e => setDiscount(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        placeholder="0"
                        min="0"
                        max="100"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-between pt-6">
                  <button
                    type="button"
                    onClick={() => setActiveTab('content')}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Create Course
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Adding Lecture Popup */}
      {showPopup && (
        <div className='fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50'>
          <div className='bg-white text-gray-700 p-4 rounded relative w-full max-w-80'>
            <h2 className='text-lg font-semibold mb-4'>Add Lecture</h2>

            <div className='mb-2'>
              <p>Lecture Title</p>
              <input
                type="text"
                value={lectureDetails.lectureTitle}
                className='mt-1 block w-full border rounded py-1 px-2'
                onChange={(e) => setLectureDetails({ ...lectureDetails, lectureTitle: e.target.value })}
                required
              />
            </div>

            <div className='mb-2'>
              <p>Duration (minutes)</p>
              <input
                type="number"
                className='mt-1 block w-full border rounded py-1 px-2'
                value={lectureDetails.lectureDuration}
                onChange={(e) => setLectureDetails({ ...lectureDetails, lectureDuration: e.target.value })}
              />
            </div>

            <div className='mb-2'>
              <p>Video File (Required)</p>
              <input
                type="file"
                accept="video/*"
                onChange={handleVideoUpload}
                className='mt-1 block w-full border rounded py-1 px-2'
                required
              />
            </div>

            <div className='mb-2'>
              <p>Attachments (PDF, Word, Excel, etc.)</p>
              <input
                type="file"
                onChange={handleAttachmentUpload}
                className='mt-1 block w-full border rounded py-1 px-2'
                multiple={false} // One at a time for upload simplicity
                accept=""
                disabled={isUploadingAttachment}
              />
              {isUploadingAttachment && <div className="text-xs text-blue-600 mt-1">Uploading...</div>}
              <ul className="mt-2 space-y-1">
                {(lectureDetails.attachments || []).map((att, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-xs">
                    <a href={att.fileUrl} target="_blank" rel="noopener noreferrer" className="underline">{att.fileName}</a>
                    <button
                      type="button"
                      className="text-red-500 hover:underline"
                      onClick={() => setLectureDetails(prev => ({
                        ...prev,
                        attachments: prev.attachments.filter((_, i) => i !== idx)
                      }))}
                    >Remove</button>
                  </li>
                ))}
              </ul>
            </div>

            <div className='flex gap-2 my-4'>
              <p>Is Preview Free?</p>
              <input
                type="checkbox"
                className='mt-1 scale-125'
                checked={lectureDetails.isPreviewFree}
                onChange={(e) => setLectureDetails({ ...lectureDetails, isPreviewFree: e.target.value })}
              />
            </div>

            <button 
              type='button' 
              className='w-full bg-green-400 text-white px-4 py-2 rounded'
              onClick={addLecture}
              disabled={isUploading}
            >
              {isUploading ? 'Uploading...' : 'Add'}
            </button>

            {/* Add this inside your lecture popup/modal, where the upload button is */}
            {isUploading && (
              <div className="flex justify-center my-4">
                <Spinner value={uploadProgress} />
              </div>
            )}

            <img onClick={() => setShowPopup(false)} src={assets
              .cross_icon} className='absolute top-4 right-4 w-4 cursor-pointer' alt="" />
          </div>
        </div>
      )}

      {/* Add Quiz Popup */}
      {showQuizPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Add Quiz</h2>
              <button onClick={() => setShowQuizPopup(false)} className="text-gray-500">×</button>
            </div>

            <div className="space-y-4">
              <input
                type="text"
                placeholder="Quiz Title"
                className="w-full p-2 border rounded"
                value={quizData.quizTitle}
                onChange={(e) => setQuizData({...quizData, quizTitle: e.target.value})}
              />

              <div className="flex gap-4">
                <div>
                  <label className="block text-sm">Time Limit (minutes)</label>
                  <input
                    type="number"
                    className="w-32 p-2 border rounded"
                    value={quizData.timeLimit}
                    onChange={(e) => setQuizData({...quizData, timeLimit: parseInt(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-sm">Passing Score (%)</label>
                  <input
                    type="number"
                    className="w-32 p-2 border rounded"
                    value={quizData.passingScore}
                    onChange={(e) => setQuizData({...quizData, passingScore: parseInt(e.target.value)})}
                  />
                </div>
              </div>

              {/* Questions */}
              {quizData.questions.map((question, qIndex) => (
                <div key={qIndex} className="p-4 border rounded">
                  <input
                    type="text"
                    placeholder="Question"
                    className="w-full p-2 border rounded mb-2"
                    value={question.questionText}
                    onChange={(e) => {
                      const newQuestions = [...quizData.questions];
                      newQuestions[qIndex].questionText = e.target.value;
                      setQuizData({...quizData, questions: newQuestions});
                    }}
                  />
                  
                  <div className="space-y-2">
                    {question.options.map((option, oIndex) => (
                      <div key={oIndex} className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Option"
                          className="flex-1 p-2 border rounded"
                          value={option.optionText}
                          onChange={(e) => {
                            const newQuestions = [...quizData.questions];
                            newQuestions[qIndex].options[oIndex].optionText = e.target.value;
                            setQuizData({...quizData, questions: newQuestions});
                          }}
                        />
                        <label className="flex items-center gap-1">
                          <input
                            type="checkbox"
                            checked={option.isCorrect}
                            onChange={(e) => {
                              const newQuestions = [...quizData.questions];
                              newQuestions[qIndex].options[oIndex].isCorrect = e.target.checked;
                              setQuizData({...quizData, questions: newQuestions});
                            }}
                          />
                          Correct
                        </label>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const newQuestions = [...quizData.questions];
                      newQuestions[qIndex].options.push({ optionText: '', isCorrect: false });
                      setQuizData({...quizData, questions: newQuestions});
                    }}
                    className="mt-2 text-blue-500 hover:text-blue-700"
                  >
                    + Add Option
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={addQuestionToQuiz}
                className="w-full p-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Add Question
              </button>

              <button
                type="button"
                onClick={() => addQuizToChapter(currentChapterId)}
                className="w-full p-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Save Quiz
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default AddCourse

// Add a simple fallback spinner component:
const Spinner = ({ value }) => (
  <div className="flex flex-col items-center">
    <svg className="animate-spin h-8 w-8 text-green-600" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
    </svg>
    <span className="mt-2 text-green-700 font-semibold">{value}%</span>
  </div>
);
