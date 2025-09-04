import React from 'react';

const LearningHeatmap = ({ activities }) => {
  // Group activities by date
  const activityMap = activities?.reduce((acc, activity) => {
    const date = new Date(activity.timestamp).toLocaleDateString();
    acc[date] = (acc[date] || 0) + 1;
    return acc;
  }, {}) || {};

  // Generate last 30 days
  const last30Days = [...Array(30)].map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i);
    return date.toLocaleDateString();
  }).reverse();

  const getIntensityClass = (count) => {
    if (!count) return 'bg-gray-100';
    if (count >= 5) return 'bg-green-600';
    if (count >= 3) return 'bg-green-500';
    if (count >= 2) return 'bg-green-400';
    return 'bg-green-300';
  };

  return (
    <div className="w-full p-4">
      <div className="flex flex-wrap gap-1">
        {last30Days.map((date) => (
          <div
            key={date}
            className={`w-8 h-8 rounded-sm ${getIntensityClass(activityMap[date])} 
                       transition-colors duration-200 hover:scale-110 cursor-pointer`}
            title={`${date}: ${activityMap[date] || 0} activities`}
          />
        ))}
      </div>
      
      <div className="mt-4 flex items-center gap-4 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-100 rounded-sm"></div>
          <span>No activity</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-300 rounded-sm"></div>
          <span>1 activity</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-500 rounded-sm"></div>
          <span>3+ activities</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-600 rounded-sm"></div>
          <span>5+ activities</span>
        </div>
      </div>
    </div>
  );
};

export default LearningHeatmap;
