import React, { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp, AlertCircle, CheckCircle, AlertTriangle, MapPin, Edit3, Image, Hash, FileText, ExternalLink, Globe, Code, Eye, Zap } from 'lucide-react';
import { parseHTMLForPageAnalysis } from '../utils/htmlParser';

interface SEOIssue {
  type: 'critical' | 'warning' | 'good';
  title: string;
  description: string;
  recommendation: string;
}

interface DetailedSEOAnalysisProps {
  issues: SEOIssue[];
  url: string;
  html?: string;
}

interface ActionableRecommendation {
  location: string;
  action: string;
  priority: 'high' | 'medium' | 'low';
  impact: string;
  example?: string;
}

export const DetailedSEOAnalysis: React.FC<DetailedSEOAnalysisProps> = ({ issues, url, html }) => {
  const [expandedCards, setExpandedCards] = useState<Set<number>>(new Set());
  const [activeTab, setActiveTab] = useState<'all' | 'critical' | 'warning' | 'good'>('all');

  const pageAnalysis = useMemo(() => {
    return html ? parseHTMLForPageAnalysis(html, url) : null;
  }, [html, url]);

  const toggleCard = (index: number) => {
    const newExpanded = new Set(expandedCards);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedCards(newExpanded);
  };

  const getActionableRecommendations = (issue: SEOIssue): ActionableRecommendation[] => {
    const recommendations: ActionableRecommendation[] = [];

    // Enhanced recommendations with page-specific context
    if (issue.title.includes('Title')) {
      if (issue.type === 'critical') {
        recommendations.push({
          location: `${pageAnalysis?.pageType === 'blog' ? 'Blog Post' : 'Page'} - HTML <head> section`,
          action: `CRITICAL: Add a <title> tag immediately. This is essential for search engine rankings and user experience.`,
          priority: 'high',
          impact: 'Without a title tag, your page will not rank well in search engines. This is a fundamental SEO requirement that must be fixed immediately.',
          example: pageAnalysis?.pageType === 'blog' 
            ? '<title>Your Target Keyword | Compelling Blog Post Title - Brand Name</title>'
            : '<title>Primary Keyword | Value Proposition - Brand Name</title>'
        });
      } else if (issue.title.includes('Short')) {
        recommendations.push({
          location: `Current title: "${pageAnalysis?.title || 'Unknown'}"`,
          action: 'OPTIMIZE: Expand your title to 50-60 characters to maximize search engine visibility and click-through rates.',
          priority: 'medium',
          impact: 'Longer, more descriptive titles perform better in search results. You\'re missing opportunities to include more relevant keywords and compelling copy.',
          example: pageAnalysis?.title 
            ? `BEFORE: "${pageAnalysis.title}" (${pageAnalysis.title.length} chars)\nAFTER: "${pageAnalysis.title} | Additional Keywords & Value Prop" (50-60 chars)`
            : 'Example: "SEO Services | Boost Rankings & Traffic - YourBrand"'
        });
      } else if (issue.title.includes('Long')) {
        recommendations.push({
          location: `Current title: "${pageAnalysis?.title || 'Unknown'}"`,
          action: 'URGENT: Shorten your title to under 60 characters to prevent truncation in search results.',
          priority: 'medium',
          impact: 'Long titles get cut off in search results, reducing click-through rates and making your listing less appealing to users.',
          example: pageAnalysis?.title 
            ? `BEFORE: "${pageAnalysis.title}" (${pageAnalysis.title.length} chars)\nAFTER: Keep most important keywords and remove filler words (under 60 chars)`
            : 'Focus on your main keyword and value proposition, remove unnecessary words'
        });
      }
    }

    if (issue.title.includes('Meta Description')) {
      if (issue.type === 'critical') {
        recommendations.push({
          location: `${pageAnalysis?.pageType === 'blog' ? 'Blog Post' : 'Page'} - HTML <head> section`,
          action: `CRITICAL: Add a meta description immediately. This directly impacts your search result appearance and click-through rates.`,
          priority: 'high',
          impact: 'Without a meta description, search engines will create their own snippet from your content, which is often less compelling and may not represent your page well.',
          example: pageAnalysis?.pageType === 'blog'
            ? '<meta name="description" content="Learn [main topic] with our comprehensive guide. Discover [key benefit 1], [key benefit 2], and actionable tips to [desired outcome]. Read now!">'
            : '<meta name="description" content="[Your service/product] helps [target audience] achieve [main benefit]. Get [specific result] with our proven [solution]. Start today!">'
        });
      } else {
        recommendations.push({
          location: `Current description: "${pageAnalysis?.metaDescription?.substring(0, 50) || 'Unknown'}..."`,
          action: 'OPTIMIZE: Adjust your meta description to 150-160 characters for optimal search result display.',
          priority: 'medium',
          impact: 'Properly sized meta descriptions get fully displayed in search results, leading to higher click-through rates and better user experience.',
          example: pageAnalysis?.metaDescription
            ? `CURRENT: "${pageAnalysis.metaDescription}" (${pageAnalysis.metaDescription.length} chars)\nOPTIMIZED: ${pageAnalysis.metaDescription.length < 120 ? 'Expand with compelling benefits, keywords, and call-to-action' : 'Focus on core value proposition and main keyword, remove unnecessary words'}`
            : 'Include your target keyword, main benefit, and a call-to-action within 150-160 characters'
        });
      }
    }

    if (issue.title.includes('H1')) {
      if (issue.type === 'critical') {
        recommendations.push({
          location: `${pageAnalysis?.pageType === 'blog' ? 'Blog Post' : 'Page'} - Main content area`,
          action: `CRITICAL: Add exactly one H1 tag to your page immediately. This is essential for content structure and SEO.`,
          priority: 'high',
          impact: 'H1 tags tell search engines what your page is about. Missing H1 tags significantly hurt your ability to rank for your target keywords.',
          example: pageAnalysis?.pageType === 'blog'
            ? '<h1>How to [Achieve Desired Outcome]: Complete Guide for [Target Audience]</h1>'
            : '<h1>[Primary Keyword] | [Value Proposition] for [Target Audience]</h1>'
        });
      } else if (issue.title.includes('Multiple')) {
        const h1Locations = pageAnalysis?.h1Tags.map(h1 => `"${h1.content}" in ${h1.location}`).join(', ') || 'various locations';
        recommendations.push({
          location: `Multiple H1s found: ${h1Locations}`,
          action: 'URGENT: Fix your heading structure by keeping only one H1 tag and converting others to H2/H3 tags.',
          priority: 'medium',
          impact: 'Multiple H1 tags confuse search engines about your page\'s main topic and dilute your SEO efforts. Proper heading hierarchy improves both SEO and user experience.',
          example: pageAnalysis?.h1Tags.length 
            ? `KEEP AS H1: "${pageAnalysis.h1Tags[0].content}"\nCONVERT TO H2: ${pageAnalysis.h1Tags.slice(1).map(h1 => `"${h1.content}"`).join(', ')}\nUSE H3 for subsections under each H2`
            : 'Structure: H1 (main topic) → H2 (main sections) → H3 (subsections)'
        });
      }
    }

    if (issue.title.includes('Images') && issue.title.includes('Alt')) {
      const imagesWithoutAlt = pageAnalysis?.images.filter(img => !img.attributes?.hasAlt) || [];
      const imageLocations = imagesWithoutAlt.map(img => `${img.location} (line ${img.lineNumber})`).join(', ') || 'various locations';
      
      recommendations.push({
        location: `Images missing alt text in: ${imageLocations}`,
        action: `ACCESSIBILITY & SEO: Add descriptive alt text to all ${imagesWithoutAlt.length} images immediately.`,
        priority: 'medium',
        impact: 'Missing alt text hurts accessibility for visually impaired users and prevents search engines from understanding your images. This impacts both SEO rankings and legal compliance.',
        example: imagesWithoutAlt.length > 0 
          ? `BEFORE: <img src="${imagesWithoutAlt[0].content}">\nAFTER: <img src="${imagesWithoutAlt[0].content}" alt="[Describe what's in the image, include relevant keywords naturally]">\n\nExample: alt="Professional team meeting discussing SEO strategy in modern office"`
          : 'Example: <img src="team-photo.jpg" alt="Marketing team collaborating on SEO strategy in bright office space">'
      });
    }

    if (issue.title.includes('HTTPS')) {
      recommendations.push({
        location: 'Server/hosting configuration',
        action: 'SECURITY CRITICAL: Install SSL certificate and implement HTTPS redirects immediately.',
        priority: 'high',
        impact: 'Non-HTTPS websites are marked as "Not Secure" by browsers, severely impacting user trust and search rankings. This is a critical ranking factor that must be addressed.',
        example: 'Contact your hosting provider to install SSL certificate, then add 301 redirects from HTTP to HTTPS in your .htaccess file or server configuration'
      });
    }

    return recommendations;
  };

  const getIssueConfig = (type: string) => {
    switch (type) {
      case 'critical':
        return {
          icon: <AlertCircle className="w-5 h-5" />,
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          iconColor: 'text-red-500',
          badgeColor: 'bg-red-100 text-red-800',
          label: 'Critical',
          accentColor: 'bg-red-500'
        };
      case 'warning':
        return {
          icon: <AlertTriangle className="w-5 h-5" />,
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          iconColor: 'text-yellow-500',
          badgeColor: 'bg-yellow-100 text-yellow-800',
          label: 'Warning',
          accentColor: 'bg-yellow-500'
        };
      default:
        return {
          icon: <CheckCircle className="w-5 h-5" />,
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          iconColor: 'text-green-500',
          badgeColor: 'bg-green-100 text-green-800',
          label: 'Good',
          accentColor: 'bg-green-500'
        };
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  const filteredIssues = activeTab === 'all' ? issues : issues.filter(issue => issue.type === activeTab);

  const issueCounts = {
    all: issues.length,
    critical: issues.filter(i => i.type === 'critical').length,
    warning: issues.filter(i => i.type === 'warning').length,
    good: issues.filter(i => i.type === 'good').length,
  };

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-white shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className="bg-white bg-opacity-20 p-3 rounded-xl">
              <AlertCircle className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-3xl font-bold">Detailed SEO Analysis</h3>
              <p className="text-indigo-100 text-lg">Actionable recommendations with specific locations</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold">{issues.length}</div>
            <div className="text-indigo-100">Total Findings</div>
          </div>
        </div>
        
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white bg-opacity-10 rounded-lg p-4 text-center">
            <AlertCircle className="w-6 h-6 mx-auto mb-2" />
            <div className="text-2xl font-bold">{issueCounts.critical}</div>
            <div className="text-sm text-indigo-100">Critical</div>
          </div>
          <div className="bg-white bg-opacity-10 rounded-lg p-4 text-center">
            <AlertTriangle className="w-6 h-6 mx-auto mb-2" />
            <div className="text-2xl font-bold">{issueCounts.warning}</div>
            <div className="text-sm text-indigo-100">Warnings</div>
          </div>
          <div className="bg-white bg-opacity-10 rounded-lg p-4 text-center">
            <CheckCircle className="w-6 h-6 mx-auto mb-2" />
            <div className="text-2xl font-bold">{issueCounts.good}</div>
            <div className="text-sm text-indigo-100">Good</div>
          </div>
          <div className="bg-white bg-opacity-10 rounded-lg p-4 text-center">
            <ExternalLink className="w-6 h-6 mx-auto mb-2" />
            <div className="text-lg font-bold">Live</div>
            <div className="text-sm text-indigo-100">Analysis</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <div className="flex flex-wrap gap-3">
          {Object.entries(issueCounts).map(([type, count]) => (
            <button
              key={type}
              onClick={() => setActiveTab(type as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                activeTab === type
                  ? 'bg-indigo-500 text-white shadow-lg transform scale-105'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span className="capitalize">{type}</span>
              <span className={`px-2 py-1 rounded-full text-xs ${
                activeTab === type ? 'bg-white bg-opacity-20' : 'bg-gray-200'
              }`}>
                {count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Issues List */}
      <div className="space-y-6">
        {filteredIssues.map((issue, index) => {
          const config = getIssueConfig(issue.type);
          const isExpanded = expandedCards.has(index);
          const recommendations = getActionableRecommendations(issue);

          return (
            <div key={index} className={`${config.bgColor} ${config.borderColor} border-2 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300`}>
              {/* Card Header */}
              <div 
                className="p-6 cursor-pointer"
                onClick={() => toggleCard(index)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <div className={`${config.iconColor} p-2 rounded-lg bg-white shadow-sm`}>
                      {config.icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <h4 className="text-xl font-bold text-gray-900">{issue.title}</h4>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${config.badgeColor}`}>
                          {config.label}
                        </span>
                      </div>
                      <p className="text-gray-700 text-base leading-relaxed mb-4">{issue.description}</p>
                      
                      {/* Quick Action Preview */}
                      {recommendations.length > 0 && (
                        <div className="flex items-center text-sm text-gray-600">
                          <MapPin className="w-4 h-4 mr-1" />
                          <span>{recommendations.length} actionable recommendation{recommendations.length > 1 ? 's' : ''}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <button className="ml-4 text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-lg hover:bg-white">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              
              {/* Expanded Content */}
              {isExpanded && (
                <div className="border-t border-white bg-white bg-opacity-50 rounded-b-xl">
                  <div className="p-6 space-y-6">
                    {/* General Recommendation */}
                    <div>
                      <h5 className="font-semibold text-gray-900 mb-3 flex items-center">
                        💡 General Recommendation:
                      </h5>
                      <p className="text-gray-700 leading-relaxed bg-white p-4 rounded-lg border border-gray-200">
                        {issue.recommendation}
                      </p>
                    </div>

                    {/* Actionable Steps */}
                    {recommendations.length > 0 && (
                      <div>
                        <h5 className="font-semibold text-gray-900 mb-4 flex items-center">
                          🎯 Specific Actions to Take:
                        </h5>
                        <div className="space-y-4">
                          {recommendations.map((rec, recIndex) => (
                            <div key={recIndex} className="bg-white rounded-lg border border-gray-200 p-5 hover:shadow-md transition-shadow">
                              <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center space-x-2">
                                  <div className={`w-2 h-2 rounded-full ${config.accentColor}`} />
                                  <span className="font-medium text-gray-900">Step {recIndex + 1}</span>
                                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(rec.priority)}`}>
                                    {rec.priority} priority
                                  </span>
                                </div>
                              </div>
                              
                              <div className="space-y-3">
                                <div className="flex items-start space-x-3">
                                  <MapPin className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                                  <div>
                                    <span className="text-sm font-medium text-gray-600">📍 Exact Location:</span>
                                    <p className="text-gray-800">{rec.location}</p>
                                  </div>
                                </div>
                                
                                <div className="flex items-start space-x-3">
                                  <Edit3 className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                                  <div>
                                    <span className="text-sm font-medium text-gray-600">🎯 Required Action:</span>
                                    <p className="text-gray-800">{rec.action}</p>
                                  </div>
                                </div>
                                
                                <div className="flex items-start space-x-3">
                                  <AlertCircle className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                                  <div>
                                    <span className="text-sm font-medium text-gray-600">💥 SEO Impact:</span>
                                    <p className="text-gray-800">{rec.impact}</p>
                                  </div>
                                </div>
                                
                                {rec.example && (
                                  <div className="flex items-start space-x-3">
                                    <FileText className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                                    <div className="flex-1">
                                      <span className="text-sm font-medium text-gray-600">💡 Implementation Example:</span>
                                      <div className="bg-gray-50 rounded-md p-3 mt-1 font-mono text-sm text-gray-800 overflow-x-auto">
                                        {rec.example}
                                      </div>
                                    </div>
                                  </div>
                                )}
                                
                                {/* Action Button */}
                                <div className="mt-4 pt-4 border-t border-gray-200">
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-gray-600">Ready to implement?</span>
                                    <div className="flex space-x-2">
                                      <a
                                        href={url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={`px-3 py-1 rounded-md text-xs font-medium transition-colors inline-flex items-center ${
                                          rec.priority === 'high' 
                                            ? 'bg-red-500 hover:bg-red-600 text-white' 
                                            : rec.priority === 'medium'
                                            ? 'bg-yellow-500 hover:bg-yellow-600 text-white'
                                            : 'bg-blue-500 hover:bg-blue-600 text-white'
                                        }`}
                                      >
                                        🚀 Fix Now
                                        <ExternalLink className="w-3 h-3 ml-1" />
                                      </a>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Page-Specific Context */}
                    {pageAnalysis && (
                      <div>
                        <h5 className="font-semibold text-gray-900 mb-4 flex items-center">
                          🎯 Page Context & Specific Locations:
                        </h5>
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-5 border border-blue-200">
                          <div className="grid md:grid-cols-2 gap-4">
                            <div>
                              <h6 className="font-medium text-gray-900 mb-2 flex items-center">
                                <Globe className="w-4 h-4 mr-2 text-blue-500" />
                                Page Information
                              </h6>
                              <div className="space-y-1 text-sm">
                                <p><span className="font-medium">Type:</span> {pageAnalysis.pageType.charAt(0).toUpperCase() + pageAnalysis.pageType.slice(1)}</p>
                                {pageAnalysis.title && <p><span className="font-medium">Current Title:</span> "{pageAnalysis.title}"</p>}
                                {pageAnalysis.metaDescription && (
                                  <p><span className="font-medium">Meta Description:</span> "{pageAnalysis.metaDescription.substring(0, 60)}..."</p>
                                )}
                              </div>
                            </div>
                            
                            <div>
                              <h6 className="font-medium text-gray-900 mb-2 flex items-center">
                                <Code className="w-4 h-4 mr-2 text-green-500" />
                                Quick Stats
                              </h6>
                              <div className="space-y-1 text-sm">
                                <p><span className="font-medium">H1 Tags:</span> {pageAnalysis.h1Tags.length}</p>
                                <p><span className="font-medium">H2 Tags:</span> {pageAnalysis.h2Tags.length}</p>
                                <p><span className="font-medium">Images:</span> {pageAnalysis.images.length}</p>
                                <p><span className="font-medium">Missing Alt Text:</span> {pageAnalysis.images.filter(img => !img.attributes?.hasAlt).length}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                    {/* Quick Access Link */}
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <h6 className="font-medium text-gray-900 mb-1">Need to access your website?</h6>
                          <p className="text-sm text-gray-600">Open your site to implement these changes</p>
                        </div>
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors inline-flex items-center"
                        >
                          Open Site
                          <ExternalLink className="w-4 h-4 ml-2" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filteredIssues.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <CheckCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">No issues found in this category</h3>
          <p className="text-gray-500">Try selecting a different filter</p>
        </div>
      )}
    </div>
  );
};