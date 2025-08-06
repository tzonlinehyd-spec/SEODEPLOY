import React, { useState } from 'react';
import { Search, TrendingUp, Target, Zap, Filter, BarChart3, Eye, Lightbulb, ArrowRight, Copy, ExternalLink } from 'lucide-react';

interface KeywordData {
  keyword: string;
  frequency: number;
  density: number;
  position: 'title' | 'meta' | 'h1' | 'h2' | 'h3' | 'content' | 'alt';
  context: string;
}

interface KeywordAnalysis {
  currentKeywords: KeywordData[];
  primaryKeywords: string[];
  secondaryKeywords: string[];
  longTailKeywords: string[];
  keywordDensity: number;
  totalWords: number;
  competitiveKeywords: string[];
  keywordGaps: string[];
  recommendations: string[];
}

interface KeywordAnalysisDashboardProps {
  keywordAnalysis: KeywordAnalysis;
  url: string;
}

export const KeywordAnalysisDashboard: React.FC<KeywordAnalysisDashboardProps> = ({ 
  keywordAnalysis, 
  url 
}) => {
  const [activeTab, setActiveTab] = useState<'current' | 'competitive' | 'gaps' | 'recommendations'>('current');
  const [selectedPosition, setSelectedPosition] = useState<string>('all');

  const getPositionColor = (position: string) => {
    const colors = {
      title: 'bg-purple-100 text-purple-800 border-purple-200',
      meta: 'bg-blue-100 text-blue-800 border-blue-200',
      h1: 'bg-green-100 text-green-800 border-green-200',
      h2: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      h3: 'bg-orange-100 text-orange-800 border-orange-200',
      content: 'bg-gray-100 text-gray-800 border-gray-200',
      alt: 'bg-pink-100 text-pink-800 border-pink-200'
    };
    return colors[position as keyof typeof colors] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getDensityColor = (density: number) => {
    if (density > 3) return 'text-red-600 bg-red-50';
    if (density > 1.5) return 'text-yellow-600 bg-yellow-50';
    return 'text-green-600 bg-green-50';
  };

  const filteredKeywords = selectedPosition === 'all' 
    ? keywordAnalysis.currentKeywords 
    : keywordAnalysis.currentKeywords.filter(k => k.position === selectedPosition);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert(`Copied "${text}" to clipboard!`);
  };

  const tabCounts = {
    current: keywordAnalysis.currentKeywords.length,
    competitive: keywordAnalysis.competitiveKeywords.length,
    gaps: keywordAnalysis.keywordGaps.length,
    recommendations: keywordAnalysis.recommendations.length
  };

  return (
    <div className="space-y-8">
      {/* Header with Stats */}
      <div className="bg-gradient-to-r from-green-600 to-teal-600 rounded-2xl p-8 text-white shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className="bg-white bg-opacity-20 p-3 rounded-xl">
              <Search className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-3xl font-bold">Keyword Analysis</h3>
              <p className="text-green-100 text-lg">Current keywords & competitive opportunities</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold">{keywordAnalysis.totalWords}</div>
            <div className="text-green-100">Total Words</div>
          </div>
        </div>
        
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white bg-opacity-10 rounded-lg p-4 text-center">
            <Target className="w-6 h-6 mx-auto mb-2" />
            <div className="text-2xl font-bold">{keywordAnalysis.primaryKeywords.length}</div>
            <div className="text-sm text-green-100">Primary Keywords</div>
          </div>
          <div className="bg-white bg-opacity-10 rounded-lg p-4 text-center">
            <TrendingUp className="w-6 h-6 mx-auto mb-2" />
            <div className="text-2xl font-bold">{keywordAnalysis.competitiveKeywords.length}</div>
            <div className="text-sm text-green-100">Competitive Keywords</div>
          </div>
          <div className="bg-white bg-opacity-10 rounded-lg p-4 text-center">
            <Zap className="w-6 h-6 mx-auto mb-2" />
            <div className="text-2xl font-bold">{keywordAnalysis.keywordGaps.length}</div>
            <div className="text-sm text-green-100">Keyword Gaps</div>
          </div>
          <div className="bg-white bg-opacity-10 rounded-lg p-4 text-center">
            <BarChart3 className="w-6 h-6 mx-auto mb-2" />
            <div className="text-2xl font-bold">{keywordAnalysis.keywordDensity.toFixed(1)}%</div>
            <div className="text-sm text-green-100">Avg Density</div>
          </div>
        </div>
      </div>

      {/* Primary Keywords Highlight */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <h4 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <Target className="w-6 h-6 text-green-500 mr-2" />
          Primary Keywords (High Impact)
        </h4>
        <div className="flex flex-wrap gap-3">
          {keywordAnalysis.primaryKeywords.map((keyword, index) => (
            <div key={index} className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg px-4 py-2 flex items-center space-x-2">
              <span className="font-medium text-green-800">{keyword}</span>
              <button
                onClick={() => copyToClipboard(keyword)}
                className="text-green-600 hover:text-green-800 transition-colors"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
        {keywordAnalysis.primaryKeywords.length === 0 && (
          <p className="text-gray-500 italic">No primary keywords identified. Consider optimizing your title and H1 tags.</p>
        )}
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <div className="flex flex-wrap gap-3 mb-6">
          {Object.entries(tabCounts).map(([tab, count]) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                activeTab === tab
                  ? 'bg-green-500 text-white shadow-lg transform scale-105'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span className="capitalize">{tab === 'current' ? 'Current Keywords' : tab}</span>
              <span className={`px-2 py-1 rounded-full text-xs ${
                activeTab === tab ? 'bg-white bg-opacity-20' : 'bg-gray-200'
              }`}>
                {count}
              </span>
            </button>
          ))}
        </div>

        {/* Current Keywords Tab */}
        {activeTab === 'current' && (
          <div className="space-y-6">
            {/* Position Filter */}
            <div className="flex items-center space-x-4">
              <Filter className="w-5 h-5 text-gray-500" />
              <select
                value={selectedPosition}
                onChange={(e) => setSelectedPosition(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="all">All Positions</option>
                <option value="title">Title Tags</option>
                <option value="meta">Meta Descriptions</option>
                <option value="h1">H1 Headings</option>
                <option value="h2">H2 Headings</option>
                <option value="h3">H3 Headings</option>
                <option value="content">Content</option>
                <option value="alt">Alt Text</option>
              </select>
            </div>

            {/* Keywords Grid */}
            <div className="grid gap-4">
              {filteredKeywords.slice(0, 20).map((keyword, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <span className="font-semibold text-gray-900 text-lg">{keyword.keyword}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPositionColor(keyword.position)}`}>
                        {keyword.position.toUpperCase()}
                      </span>
                      <button
                        onClick={() => copyToClipboard(keyword.keyword)}
                        className="text-gray-500 hover:text-gray-700 transition-colors"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-center">
                        <div className="text-sm font-medium text-gray-600">Frequency</div>
                        <div className="text-lg font-bold text-gray-900">{keyword.frequency}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-medium text-gray-600">Density</div>
                        <div className={`text-lg font-bold px-2 py-1 rounded ${getDensityColor(keyword.density)}`}>
                          {keyword.density.toFixed(2)}%
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">Context:</span> {keyword.context}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Competitive Keywords Tab */}
        {activeTab === 'competitive' && (
          <div className="space-y-6">
            <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
              <h5 className="font-semibold text-blue-900 mb-3 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2" />
                Competitive Keywords to Consider
              </h5>
              <p className="text-blue-800 mb-4">
                These keywords are commonly used by competitors in your industry and could help improve your rankings.
              </p>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                {keywordAnalysis.competitiveKeywords.map((keyword, index) => (
                  <div key={index} className="bg-white rounded-lg p-4 border border-blue-200 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-900">{keyword}</span>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => copyToClipboard(keyword)}
                          className="text-blue-600 hover:text-blue-800 transition-colors"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <a
                          href={`https://www.google.com/search?q=${encodeURIComponent(keyword + ' ' + new URL(url).hostname)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                    <div className="mt-2 text-xs text-gray-500">
                      Research this keyword for your industry
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Keyword Gaps Tab */}
        {activeTab === 'gaps' && (
          <div className="space-y-6">
            <div className="bg-yellow-50 rounded-lg p-6 border border-yellow-200">
              <h5 className="font-semibold text-yellow-900 mb-3 flex items-center">
                <Zap className="w-5 h-5 mr-2" />
                Keyword Opportunities (Missing Keywords)
              </h5>
              <p className="text-yellow-800 mb-4">
                These important keywords are missing from your content and could be valuable additions.
              </p>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                {keywordAnalysis.keywordGaps.map((keyword, index) => (
                  <div key={index} className="bg-white rounded-lg p-4 border border-yellow-200 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-900">{keyword}</span>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => copyToClipboard(keyword)}
                          className="text-yellow-600 hover:text-yellow-800 transition-colors"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button className="bg-yellow-500 hover:bg-yellow-600 text-white px-2 py-1 rounded text-xs font-medium transition-colors">
                          Add to Content
                        </button>
                      </div>
                    </div>
                    <div className="mt-2 text-xs text-gray-500">
                      Consider adding this keyword to your content
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Recommendations Tab */}
        {activeTab === 'recommendations' && (
          <div className="space-y-6">
            <div className="bg-purple-50 rounded-lg p-6 border border-purple-200">
              <h5 className="font-semibold text-purple-900 mb-4 flex items-center">
                <Lightbulb className="w-5 h-5 mr-2" />
                Expert Keyword Recommendations
              </h5>
              <div className="space-y-4">
                {keywordAnalysis.recommendations.map((recommendation, index) => (
                  <div key={index} className="bg-white rounded-lg p-4 border border-purple-200">
                    <div className="flex items-start space-x-3">
                      <div className="bg-purple-100 rounded-full p-2 mt-1">
                        <ArrowRight className="w-4 h-4 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-gray-800 leading-relaxed">{recommendation}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Long-tail Keywords Section */}
            {keywordAnalysis.longTailKeywords.length > 0 && (
              <div className="bg-green-50 rounded-lg p-6 border border-green-200">
                <h5 className="font-semibold text-green-900 mb-4 flex items-center">
                  <Target className="w-5 h-5 mr-2" />
                  Long-tail Keyword Opportunities
                </h5>
                <div className="space-y-3">
                  {keywordAnalysis.longTailKeywords.map((keyword, index) => (
                    <div key={index} className="bg-white rounded-lg p-3 border border-green-200 flex items-center justify-between">
                      <span className="font-medium text-gray-900">"{keyword}"</span>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => copyToClipboard(keyword)}
                          className="text-green-600 hover:text-green-800 transition-colors"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-medium">
                          Low Competition
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action Call-to-Action */}
      <div className="bg-gradient-to-r from-green-600 to-teal-600 rounded-xl p-8 text-center text-white shadow-2xl">
        <h3 className="text-2xl font-bold mb-4">Ready to Optimize Your Keywords? 🎯</h3>
        <p className="text-green-100 mb-6 max-w-2xl mx-auto">
          Use these keyword insights to improve your content, meta tags, and overall SEO strategy.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white text-green-600 hover:bg-gray-100 font-semibold py-3 px-6 rounded-lg transition-colors inline-flex items-center"
          >
            <Eye className="w-5 h-5 mr-2" />
            Open Website to Optimize
          </a>
          <button
            onClick={() => {
              const allKeywords = [
                ...keywordAnalysis.competitiveKeywords,
                ...keywordAnalysis.keywordGaps
              ].join(', ');
              copyToClipboard(allKeywords);
            }}
            className="bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors inline-flex items-center"
          >
            <Copy className="w-5 h-5 mr-2" />
            Copy All Keywords
          </button>
        </div>
      </div>
    </div>
  );
};