import React, { useState } from 'react';
import { ChevronDown, ChevronUp, TrendingUp, TrendingDown, Minus, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

interface AIInsightCardProps {
  title: string;
  content: string;
  type: 'positive' | 'warning' | 'critical' | 'neutral';
  score?: number;
  icon?: React.ReactNode;
  url?: string;
  onTakeAction?: () => void;
}

export const AIInsightCard: React.FC<AIInsightCardProps> = ({ 
  title, 
  content, 
  type, 
  score,
  icon,
  url,
  onTakeAction
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getTypeConfig = (type: string) => {
    switch (type) {
      case 'positive':
        return {
          bgColor: 'bg-gradient-to-r from-green-50 to-emerald-50',
          borderColor: 'border-green-200',
          iconColor: 'text-green-500',
          badgeColor: 'bg-green-100 text-green-800',
          defaultIcon: <CheckCircle className="w-6 h-6" />,
          trendIcon: <TrendingUp className="w-4 h-4" />
        };
      case 'warning':
        return {
          bgColor: 'bg-gradient-to-r from-yellow-50 to-amber-50',
          borderColor: 'border-yellow-200',
          iconColor: 'text-yellow-500',
          badgeColor: 'bg-yellow-100 text-yellow-800',
          defaultIcon: <AlertTriangle className="w-6 h-6" />,
          trendIcon: <Minus className="w-4 h-4" />
        };
      case 'critical':
        return {
          bgColor: 'bg-gradient-to-r from-red-50 to-rose-50',
          borderColor: 'border-red-200',
          iconColor: 'text-red-500',
          badgeColor: 'bg-red-100 text-red-800',
          defaultIcon: <XCircle className="w-6 h-6" />,
          trendIcon: <TrendingDown className="w-4 h-4" />
        };
      default:
        return {
          bgColor: 'bg-gradient-to-r from-blue-50 to-indigo-50',
          borderColor: 'border-blue-200',
          iconColor: 'text-blue-500',
          badgeColor: 'bg-blue-100 text-blue-800',
          defaultIcon: <CheckCircle className="w-6 h-6" />,
          trendIcon: <Minus className="w-4 h-4" />
        };
    }
  };

  const config = getTypeConfig(type);

  const formatContent = (content: string) => {
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>')
      .replace(/•/g, '•');
  };
  return (
    <div className={`${config.bgColor} ${config.borderColor} border-2 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1`}>
      <div 
        className="p-6 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-4 flex-1">
            <div className={`${config.iconColor} p-2 rounded-lg bg-white shadow-sm`}>
              {icon || config.defaultIcon}
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-3">
                <h4 className="text-xl font-bold text-gray-900">{title}</h4>
                {score !== undefined && (
                  <div className="flex items-center space-x-2">
                    <div className={`flex items-center space-x-1 px-3 py-1 rounded-full ${config.badgeColor}`}>
                      {config.trendIcon}
                      <span className="font-semibold text-sm">{score}/100</span>
                    </div>
                  </div>
                )}
              </div>
              <div 
                className="text-gray-700 text-base leading-relaxed"
                dangerouslySetInnerHTML={{
                  __html: formatContent(content.length > 150 && !isExpanded 
                    ? `${content.substring(0, 150)}...` 
                    : content)
                }}
              />
            </div>
          </div>
          <div className="flex flex-col items-end space-y-2">
            {(type === 'warning' || type === 'critical') && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (onTakeAction) onTakeAction();
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  type === 'critical' 
                    ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg hover:shadow-xl' 
                    : 'bg-yellow-500 hover:bg-yellow-600 text-white shadow-lg hover:shadow-xl'
                }`}
              >
                🚀 Fix This Issue
              </button>
            )}
            <button className="ml-4 text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-lg hover:bg-white">
              {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>
      
      {isExpanded && content.length > 150 && (
        <div className="px-6 pb-6 border-t border-white bg-white bg-opacity-50 rounded-b-xl">
          <div className="pt-4">
            <div 
              className="text-gray-700 text-base leading-relaxed"
              dangerouslySetInnerHTML={{ __html: formatContent(content) }}
            />
            {url && (type === 'warning' || type === 'critical') && (
              <div className="mt-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h6 className="font-medium text-gray-900 mb-1">Ready to implement these changes?</h6>
                    <p className="text-sm text-gray-600">Open your website to start optimizing</p>
                  </div>
                  <div className="flex space-x-3">
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors inline-flex items-center shadow-lg"
                    >
                      🌐 Open Website
                    </a>
                    {onTakeAction && (
                      <button
                        onClick={onTakeAction}
                        className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-lg"
                      >
                        📋 Get Action Plan
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};