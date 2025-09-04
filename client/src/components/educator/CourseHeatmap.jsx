import React, { useState, useEffect } from 'react';
import { format, eachDayOfInterval, subDays, parseISO, isToday } from 'date-fns';

const colorLevels = [
  { count: 0, color: 'bg-gray-100 border-gray-200', label: 'No Activity' },
  { count: 1, color: 'bg-blue-100 border-blue-200', label: 'Low' },
  { count: 4, color: 'bg-blue-300 border-blue-300', label: 'Medium' },
  { count: 8, color: 'bg-blue-500 border-blue-500', label: 'High' },
  { count: 15, color: 'bg-blue-700 border-blue-700', label: 'Very High' }
];

const getColorClass = (count) => {
  if (count === 0) return colorLevels[0].color;
  if (count <= 3) return colorLevels[1].color;
  if (count <= 7) return colorLevels[2].color;
  if (count <= 14) return colorLevels[3].color;
  return colorLevels[4].color;
};

const metrics = [
  { id: 'total', label: 'All Activities', icon: '📊' },
  { id: 'videos', label: 'Video Views', icon: '▶️' },
  { id: 'quizzes', label: 'Quiz Attempts', icon: '📝' },
  { id: 'notes', label: 'Notes Created', icon: '🗒️' }
];

const activityTypeLabel = (type) => {
  if (type === 'video' || type === 'lecture_completed') return 'Video/Lecture';
  if (type === 'quiz' || type === 'quiz_completed') return 'Quiz';
  if (type === 'note') return 'Note';
  return type.charAt(0).toUpperCase() + type.slice(1);
};

const CourseHeatmap = ({ courseId, studentActivities }) => {
  const [heatmapData, setHeatmapData] = useState([]);
  const [selectedMetric, setSelectedMetric] = useState('total');
  const [hoveredDay, setHoveredDay] = useState(null);

  useEffect(() => {
    // Ensure timestamps are parsed as real dates
    const last30Days = eachDayOfInterval({
      start: subDays(new Date(), 29),
      end: new Date(),
    });

    // Normalize activity timestamps to ISO strings and filter out invalid ones
    const normalizedActivities = (studentActivities || []).map(a => {
      let ts = a.timestamp || a.date;
      let parsed = ts ? new Date(ts) : null;
      return parsed && !isNaN(parsed.getTime())
        ? { ...a, timestamp: parsed.toISOString() }
        : null;
    }).filter(Boolean);

    const data = last30Days.map(date => {
      const dayStr = format(date, 'yyyy-MM-dd');
      const dayActivities = normalizedActivities.filter(activity =>
        format(parseISO(activity.timestamp), 'yyyy-MM-dd') === dayStr
      );
      return {
        date,
        total: dayActivities.length,
        videos: dayActivities.filter(a => a.type === 'video' || a.type === 'lecture_completed').length,
        quizzes: dayActivities.filter(a => a.type === 'quiz' || a.type === 'quiz_completed').length,
        notes: dayActivities.filter(a => a.type === 'note').length,
        details: dayActivities
      };
    });

    setHeatmapData(data);
  }, [studentActivities]);

  // Floating popover card for details
  const renderPopover = () => {
    if (!hoveredDay) return null;
    const { date, total, videos, quizzes, notes, details, x, y } = hoveredDay;
    return (
      <div
        className="fixed z-50 bg-white rounded-xl shadow-2xl border border-gray-200 p-5 min-w-[220px] max-w-xs text-xs"
        style={{
          left: x + 20,
          top: y - 10,
          pointerEvents: 'none'
        }}
      >
        <div className="font-semibold text-gray-900 mb-2 text-sm">
          {format(date, 'EEEE, MMM d, yyyy')}
        </div>
        <div className="flex flex-col gap-1 mb-2">
          <span><span className="font-bold text-blue-700">{total}</span> Total Activities</span>
          <span>▶️ <b>{videos}</b> Video Views</span>
          <span>📝 <b>{quizzes}</b> Quiz Attempts</span>
          <span>🗒️ <b>{notes}</b> Notes</span>
        </div>
        {details.length > 0 && (
          <div className="mt-2">
            <div className="font-medium text-gray-700 mb-1">Recent Activity:</div>
            <ul className="list-disc pl-4 text-gray-600 space-y-1">
              {details.slice(0, 4).map((a, idx) => (
                <li key={idx}>
                  <span className="font-semibold">{activityTypeLabel(a.type)}</span>
                  {a.lectureId && <span className="ml-1 text-gray-400">(Lecture: {a.lectureId})</span>}
                  {a.timestamp && (
                    <span className="ml-2 text-gray-400">
                      {format(parseISO(a.timestamp), 'HH:mm')}
                    </span>
                  )}
                </li>
              ))}
              {details.length > 4 && <li>...and {details.length - 4} more</li>}
            </ul>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">Course Activity Heatmap</h2>
          <p className="text-gray-500 text-sm">Visualize student engagement and activity trends for the last 30 days.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {metrics.map(metric => (
            <button
              key={metric.id}
              onClick={() => setSelectedMetric(metric.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition 
                ${selectedMetric === metric.id
                  ? 'bg-blue-700 text-white shadow'
                  : 'bg-gray-100 text-gray-700 hover:bg-blue-50'}`}
            >
              <span className="mr-1">{metric.icon}</span>
              {metric.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="flex flex-col gap-1">
          {/* Weekday labels */}
          <div className="grid grid-cols-7 gap-2 mb-1">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-xs text-gray-400 font-medium pb-1">
                {day}
              </div>
            ))}
          </div>
          {/* Heatmap grid */}
          <div className="grid grid-cols-7 gap-2">
            {heatmapData.map((day, i) => (
              <div
                key={i}
                className={`aspect-square rounded-lg border transition-colors duration-200 cursor-pointer relative group
                  ${getColorClass(day[selectedMetric])}
                  ${isToday(day.date) ? 'ring-2 ring-blue-400' : ''}
                `}
                onMouseEnter={e => setHoveredDay({ ...day, x: e.clientX, y: e.clientY })}
                onMouseMove={e => setHoveredDay({ ...day, x: e.clientX, y: e.clientY })}
                onMouseLeave={() => setHoveredDay(null)}
                style={{ minWidth: 36, minHeight: 36 }}
              >
                {day[selectedMetric] > 0 && (
                  <span className="absolute bottom-1 right-1 text-[11px] text-blue-900 font-bold">
                    {day[selectedMetric]}
                  </span>
                )}
                {isToday(day.date) && (
                  <span className="absolute top-1 left-1 text-[10px] text-blue-700 font-semibold bg-blue-100 px-1 rounded">
                    Today
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {renderPopover()}

      <div className="mt-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-gray-600 text-xs">Intensity:</span>
          {colorLevels.map((level, i) => (
            <div
              key={i}
              className={`w-5 h-5 rounded-lg border ${level.color} mx-0.5`}
              title={level.label}
            />
          ))}
          <span className="text-gray-600 text-xs ml-2">More</span>
        </div>
        <div className="text-gray-400 text-xs">
          <span className="font-medium">{heatmapData.length}</span> days shown • Updated {format(new Date(), 'MMM d, yyyy')}
        </div>
      </div>
    </div>
  );
};

export default CourseHeatmap;
