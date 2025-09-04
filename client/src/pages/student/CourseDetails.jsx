import React, { useContext, useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { AppContext } from '../../context/AppContext'
import Loading from '../../components/students/Loading'
import { assets } from '../../assets/assets'
import humanizeDuration from 'humanize-duration'
import Footer from '../../components/students/Footer'
import YouTube from 'react-youtube'
import { toast } from 'react-toastify';
import axios from 'axios'
import ReactPlayer from 'react-player/lazy';
import { useClerk } from "@clerk/clerk-react";

const VideoPlayer = ({ videoUrl }) => {
  if (!videoUrl) {
    return <div>No video available</div>;
  }

  // Add download prevention and security measures
  const videoStyle = {
    WebkitUserSelect: 'none',
    WebkitTouchCallout: 'none',
    userSelect: 'none',
  };

  return (
    <div style={{ position: 'relative' }}>
      <div 
        style={{ 
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          pointerEvents: 'none',
          zIndex: 1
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

  const { id } = useParams()
  const navigate = useNavigate()

  const [courseData, setCourseData] = useState(null)
  const [openSections, setOpenSections] = useState({})
  const [isAlreadyEnrolled, setIsAlreadyEnrolled] = useState(false)
  const [playerData, setPlayerData] = useState(null); // Add this line
  const [relevantGroups, setRelevantGroups] = useState([]);

  const { allCourses, calculateRating, calculateNoOfLectures, calculateCourseDuration, currency, backendUrl, userData, getToken,
    calculatorChapterTime } = useContext(AppContext)
  const { openSignIn } = useClerk(); // <-- Add this line

  const fetchCourseData = async () => {
    try {
        if (!id || id === 'undefined') {
            toast.error('Invalid course ID');
            navigate('/course-list');
            return;
        }

        const response = await axios.get(`${backendUrl}/api/course/${id}`, {
            validateStatus: function (status) {
                return status < 500;
            }
        });
      

        const { data } = response;

        if (data.success) {
            setCourseData(data.courseData);
        } else {
            toast.error(data.message || 'Failed to fetch course');
            navigate('/course-list');
        }
    } catch (error) {
        console.error('Fetch error:', error);
        toast.error(error?.response?.data?.message || 'Failed to load course');
        navigate('/course-list');
    }
};

  const enrollCourse = async () => {
    try {
        if (!userData) {
            openSignIn(); // <-- Navigate to Clerk sign-in if not signed in
            return;
        }
        if (isAlreadyEnrolled) {
            return toast.warn('Already Enrolled');
        }
        
        const token = await getToken();
        const { data } = await axios.post(
            `${backendUrl}/api/user/purchase`,
            { courseId: courseData._id },
            { 
                headers: { 
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        if (data.success && data.url) {
            // Redirect to Stripe checkout
            window.location.href = data.url;
        } else {
            toast.error(data.message || 'Failed to process enrollment');
        }
    } catch (error) {
        console.error('Enrollment error:', error);
        toast.error(error.response?.data?.message || 'Failed to enroll in course');
    }
};

  const handlePreview = (lecture) => {
    if (lecture.isPreviewFree) {
      const videoUrl = lecture.videoFile || lecture.lectureUrl;
      if (videoUrl) {
        console.log('Preview video URL:', videoUrl); // Debug
        setPlayerData({
          ...lecture,
          videoUrl
        });
      } else {
        toast.error('Preview video not available');
      }
    } else {
      toast.info('This lecture is not available for preview');
    }
  };

  const handleCourseAccess = () => {
    if (isAlreadyEnrolled) {
      navigate(`/player/${courseData._id}`); // Updated navigation path
    } else {
      enrollCourse();
    }
  };

  const fetchRelevantGroups = async () => {
    try {
      if (!courseData?._id) return;
      const token = await getToken();
      const { data } = await axios.get(
        `${backendUrl}/api/study-groups/relevant-groups`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        // Filter only groups for this course
        setRelevantGroups(data.groups.filter(g => g.course?._id === courseData._id));
      }
    } catch (error) {
      toast.error('Failed to fetch study groups for this course');
    }
  };

  const handleSendJoinRequest = async (groupId) => {
    try {
      const token = await getToken();
      const { data } = await axios.post(
        `${backendUrl}/api/study-groups/request-join`,
        { groupId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        toast.success('Join request sent');
      } else {
        toast.error(data.message || 'Failed to send join request');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send join request');
    }
  };

  useEffect(() => {
    if (!id) {
      toast.error('Invalid course ID');
      navigate('/course-list');
      return;
    }
    fetchCourseData();
  }, [id]);
  
  useEffect(() => {
    if (userData && courseData) {
      setIsAlreadyEnrolled(userData.enrolledCourses.includes(courseData._id))
    }
  }, [userData, courseData])

  useEffect(() => {
    fetchRelevantGroups();
    // eslint-disable-next-line
  }, [courseData, userData]);

  const toggleSection = (index) => {
    setOpenSections((prev) => (
      {
        ...prev,
        [index]: !prev[index]
      }
    ));
  };

  const courseFeatures = [
    'Lifetime access with free updates',
    'Step-by-step project guidance',
    'Downloadable resources',
    'Practice exercises',
    'Certificate of completion',
    'Expert instructor support'
  ];

  return courseData ? (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1">  {/* Remove pb-24 padding */}
        {/* Hero Section */}
        <div className="relative bg-gradient-to-b from-cyan-100/70 to-transparent pt-24 pb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row gap-8">
              {/* Left: Course Description and Details */}
              <div className="lg:w-7/12">
                <div className="space-y-4">
                  <h1 className="text-3xl lg:text-4xl font-bold text-gray-900">
                    {courseData.courseTitle}
                  </h1>
                  
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <span className="text-yellow-400 font-medium">{calculateRating(courseData)}</span>
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <img key={i} src={i < Math.floor(calculateRating(courseData)) ? assets.star : assets.star_blank} 
                               alt="star" className="w-4 h-4" />
                        ))}
                      </div>
                      <span className="text-gray-600">({courseData.courseRatings.length} ratings)</span>
                    </div>
                    <span className="text-gray-600">{courseData.enrolledStudents.length} students enrolled</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <img src={courseData.educator?.imageUrl || assets.avatar} 
                         alt="instructor" 
                         className="w-10 h-10 rounded-full" />
                    <div>
                      <p className="text-sm text-gray-600">Created by</p>
                      <p className="font-medium text-gray-900">{courseData.educator?.name || 'Unknown Instructor'}</p>
                    </div>
                  </div>
                </div>

                {/* Course Features */}
                <div className="bg-white rounded-lg p-6 shadow-sm space-y-4">
                  <h2 className="text-xl font-semibold text-gray-900">What you'll learn</h2>
                  <div className="grid md:grid-cols-2 gap-4">
                    {courseFeatures.map((feature, index) => (
                      <div key={index} className="flex items-start gap-2">
                        <svg className="w-5 h-5 text-green-500 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                        <span className="text-gray-700">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Course Description */}
                <div className="bg-white rounded-lg shadow p-6 mb-6">
                  <h3 className="font-semibold mb-2 text-lg">Course Description</h3>
                  <div
                    className="prose prose-sm max-w-none text-gray-700"
                    dangerouslySetInnerHTML={{ __html: courseData.courseDescription }}
                  />
                </div>

                {/* Course Content Section */}
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold text-gray-900">Course Content</h2>
                  {courseData.courseContent.map((chapter, index) => (
                    <div key={index} className='border border-gray-300 bg-white mb-2 rounded'>
                      <div className='flex items-center justify-between px-4 py-3 cursor-pointer select-none' onClick={() => toggleSection(index)}>
                        <div className='flex items-center gap-2'>
                          <img className={`transform transition-transform ${openSections[index] ? 'rotate-180' : ''} `}
                            src={assets.down_arrow_icon} alt="arrow icon" />
                          <p className='font-medium md:text-base text-sm'>{chapter.chapterTitle}</p>
                        </div>
                        <p>{chapter.chapterContent.length} lectures -
                          {calculatorChapterTime(chapter)} </p>
                      </div>

                      <div className={`overflow-hidden transition-all duration-300 ${openSections[index] ? 'max-h-96' : 'max-h-0'} `}>
                        <ul className='list-disc md:pl-10 pl-4 pr-4 py-2 text-gray-600 border-t border-gray-300'>
                          {chapter.chapterContent.map((lecture, i) => (
                            <li key={i} className='flex items-start gap-2 py-1'>
                              <img src={assets.play_icon} alt="play icon" className='w-4 h-4 mt-1' />
                              <div className='flex items-center justify-between w-full text-gray-800 text-x5 md:text-default'>
                                <p>{lecture.lectureTitle}</p>
                                <div className='flex gap-2'>
                                  {lecture.isPreviewFree && (
                                    <button 
                                      onClick={() => handlePreview(lecture)}
                                      className='text-blue-500 hover:text-blue-700'
                                    >
                                      Preview
                                    </button>
                                  )}
                                  <p>{humanizeDuration(lecture.lectureDuration * 60 * 1000, { units: ['h', 'm'] })}</p>
                                </div>
                              </div>

                            </li>
                          ))}
                        </ul>
                      </div>

                    </div>
                  ))}
                </div>

                {/* Study Groups Section */}
                {/* (Removed: Study Groups for this Course section) */}
              </div>

              {/* Right: Preview/Purchase Card */}
              <div className="lg:w-5/12">
                <div className="bg-white rounded-lg shadow-lg sticky top-24">
                  <div className="aspect-w-16 aspect-h-9 rounded-t-lg overflow-hidden">
                    {playerData ? (
                      <VideoPlayer videoUrl={playerData.videoUrl} key={playerData.lectureId} />
                    ) : (
                      <img src={courseData.courseThumbnail} alt="" className="w-full object-cover" />
                    )}
                  </div>

                  <div className="p-6 space-y-6">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-3xl font-bold text-gray-900">
                            {currency}{(courseData.coursePrice - courseData.discount * courseData.coursePrice / 100).toFixed(2)}
                          </span>
                          <span className="text-lg text-gray-500 line-through">{currency}{courseData.coursePrice}</span>
                        </div>
                        <span className="bg-red-100 text-red-800 text-sm font-medium px-3 py-1 rounded-full">
                          {courseData.discount}% off
                        </span>
                      </div>
                      <p className="text-sm text-red-600">⏰ Sale ends in 5 days</p>
                    </div>

                    <button
                      onClick={handleCourseAccess}
                      className={`w-full py-4 rounded-lg font-medium text-center transition-colors ${
                        isAlreadyEnrolled 
                          ? 'bg-blue-600 hover:bg-blue-700 text-white'
                          : 'bg-green-600 hover:bg-green-700 text-white'
                      }`}
                    >
                      {isAlreadyEnrolled ? 'Go to Course' : 'Enroll Now'}
                    </button>

                    <div className="flex justify-between text-sm text-gray-600 border-t pt-4">
                      <div className="flex items-center gap-2">
                        <img src={assets.time_clock_icon} alt="duration" className="w-4 h-4" />
                        {calculateCourseDuration(courseData)}
                      </div>
                      <div className="flex items-center gap-2">
                        <img src={assets.lesson_icon} alt="lessons" className="w-4 h-4" />
                        {calculateNoOfLectures(courseData)} lessons
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Update footer position to be part of normal flow */}
      <div className="mt-auto">  {/* Changed from fixed to mt-auto */}
        <Footer />
      </div>
    </div>
  ) : <Loading />

}


export default CourseDetails

