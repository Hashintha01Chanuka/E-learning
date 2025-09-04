import React, { useEffect, useState, useContext } from 'react'
import { AppContext } from '../../context/AppContext'
import { useParams, useNavigate} from 'react-router-dom'
import humanizeDuration from 'humanize-duration'
import YouTube from 'react-youtube'
import { assets } from '../../assets/assets'
import Footer from '../../components/students/Footer'
import Rating from '../../components/students/Rating'
import { toast } from 'react-toastify'
import Loading from '../../components/students/Loading'
import axios from 'axios'
import NotePad from '../../components/students/NotePad'
import ReactPlayer from 'react-player/lazy';
import QuizTaker from '../../components/students/QuizTaker';
import Quiz from '../../components/students/Quiz';
import CourseHeatmap from '../../components/students/CourseHeatmap';

const VideoPlayer = ({ videoUrl, onVideoComplete, currentLecture }) => {
  if (!videoUrl) {
    return (
      <div className="aspect-video bg-gray-100 flex items-center justify-center rounded-lg">
        <p className="text-gray-500">Select a lecture to start learning</p>
      </div>
    );
  }

  // Fix: Ensure controls are always visible and not hidden by overlays.
  // Remove any overlay or absolute div that covers the video controls.
  // Only use overlays for top/bottom gradients, not full cover.

  return (
    <div className="relative rounded-lg overflow-hidden shadow-lg group">
      <video
        className="w-full aspect-video bg-black"
        controls
        controlsList="nodownload noplaybackrate"
        autoPlay
        playsInline
        disablePictureInPicture
        onContextMenu={(e) => e.preventDefault()}
        style={{
          WebkitUserSelect: 'none',
          WebkitTouchCallout: 'none',
          userSelect: 'none',
          // Remove pointerEvents: 'none' from overlays!
        }}
        onEnded={() => onVideoComplete()}
      >
        <source src={videoUrl} type="video/mp4" />
      </video>
      {currentLecture && (
        // Only show a gradient at the bottom, not a full overlay
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 p-4 pointer-events-none">
          <h3 className="text-white text-lg font-medium">
            {currentLecture.chapter}.{currentLecture.lecture} {currentLecture.lectureTitle}
          </h3>
        </div>
      )}
    </div>
  );
};

const Player = () => {

  const {enrolledCourses,fetchUserEnrolledCourses,calculatorChapterTime, backendUrl, getToken, userData} = useContext(AppContext)
  const {courseId} = useParams()
  const navigate = useNavigate();
  const [courseData,setcourseData] = useState(null)
  const [openSections,setOpenSections] = useState({})
  const [playerData,setPlayerData] = useState(null)
  const [progressData, setProgressData] = useState(null)
  const [initialRating, setInitialRating] = useState(0)
  const [rating, setRating] = useState(0)
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [currentChapterIndex, setCurrentChapterIndex] = useState(0);
  const [completedChapters, setCompletedChapters] = useState([]);
  const [completedQuizzes, setCompletedQuizzes] = useState([]);

  const getCourseData = ()=>{
    enrolledCourses.map((course)=>{
      if(course._id === courseId){
        setcourseData(course)
        course.courseRatings.map((item)=>{
          if (item.userId === userData._id) {
            setInitialRating(item.rating)
          }
        })
      }

    })
  }

  const toggleSection = (index) => {
    setOpenSections((prev) => (
      {
        ...prev,
        [index]: !prev[index]
      }
    ));
  };

  // Update getCourseProgress to include courseId check
  const getCourseProgress = async () => {
    try {
        if (!courseId) return;
        
        const token = await getToken();
        const { data } = await axios.post(
            `${backendUrl}/api/user/get-course-progress`,
            { courseId },
            { headers: { Authorization: `Bearer ${token}` } }
        );

        if (data.success) {
            setProgressData(data.progressData);
            setCompletedQuizzes(data.progressData?.completedQuizzes || []);
        }
    } catch (error) {
        console.error('Error fetching progress:', error);
        toast.error('Failed to load course progress');
    }
  };

  // Update useEffect for progress loading
  useEffect(() => {
    if (courseId) {
        getCourseProgress();
    }
  }, [courseId]); // Add courseId as dependency

  // Update useEffect for course data
  useEffect(() => {
    if (enrolledCourses.length > 0 && courseId) {
        getCourseData();
        getCourseProgress(); // Fetch progress when course data is loaded
    }
  }, [enrolledCourses, courseId])

  const marklectureAsCompleted = async (lectureId)=>{
    try {
      const token = await getToken();

      const { data } = await axios.post(backendUrl + '/api/user/update-course-progress',{courseId, lectureId},{headers:{Authorization:`Bearer ${token}`}});

      if (data.success) {
          toast.success(data.message)
          getCourseProgress()
      }else{
          toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  const isQuizCompleted = (chapterId, quizId) => {
    return completedQuizzes.some(
      quiz => quiz.chapterId === chapterId && quiz.quizId === quizId && quiz.passed
    );
  };

  const handleRate = async (newRating)=>{
    try {
        
        const token = await getToken();
  
        const { data } = await axios.post(backendUrl + '/api/user/add-rating',{courseId, rating: newRating},{headers:{Authorization:`Bearer ${token}`}});
  
        if (data.success) {
            toast.success(data.message)
            fetchUserEnrolledCourses()
        }else{
            toast.error(data.message)
        }
      } catch (error) {
        toast.error(error.message)
      }
    }
  
    useEffect(()=>{
      getCourseProgress()
    },[])

  const setPlayerVideo = (lecture) => {
    // Always set a new object to force React to re-render the video player
    if (lecture.videoFile || lecture.lectureUrl) {
      const videoUrl = lecture.videoFile || lecture.lectureUrl;
      setPlayerData({
        // Use a unique key to force remount if needed
        ...lecture,
        videoUrl: videoUrl,
        key: lecture.lectureId + '-' + Date.now()
      });
    } else {
      toast.error('Video not available');
    }
  };

  const handleVideoComplete = async (lectureId) => {
    try {
      await marklectureAsCompleted(lectureId);
      checkChapterCompletion(currentChapterIndex);
    } catch (error) {
      toast.error('Failed to mark video as completed');
    }
  };

  const checkChapterCompletion = (chapterIndex) => {
    if (!courseData || !progressData) return;

    const currentChapter = courseData.courseContent[chapterIndex];
    if (!currentChapter) return;

    const allLecturesCompleted = currentChapter.chapterContent.every(
        lecture => progressData.lectureCompleted.includes(lecture.lectureId)
    );

    if (allLecturesCompleted && currentChapter.quizzes?.length > 0) {
        const quiz = currentChapter.quizzes[0];
        if (!isQuizCompleted(currentChapter.chapterId, quiz.quizId)) {
            setActiveQuiz({
                ...quiz,
                chapterId: currentChapter.chapterId,
                courseId: courseId,
                chapterNumber: chapterIndex + 1
            });
        }
    }
  };

  const handleQuizComplete = async (result) => {
    // Only update UI, do not submit/update progress here!
    if (result.passed) {
      toast.success(`Congratulations! You passed the quiz! Score: ${result.score}%`);
      setActiveQuiz(null);
      await getCourseProgress(); // Refresh progress data
    } else {
      toast.error(`Quiz not passed. Score: ${result.score}%. Required: ${activeQuiz.passingScore}%`);
      setActiveQuiz(null);
    }
  };

  useEffect(() => {
    if (courseData && progressData) {
      checkChapterCompletion(currentChapterIndex);
    }
  }, [courseData, progressData, currentChapterIndex]);

  const handleChapterChange = (index) => {
    setCurrentChapterIndex(index);
  };

  const calculateProgress = () => {
    if (!progressData || !courseData) return 0;

    const totalLectures = courseData.courseContent.reduce((acc, chapter) => acc + chapter.chapterContent.length, 0);
    const completedLectures = progressData.lectureCompleted.length;

    // Prevent over-100% progress
    return Math.min(Math.round((completedLectures / totalLectures) * 100), 100);
  };

  const isChapterComplete = (chapter) => {
    if (!progressData || !chapter.chapterContent) return false;

    return chapter.chapterContent.every(lecture => progressData.lectureCompleted.includes(lecture.lectureId));
  };

  // Helper: Is chapter unlocked?
  const isChapterUnlocked = (chapterIndex) => {
    if (chapterIndex === 0) return true;
    // Previous chapter must be fully complete (all lectures + quiz if present)
    const prevChapter = courseData.courseContent[chapterIndex - 1];
    if (!prevChapter) return false;
    // All lectures completed?
    const allLecturesCompleted = prevChapter.chapterContent.every(
      lecture => progressData?.lectureCompleted.includes(lecture.lectureId)
    );
    // Quiz passed if quiz exists
    let quizPassed = true;
    if (prevChapter.quizzes && prevChapter.quizzes.length > 0) {
      const quiz = prevChapter.quizzes[0];
      quizPassed = isQuizCompleted(prevChapter.chapterId, quiz.quizId);
    }
    return allLecturesCompleted && quizPassed;
  };

  // Debugging effect for progressData
  useEffect(() => {
    if (progressData) {
      console.log('Progress data updated:', progressData);
    }
  }, [progressData]);

  // Helper to force Cloudinary download with correct filename
  function getDownloadUrl(fileUrl, fileName) {
    if (!fileUrl) return '';
    // Insert /fl_attachment:filename/ after /upload/
    return fileUrl.replace('/upload/', `/upload/fl_attachment:${encodeURIComponent(fileName)}/`);
  }

  return courseData ? (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1">
        <div className="max-w-screen-2xl mx-auto px-4 py-8 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Course Content Sidebar - Now on the left */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden order-2 lg:order-1">
              <div className="p-4 border-b bg-gray-50">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">Course Content</h2>
                  <button
                    onClick={() => navigate(`/course/${courseId}/analytics`)}
                    className="flex items-center gap-2 px-3 py-1 text-sm bg-gray-100 rounded-lg hover:bg-gray-200"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    View Analytics
                  </button>
                </div>
                
                <div className="mt-2 text-sm text-gray-600">
                  {calculateProgress()}% Complete
                  <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-green-600 transition-all duration-500"
                      style={{ width: `${calculateProgress()}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="overflow-y-auto max-h-[calc(100vh-300px)]">
                {courseData.courseContent.map((chapter, index) => {
                  const unlocked = isChapterUnlocked(index);
                  return (
                  <div key={index} className="border-b last:border-b-0">
                    <button
                      onClick={() => unlocked && toggleSection(index)}
                      className={`w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 ${!unlocked ? 'opacity-60 cursor-not-allowed' : ''}`}
                      disabled={!unlocked}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`flex-none w-6 h-6 rounded-full flex items-center justify-center text-sm
                          ${isChapterComplete(chapter) ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                          {isChapterComplete(chapter) ? '✓' : index + 1}
                        </span>
                        <span className="font-medium text-left">{chapter.chapterTitle}</span>
                        {!unlocked && (
                          <svg className="w-5 h-5 text-gray-400 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 17a2 2 0 002-2v-2a2 2 0 00-2-2 2 2 0 00-2 2v2a2 2 0 002 2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                          </svg>
                        )}
                      </div>
                      <svg
                        className={`w-5 h-5 transform transition-transform ${openSections[index] ? 'rotate-180' : ''}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    <div className={`overflow-hidden transition-all duration-300 ${openSections[index] && unlocked ? 'max-h-[1000px]' : 'max-h-0'}`}>
                      <ul className='list-disc md:pl-10 pl-4 pr-4 py-2 text-gray-600 border-t border-gray-300'>
                        {chapter.chapterContent.map((lecture, i) => {
                          // Restrict access: can watch if first lecture in chapter, or previous lecture is complete
                          let canWatch = false;
                          if (!unlocked) {
                            canWatch = false;
                          } else if (i === 0) {
                            canWatch = true;
                          } else if (
                            progressData &&
                            progressData.lectureCompleted.includes(chapter.chapterContent[i - 1].lectureId)
                          ) {
                            canWatch = true;
                          }
                          return (
                            <li key={i} className='flex items-start gap-2 py-1'>
                              <img src={progressData && progressData.lectureCompleted.includes(lecture.lectureId) ? assets.blue_tick_icon : assets.play_icon}
                                   alt="play icon" className='w-4 h-4 mt-1' />
                              <div className='flex items-center justify-between w-full text-gray-800 text-x5 md:text-default'>
                                <p>{lecture.lectureTitle}</p>
                                <div className='flex gap-2'>
                                  {(lecture.videoFile || lecture.lectureUrl) && canWatch && (
                                    <p onClick={() => setPlayerVideo({
                                      ...lecture,
                                      chapter: index + 1,
                                      lecture: i + 1
                                    })} className='text-blue-500 cursor-pointer'>
                                      Watch
                                    </p>
                                  )}
                                  {!(lecture.videoFile || lecture.lectureUrl) && (
                                    <span className="text-gray-400">No video</span>
                                  )}
                                  {!canWatch && (lecture.videoFile || lecture.lectureUrl) && (
                                    <span className="text-gray-400">Locked</span>
                                  )}
                                  <p>{humanizeDuration(lecture.lectureDuration * 60 * 1000, { units: ['h', 'm'] })}</p>
                                </div>
                              </div>
                            </li>
                          );
                        })}

                        {/* Add Quiz Section */}
                        {chapter.quizzes && chapter.quizzes.length > 0 && (
                          <div className="mt-4 border-t pt-4">
                            <h3 className="font-semibold text-gray-700 mb-2">Chapter Quiz</h3>
                            {chapter.quizzes.map((quiz) => {
                              // Only unlock quiz if all lectures in chapter are completed and chapter is unlocked
                              const allLecturesCompleted =
                                chapter.chapterContent.length > 0 &&
                                chapter.chapterContent.every(lecture =>
                                  progressData?.lectureCompleted.includes(lecture.lectureId)
                                );
                              const quizCanTake = unlocked && allLecturesCompleted;
                              return (
                                <div key={quiz.quizId} 
                                     className="flex items-center justify-between p-2 bg-gray-50 rounded mb-2">
                                  <div>
                                    <p className="font-medium">{quiz.quizTitle}</p>
                                    <p className="text-sm text-gray-500">
                                      {quiz.questions.length} questions | {quiz.timeLimit} minutes
                                    </p>
                                  </div>
                                  {quizCanTake ? (
                                    <button
                                      onClick={() => setActiveQuiz({
                                          ...quiz,
                                          chapterId: chapter.chapterId,
                                          courseId: courseId,
                                          chapterNumber: index + 1
                                      })}
                                      disabled={isQuizCompleted(chapter.chapterId, quiz.quizId)}
                                      className={`px-4 py-2 rounded ${
                                          isQuizCompleted(chapter.chapterId, quiz.quizId)
                                              ? 'bg-gray-400 text-gray-200'
                                              : 'bg-green-600 text-white hover:bg-green-700'
                                      }`}
                                    >
                                      {isQuizCompleted(chapter.chapterId, quiz.quizId) ? 'Completed' : 'Take Quiz'}
                                    </button>
                                  ) : (
                                    <p className="text-sm text-orange-500">
                                      {unlocked
                                        ? 'Complete all lectures to unlock quiz'
                                        : 'Complete previous chapter to unlock'}
                                    </p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </ul>
                    </div>
                  </div>
                )})}
              </div>
            </div>

            {/* Main Content Area - Now on the right */}
            <div className="lg:col-span-2 space-y-6 order-1 lg:order-2">
              {/* Video Player Section */}
              <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <VideoPlayer 
                  key={playerData?.key || playerData?.lectureId} // Add key here
                  videoUrl={playerData?.videoUrl} 
                  onVideoComplete={() => playerData && handleVideoComplete(playerData.lectureId)}
                  currentLecture={playerData}
                />
                {playerData && (
                  <div className="p-4 flex items-center justify-between border-t">
                    <div className="flex items-center gap-4">
                      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                        Chapter {playerData.chapter}
                      </span>
                      <h3 className="font-medium">{playerData.lectureTitle}</h3>
                    </div>
                    <button 
                      onClick={() => marklectureAsCompleted(playerData.lectureId)}
                      className={`px-4 py-2 rounded-lg transition-colors ${
                        progressData?.lectureCompleted.includes(playerData.lectureId)
                          ? 'bg-gray-100 text-gray-600'
                          : 'bg-green-600 text-white hover:bg-green-700'
                      }`}
                    >
                      {progressData?.lectureCompleted.includes(playerData.lectureId) 
                        ? '✓ Completed' 
                        : 'Mark Complete'}
                    </button>
                  </div>
                )}
              </div>

              {playerData && playerData.attachments && playerData.attachments.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm p-4 mt-4">
                  <h4 className="font-semibold mb-2 text-gray-800 flex items-center gap-2">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 002.828 2.828l6.586-6.586a2 2 0 00-2.828-2.828z" /></svg>
                    Lecture Attachments
                  </h4>
                  <ul className="space-y-2">
                    {playerData.attachments.map((att, idx) => {
                      const ext = att.fileName.split('.').pop()?.toLowerCase();
                      const supportedView = [
                        'pdf', 'jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg',
                        'txt', 'csv', 'json', 'html', 'htm'
                      ];
                      // Icon selection
                      let icon = null;
                      if (["pdf"].includes(ext)) icon = <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19V6m0 0l-7 7m7-7l7 7" /></svg>;
                      else if (["jpg","jpeg","png","gif","bmp","webp","svg"].includes(ext)) icon = <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="5" rx="2"/><circle cx="8" cy="9" r="2"/><path d="M2 19l6-6 4 4 8-8"/></svg>;
                      else if (["txt","csv","json"].includes(ext)) icon = <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 7h20M2 17h20"/></svg>;
                      else if (["doc","docx"].includes(ext)) icon = <svg className="w-5 h-5 text-blue-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="5" rx="2"/><path d="M6 9h4m-2 0v6"/></svg>;
                      else if (["ppt","pptx"].includes(ext)) icon = <svg className="w-5 h-5 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="5" rx="2"/><path d="M6 9h4m-2 0v6"/></svg>;
                      else if (["xls","xlsx"].includes(ext)) icon = <svg className="w-5 h-5 text-green-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="5" rx="2"/><path d="M6 9h4m-2 0v6"/></svg>;
                      else icon = <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="5" rx="2"/></svg>;
                      return (
                        <li key={idx} className="flex items-center gap-3 p-2 bg-gray-50 rounded hover:bg-green-50 transition">
                          {icon}
                          <span className="truncate flex-1">
                            <span className="font-medium text-gray-700">{att.fileName}</span>
                            <span className="ml-2 text-xs text-gray-500">({att.fileType}{ext ? `, .${ext}` : ''})</span>
                          </span>
                          {supportedView.includes(ext) ? (
                            <a
                              href={att.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-xs font-semibold"
                            >
                              View (in browser)
                            </a>
                          ) : (
                            <span className="px-3 py-1 bg-gray-200 text-gray-600 rounded text-xs font-semibold cursor-not-allowed" title="This file type cannot be viewed in browser">No Preview</span>
                          )}
                          <a
                            href={att.fileUrl}
                            className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-xs font-semibold"
                            download={att.fileName}
                          >
                            Download{ext ? ` (.${ext})` : ''}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {/* Course Rating Option */}
              {courseData && (
                <div className="mt-4 flex flex-col items-start gap-2 bg-white rounded-lg shadow p-4">
                  <span className="font-medium text-gray-700">Rate this course:</span>
                  <Rating
                    initialRating={initialRating}
                    onRate={handleRate}
                  />
                  {initialRating > 0 && (
                    <span className="text-sm text-green-600">Your rating: {initialRating} / 5</span>
                  )}
                </div>
              )}

              {/* Notes Section */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <NotePad courseId={courseId} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quiz Modal with improved styling */}
      {activeQuiz && !isQuizCompleted(activeQuiz.chapterId, activeQuiz.quizId) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <Quiz
              key={activeQuiz.quizId}
              courseId={courseId}
              chapterId={activeQuiz.chapterId}
              quizId={activeQuiz.quizId}
              quiz={activeQuiz}
              onComplete={handleQuizComplete}
            />
          </div>
        </div>
      )}

      <div className="mt-auto">
        <Footer />
      </div>
    </div>
  ) : <Loading />;
};

export default Player;
