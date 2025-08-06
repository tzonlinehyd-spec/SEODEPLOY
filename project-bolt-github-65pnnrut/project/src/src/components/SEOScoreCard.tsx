import React from 'react';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';

interface SEOScoreCardProps {
  score: number;
  title: string;
  description: string;
}

export const SEOScoreCard: React.FC<SEOScoreCardProps> = ({ score, title, description }) => {
  const getScoreColor = (score: number) => {
    if (score >= 80) return '#10B981'; // Green
    if (score >= 60) return '#F59E0B'; // Yellow
    return '#EF4444'; // Red
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    return 'Needs Work';
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <p className="text-sm text-gray-600">{description}</p>
        </div>
        <div className="w-16 h-16">
          <CircularProgressbar
            value={score}
            text={`${score}`}
            styles={buildStyles({
              textSize: '24px',
              pathColor: getScoreColor(score),
              textColor: getScoreColor(score),
              trailColor: '#E5E7EB',
              backgroundColor: '#F3F4F6',
            })}
          />
        </div>
      </div>
      <div className="flex items-center">
        <div 
          className="px-3 py-1 rounded-full text-xs font-medium"
          style={{ 
            backgroundColor: `${getScoreColor(score)}20`,
            color: getScoreColor(score)
          }}
        >
          {getScoreLabel(score)}
        </div>
      </div>
    </div>
  );
};