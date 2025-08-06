import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface SEOIssue {
  type: 'critical' | 'warning' | 'good';
  title: string;
  description: string;
  recommendation: string;
}

interface SEOMetricsChartProps {
  issues: SEOIssue[];
}

export const SEOMetricsChart: React.FC<SEOMetricsChartProps> = ({ issues }) => {
  const issuesByType = {
    critical: issues.filter(issue => issue.type === 'critical').length,
    warning: issues.filter(issue => issue.type === 'warning').length,
    good: issues.filter(issue => issue.type === 'good').length,
  };

  const barData = [
    { name: 'Critical Issues', value: issuesByType.critical, color: '#EF4444' },
    { name: 'Warnings', value: issuesByType.warning, color: '#F59E0B' },
    { name: 'Good Practices', value: issuesByType.good, color: '#10B981' },
  ];

  const pieData = [
    { name: 'Critical', value: issuesByType.critical, color: '#EF4444' },
    { name: 'Warning', value: issuesByType.warning, color: '#F59E0B' },
    { name: 'Good', value: issuesByType.good, color: '#10B981' },
  ].filter(item => item.value > 0);

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Bar Chart */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">SEO Issues Breakdown</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis 
              dataKey="name" 
              tick={{ fontSize: 12 }}
              stroke="#6B7280"
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              stroke="#6B7280"
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: '#F9FAFB',
                border: '1px solid #E5E7EB',
                borderRadius: '8px'
              }}
            />
            <Bar 
              dataKey="value" 
              fill="#3B82F6"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Pie Chart */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">SEO Health Distribution</h3>
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{
                backgroundColor: '#F9FAFB',
                border: '1px solid #E5E7EB',
                borderRadius: '8px'
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex justify-center mt-4 space-x-4">
          {pieData.map((entry, index) => (
            <div key={index} className="flex items-center">
              <div 
                className="w-3 h-3 rounded-full mr-2"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-sm text-gray-600">{entry.name}: {entry.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};