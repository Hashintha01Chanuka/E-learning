import React from 'react';
import PropTypes from 'prop-types';

const CourseHeatmap = ({ progressData, courseData }) => {
  // Add logging to debug the data
  console.log('Progress data received:', progressData);

  if (!courseData || !progressData) {
    return null;
  }

  const getHeatmapColor = (score) => {
    if (!score && score !== 0) return 'bg-gray-100';
    if (score >= 90) return 'bg-green-500';
    if (score >= 70) return 'bg-green-300';
    if (score >= 50) return 'bg-yellow-300';
    return 'bg-red-300';
  };

  return (
    <div className="mt-6 p-4 bg-white rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">Learning Progress</h3>
      <div className="space-y-4">
        {courseData.courseContent.map((chapter) => {
          const chapterProgress = progressData.completedQuizzes?.find(
            quiz => quiz.chapterId === chapter.chapterId
          );
          
          return (
            <div key={chapter.chapterId} className="flex items-center gap-4">
              <div className={`w-full h-10 ${getHeatmapColor(chapterProgress?.score)} rounded relative`}>
                <div className="absolute inset-0 flex items-center justify-between px-4">
                  <span className="text-sm font-medium truncate text-gray-700">
                    {chapter.chapterTitle}
                  </span>
                  <span className="text-sm text-gray-600">
                    {chapterProgress ? `${chapterProgress.score}%` : 'Not started'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-500 rounded"></div>
          <span>Excellent (90-100%)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-300 rounded"></div>
          <span>Good (70-89%)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-yellow-300 rounded"></div>
          <span>Fair (50-69%)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-300 rounded"></div>
          <span>Needs Work (&lt;50%)</span>
        </div>
      </div>
    </div>
  );
};

CourseHeatmap.propTypes = {
  progressData: PropTypes.object.isRequired,
  courseData: PropTypes.object.isRequired
};

export default CourseHeatmap;
