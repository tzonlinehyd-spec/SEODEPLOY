import React from 'react';

interface SEOProgressBarProps {
  label: string;
  value: number;
  maxValue: number;
  color: 'green' | 'yellow' | 'red' | 'blue';
  icon?: React.ReactNode;
}

export const SEOProgressBar: React.FC<SEOProgressBarProps> = ({ 
  label, 
  value, 
  maxValue, 
  color,
  icon 
}) => {
  const percentage = Math.min((value / maxValue) * 100, 100);
  
  const colorClasses = {
    green: 'bg-green-500',
    yellow: 'bg-yellow-500',
    red: 'bg-red-500',
    blue: 'bg-blue-500',
  };

  const bgColorClasses = {
    green: 'bg-green-100',
    yellow: 'bg-yellow-100',
    red: 'bg-red-100',
    blue: 'bg-blue-100',
  };

  return (
    <div className="bg-white rounded-lg p-4 border border-gray-100">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center">
          {icon && <div className="mr-2">{icon}</div>}
          <span className="text-sm font-medium text-gray-700">{label}</span>
        </div>
        <span className="text-sm font-semibold text-gray-900">
          {value}/{maxValue}
        </span>
      </div>
      <div className={`w-full ${bgColorClasses[color]} rounded-full h-2`}>
        <div 
          className={`${colorClasses[color]} h-2 rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <div className="mt-1 text-xs text-gray-500">
        {percentage.toFixed(0)}% Complete
      </div>
    </div>
  );
};