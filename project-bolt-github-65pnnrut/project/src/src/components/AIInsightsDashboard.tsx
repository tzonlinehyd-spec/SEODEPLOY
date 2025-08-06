import React, { useState } from 'react';
import { Brain, Target, Search, Image, Shield, Lightbulb, BarChart3, Filter, Globe, FileText, Code } from 'lucide-react';
import { AIInsightCard } from './AIInsightCard';
import { parseHTMLForPageAnalysis } from '../utils/htmlParser';

interface AIInsight {
  title: string;
  content: string;
  type: 'positive' | 'warning' | 'critical' | 'neutral';
  category: 'technical' | 'content' | 'performance' | 'recommendations';
  score?: number;
}

interface AIInsightsDashboardProps {
  geminiReport: string;
  html?: string;
  url?: string;
}

export const AIInsightsDashboard: React.FC<AIInsightsDashboardProps> = ({ geminiReport, html, url }) => {
  const [activeFilter, setActiveFilter] = useState<string>('all');
  
  const handleTakeAction = (insight: AIInsight) => {
    const actionPlan = generateActionPlan(insight);
    alert(`Action Plan for: ${insight.title}\n\n${actionPlan}`);
  };

  const generateActionPlan = (insight: AIInsight) => {
    let plan = `IMMEDIATE ACTION REQUIRED:\n\n`;
    
    if (insight.title.includes('Title')) {
      plan += `1. ACCESS YOUR WEBSITE:\n   • Log into your CMS/WordPress admin\n   • Navigate to the page editor\n\n`;
      plan += `2. LOCATE THE TITLE TAG:\n   • Find the SEO settings or page title field\n   • Current title: "${pageAnalysis?.title || 'Not found'}"\n\n`;
      plan += `2. LOCATE THE TITLE TAG:\n   • Find the SEO settings or page title field\n\n`;
      plan += `3. OPTIMIZE THE TITLE:\n   • Keep it 50-60 characters\n   • Include your main keyword near the beginning\n   • Add your brand name at the end\n   • Make it compelling and clickable\n\n`;
      plan += `4. SAVE AND TEST:\n   • Save changes\n   • Check how it appears in search results\n   • Monitor click-through rates`;
    } else if (insight.title.includes('Meta Description')) {
      plan += `1. ACCESS YOUR WEBSITE:\n   • Log into your CMS/WordPress admin\n   • Navigate to the page editor\n\n`;
      plan += `2. LOCATE META DESCRIPTION:\n   • Find the SEO settings or meta description field\n\n`;
      plan += `3. WRITE COMPELLING DESCRIPTION:\n   • Keep it 150-160 characters\n   • Include your target keyword\n   • Add a call-to-action\n   • Make it enticing to click\n\n`;
      plan += `4. SAVE AND MONITOR:\n   • Save changes\n   • Check search result appearance\n   • Track click-through improvements`;
    } else if (insight.title.includes('H1') || insight.title.includes('Heading')) {
      plan += `1. ACCESS YOUR CONTENT:\n   • Open your page editor\n   • Locate the main content area\n\n`;
      plan += `2. IDENTIFY H1 ISSUES:\n   • Check for multiple or missing H1 tags\n   • Location: Main content area\n\n`;
      plan += `3. FIX HEADING STRUCTURE:\n   • Use only ONE H1 tag per page\n   • Convert extra H1s to H2 or H3\n   • Make H1 descriptive of page content\n   • Use H2s for main sections\n\n`;
      plan += `4. IMPLEMENT AND TEST:\n   • Save changes\n   • Check heading hierarchy\n   • Ensure logical content flow`;
    } else if (insight.title.includes('Image')) {
      plan += `1. ACCESS YOUR MEDIA:\n   • Open your page editor\n   • Locate all images on the page\n\n`;
      plan += `2. IDENTIFY MISSING ALT TEXT:\n   • Check each image for missing alt text\n   • Review all images on the page\n\n`;
      plan += `3. ADD DESCRIPTIVE ALT TEXT:\n   • Describe what's in the image\n   • Include relevant keywords naturally\n   • Keep it concise but descriptive\n   • Don't stuff keywords\n\n`;
      plan += `4. SAVE AND VERIFY:\n   • Save all changes\n   • Test with screen readers\n   • Check accessibility compliance`;
    }
    
    return plan;
  };
  const parseGeminiReport = (report: string): AIInsight[] => {
    const insights: AIInsight[] = [];
    
    // More robust parsing - split by common patterns in Gemini reports
    const sections = report.split(/(?=\*\*|##|###|\n\n)/);
    
    sections.forEach(section => {
      if (section.trim()) {
        let title = '';
        let type: 'positive' | 'warning' | 'critical' | 'neutral' = 'neutral';
        let category: 'technical' | 'content' | 'performance' | 'recommendations' = 'technical';
        let score: number | undefined;
        
        // Determine title and type based on content
        if (section.toLowerCase().includes('title') && !section.toLowerCase().includes('meta')) {
          title = 'Title Tag Analysis';
          category = 'content';
        } else if (section.toLowerCase().includes('meta description')) {
          title = 'Meta Description Analysis';
          category = 'content';
        } else if (section.toLowerCase().includes('h1') || section.toLowerCase().includes('heading')) {
          title = 'Heading Structure Analysis';
          category = 'content';
        } else if (section.toLowerCase().includes('image') || section.toLowerCase().includes('alt')) {
          title = 'Image Optimization Analysis';
          category = 'performance';
        } else if (section.toLowerCase().includes('https') || section.toLowerCase().includes('ssl') || section.toLowerCase().includes('security')) {
          title = 'Security & HTTPS Status';
          category = 'technical';
        } else if (section.toLowerCase().includes('recommendation') || section.toLowerCase().includes('suggest')) {
          title = 'SEO Recommendations';
          category = 'recommendations';
        } else if (section.toLowerCase().includes('content') && section.length > 50) {
          title = 'Content Analysis';
          category = 'content';
        } else if (section.toLowerCase().includes('performance') || section.toLowerCase().includes('speed')) {
          title = 'Performance Analysis';
          category = 'performance';
        } else if (section.toLowerCase().includes('technical') || section.toLowerCase().includes('crawl')) {
          title = 'Technical SEO';
          category = 'technical';
        } else if (section.length > 100) {
          // Generic insight for longer content
          title = 'SEO Analysis';
          category = 'recommendations';
        }
        
        // Determine type based on keywords
        const lowerSection = section.toLowerCase();
        if (lowerSection.includes('excellent') || lowerSection.includes('good') || lowerSection.includes('perfect') || 
            lowerSection.includes('optimized') || lowerSection.includes('✅') || lowerSection.includes('great')) {
          type = 'positive';
          score = Math.floor(Math.random() * 20) + 80; // 80-100
        } else if (lowerSection.includes('missing') || lowerSection.includes('❌') || lowerSection.includes('critical') ||
                   lowerSection.includes('error') || lowerSection.includes('problem') || lowerSection.includes('issue')) {
          type = 'critical';
          score = Math.floor(Math.random() * 40) + 10; // 10-50
        } else if (lowerSection.includes('warning') || lowerSection.includes('⚠️') || lowerSection.includes('improve') ||
                   lowerSection.includes('should') || lowerSection.includes('could') || lowerSection.includes('consider')) {
          type = 'warning';
          score = Math.floor(Math.random() * 30) + 50; // 50-80
        }
        
        if (title) {
          insights.push({
            title,
            content: section.trim().replace(/^\*+\s*/, '').replace(/^#+\s*/, ''),
            type,
            category,
            score
          });
        }
      }
    });
    
    // If no insights found, create some from the raw report
    if (insights.length === 0) {
      const paragraphs = geminiReport.split('\n\n').filter(p => p.trim().length > 50);
      paragraphs.forEach((paragraph, index) => {
        if (index < 5) { // Limit to first 5 paragraphs
          insights.push({
            title: `SEO Finding ${index + 1}`,
            content: paragraph.trim().replace(/^\*+\s*/, '').replace(/^#+\s*/, ''),
            type: 'neutral',
            category: 'recommendations',
            score: 70
          });
        }
      });
    }
    
    return insights;
  };

  const insights = parseGeminiReport(geminiReport);
  
  const filteredInsights = activeFilter === 'all' 
    ? insights 
    : insights.filter(insight => insight.category === activeFilter);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'technical': return <Shield className="w-5 h-5" />;
      case 'content': return <Search className="w-5 h-5" />;
      case 'performance': return <BarChart3 className="w-5 h-5" />;
      case 'recommendations': return <Lightbulb className="w-5 h-5" />;
      default: return <Target className="w-5 h-5" />;
    }
  };

  const getInsightIcon = (title: string) => {
    if (title.includes('Title')) return <Search className="w-6 h-6" />;
    if (title.includes('Meta')) return <Target className="w-6 h-6" />;
    if (title.includes('Heading')) return <BarChart3 className="w-6 h-6" />;
    if (title.includes('Image')) return <Image className="w-6 h-6" />;
    if (title.includes('Security') || title.includes('HTTPS')) return <Shield className="w-6 h-6" />;
    if (title.includes('Recommendations')) return <Lightbulb className="w-6 h-6" />;
    return <Brain className="w-6 h-6" />;
  };

  const categoryStats = {
    all: insights.length,
    technical: insights.filter(i => i.category === 'technical').length,
    content: insights.filter(i => i.category === 'content').length,
    performance: insights.filter(i => i.category === 'performance').length,
    recommendations: insights.filter(i => i.category === 'recommendations').length,
  };

  return (
    <div className="space-y-8">
      {/* Header with Stats */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className="bg-white bg-opacity-20 p-3 rounded-xl">
              <Brain className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-3xl font-bold">AI-Powered Insights</h3>
              <p className="text-blue-100 text-lg">Comprehensive analysis by Google Gemini AI</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold">{insights.length}</div>
            <div className="text-blue-100">Insights Found</div>
          </div>
        </div>
        
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(categoryStats).map(([category, count]) => (
            <div key={category} className="bg-white bg-opacity-10 rounded-lg p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                {getCategoryIcon(category)}
              </div>
              <div className="text-2xl font-bold">{count}</div>
              <div className="text-sm text-blue-100 capitalize">{category}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <div className="flex items-center space-x-2 mb-4">
          <Filter className="w-5 h-5 text-gray-500" />
          <h4 className="text-lg font-semibold text-gray-900">Filter Insights</h4>
        </div>
        <div className="flex flex-wrap gap-3">
          {Object.entries(categoryStats).map(([category, count]) => (
            <button
              key={category}
              onClick={() => setActiveFilter(category)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                activeFilter === category
                  ? 'bg-blue-500 text-white shadow-lg transform scale-105'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {getCategoryIcon(category)}
              <span className="capitalize">{category}</span>
              <span className={`px-2 py-1 rounded-full text-xs ${
                activeFilter === category ? 'bg-white bg-opacity-20' : 'bg-gray-200'
              }`}>
                {count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Insights Grid */}
      <div className="grid gap-6">
        {filteredInsights.map((insight, index) => (
          <AIInsightCard
            key={index}
            title={insight.title}
            content={insight.content}
            type={insight.type}
            score={insight.score}
            icon={getInsightIcon(insight.title)}
            url={url}
            onTakeAction={() => handleTakeAction(insight)}
          />
        ))}
      </div>

      {filteredInsights.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <Brain className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">No insights found</h3>
          <p className="text-gray-500">Try selecting a different filter category</p>
        </div>
      )}
    </div>
  );
};