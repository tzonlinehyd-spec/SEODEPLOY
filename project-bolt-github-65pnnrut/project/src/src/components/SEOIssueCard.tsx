import React, { useState } from 'react';
import { ChevronDown, ChevronUp, AlertCircle, CheckCircle, AlertTriangle } from 'lucide-react';

interface SEOIssue {
  type: 'critical' | 'warning' | 'good';
  title: string;
  description: string;
  recommendation: string;
}

interface SEOIssueCardProps {
  issue: SEOIssue;
  index: number;
}

export const SEOIssueCard: React.FC<SEOIssueCardProps> = ({ issue, index }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getIssueConfig = (type: string) => {
    switch (type) {
      case 'critical':
        return {
          icon: <AlertCircle className="w-5 h-5" />,
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          iconColor: 'text-red-500',
          badgeColor: 'bg-red-100 text-red-800',
          label: 'Critical'
        };
      case 'warning':
        return {
          icon: <AlertTriangle className="w-5 h-5" />,
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          iconColor: 'text-yellow-500',
          badgeColor: 'bg-yellow-100 text-yellow-800',
          label: 'Warning'
        };
      default:
        return {
          icon: <CheckCircle className="w-5 h-5" />,
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          iconColor: 'text-green-500',
          badgeColor: 'bg-green-100 text-green-800',
          label: 'Good'
        };
    }
  };

  const config = getIssueConfig(issue.type);

  return (
    <div className={`${config.bgColor} ${config.borderColor} border rounded-xl transition-all duration-200 hover:shadow-md`}>
      <div 
        className="p-4 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3 flex-1">
            <div className={`${config.iconColor} mt-0.5`}>
              {config.icon}
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <h4 className="text-lg font-semibold text-gray-900">{issue.title}</h4>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.badgeColor}`}>
                  {config.label}
                </span>
              </div>
              <p className="text-gray-700 text-sm">{issue.description}</p>
            </div>
          </div>
          <button className="ml-4 text-gray-400 hover:text-gray-600 transition-colors">
            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>
      </div>
      
      {isExpanded && (
        <div className="px-4 pb-4 border-t border-gray-200 bg-white rounded-b-xl">
          <div className="pt-4">
            <h5 className="font-medium text-gray-900 mb-2 flex items-center">
              💡 Recommendation:
            </h5>
            <p className="text-gray-700 text-sm leading-relaxed">{issue.recommendation}</p>
          </div>
        </div>
      )}
    </div>
  );
};