@@ .. @@
 import React, { useState, useEffect } from 'react';
 import { Search, Globe, Brain, CheckCircle, AlertCircle, Loader, ExternalLink, TrendingUp, BarChart3, Target, Zap } from 'lucide-react';
 import { analyzeSEOWithGemini } from './utils/geminiAnalyzer';
 import { extractKeywords } from './utils/keywordAnalyzer';
import { FirebaseService } from './services/firebaseService';
-import { SEOScoreCard } from './components/SEOScoreCard';
-import { SEOMetricsChart } from './components/SEOMetricsChart';
-import { SEOProgressBar } from './components/SEOProgressBar';
-import { SEOIssueCard } from './components/SEOIssueCard';
-import { AIInsightsDashboard } from './components/AIInsightsDashboard';
-import { DetailedSEOAnalysis } from './components/DetailedSEOAnalysis';
-import { KeywordAnalysisDashboard } from './components/KeywordAnalysisDashboard';
-import { LocationAnalyticsDashboard } from './components/LocationAnalyticsDashboard';
-import { GoogleAnalyticsAuth } from './components/GoogleAnalyticsAuth';
-import { RealTimeLocationAnalytics } from './components/RealTimeLocationAnalytics';
+
+// Lazy load heavy components
+const SEOScoreCard = React.lazy(() => import('./components/SEOScoreCard').then(m => ({ default: m.SEOScoreCard })));
+const SEOMetricsChart = React.lazy(() => import('./components/SEOMetricsChart').then(m => ({ default: m.SEOMetricsChart })));
+const SEOProgressBar = React.lazy(() => import('./components/SEOProgressBar').then(m => ({ default: m.SEOProgressBar })));
+const AIInsightsDashboard = React.lazy(() => import('./components/AIInsightsDashboard').then(m => ({ default: m.AIInsightsDashboard })));
+const DetailedSEOAnalysis = React.lazy(() => import('./components/DetailedSEOAnalysis').then(m => ({ default: m.DetailedSEOAnalysis })));
+const KeywordAnalysisDashboard = React.lazy(() => import('./components/KeywordAnalysisDashboard').then(m => ({ default: m.KeywordAnalysisDashboard })));
+const LocationAnalyticsDashboard = React.lazy(() => import('./components/LocationAnalyticsDashboard').then(m => ({ default: m.LocationAnalyticsDashboard })));
+const GoogleAnalyticsAuth = React.lazy(() => import('./components/GoogleAnalyticsAuth').then(m => ({ default: m.GoogleAnalyticsAuth })));
+const RealTimeLocationAnalytics = React.lazy(() => import('./components/RealTimeLocationAnalytics').then(m => ({ default: m.RealTimeLocationAnalytics })));

@@ .. @@
   const [gaPropertyId, setGaPropertyId] = useState('');
   const [isGaAuthenticated, setIsGaAuthenticated] = useState(false);
+  const [showResults, setShowResults] = useState(false);

@@ .. @@
       setCurrentStep('analyzing');
       
-     // Store HTML for page-specific analysis
-     setHtml(html);
+      // Store HTML for page-specific analysis
+      setHtml(html);
       
-      // Extract keywords
-      const keywords = extractKeywords(html, normalizedUrl);
-      setKeywordAnalysis(keywords);
+      // Extract keywords in background
+      setTimeout(() => {
+        const keywords = extractKeywords(html, normalizedUrl);
+        setKeywordAnalysis(keywords);
+      }, 100);
       
       const seo_report = await analyzeSEOWithGemini(html);
       setGeminiReport(seo_report);
       
       // Also run our built-in analysis for structured data
-        method: 'POST',
-        headers: { 
          const analysisResult = await FirebaseService.analyzeSEO(html, normalizedUrl);
          setAnalysis(analysisResult);
      }
+      }, 200);
       
       setCurrentStep('results');
+      setShowResults(true);
     } catch (err) {
       setError(err instanceof Error ? err.message : 'An error occurred during analysis');
       setCurrentStep('input');
@@ .. @@
     setHtml('');
     setGeminiReport('');
     setError('');
     setUrl('');
+    setShowResults(false);
   };

@@ .. @@
           {currentStep === 'results' && (analysis || geminiReport) && (
             <div>
               <div className="flex items-center justify-between mb-8">
                 <div>
                   <h2 className="text-3xl font-bold text-gray-900 mb-2">SEO Dashboard</h2>
                   <p className="text-gray-600">Comprehensive analysis powered by Gemini AI</p>
                 </div>
                 <button
                   onClick={resetAnalysis}
                   className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg transition-colors font-medium"
                 >
                   Analyze New Site
                 </button>
               </div>

-              {/* Dashboard Overview Cards */}
-              {analysis && (
-                <div className="grid md:grid-cols-3 gap-6 mb-8">
-                  <SEOScoreCard
-                    score={analysis.overallScore}
-                    title="Overall SEO Score"
-                    description="Based on technical factors"
-                  />
-                  <SEOScoreCard
-                    score={Math.max(0, 100 - (analysis.issues.filter(i => i.type === 'critical').length * 20))}
-                    title="Critical Issues"
-                    description="High-priority fixes needed"
-                  />
-                  <SEOScoreCard
-                    score={Math.min(100, (analysis.issues.filter(i => i.type === 'good').length * 15))}
-                    title="Optimization Level"
-                    description="SEO best practices followed"
-                  />
-                </div>
-              )}
-
-              {/* Charts and Metrics */}
-              {analysis && (
-                <div className="mb-8">
-                  <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
-                    <BarChart3 className="w-6 h-6 text-blue-500 mr-2" />
-                    SEO Metrics Overview
-                  </h3>
-                  <SEOMetricsChart issues={analysis.issues} />
-                </div>
-              )}
-
-              {/* Progress Bars */}
-              {analysis && (
-                <div className="mb-8">
-                  <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
-                    <Target className="w-6 h-6 text-green-500 mr-2" />
-                    SEO Health Indicators
-                  </h3>
-                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
-                    <SEOProgressBar
-                      label="Title Optimization"
-                      value={analysis.issues.find(i => i.title.includes('Title') && i.type === 'good') ? 1 : 0}
-                      maxValue={1}
-                      color="green"
-                      icon={<div className="text-blue-500">📝</div>}
-                    />
-                    <SEOProgressBar
-                      label="Meta Description"
-                      value={analysis.issues.find(i => i.title.includes('Meta') && i.type === 'good') ? 1 : 0}
-                      maxValue={1}
-                      color="blue"
-                      icon={<div className="text-purple-500">📄</div>}
-                    />
-                    <SEOProgressBar
-                      label="Heading Structure"
-                      value={analysis.issues.find(i => i.title.includes('H1') && i.type === 'good') ? 1 : 0}
-                      maxValue={1}
-                      color="yellow"
-                      icon={<div className="text-green-500">🏷️</div>}
-                    />
-                    <SEOProgressBar
-                      label="Image Optimization"
-                      value={analysis.issues.find(i => i.title.includes('Images') && i.type === 'good') ? 1 : 0}
-                      maxValue={1}
-                      color="green"
-                      icon={<div className="text-orange-500">🖼️</div>}
-                    />
-                  </div>
-                </div>
-              )}
-
-              {/* Gemini AI Report */}
-              {geminiReport && (
-                <div className="mb-8">
-                  <AIInsightsDashboard geminiReport={geminiReport} />
-                </div>
-              )}
-
-              {/* Keyword Analysis */}
-              {keywordAnalysis && (
-                <div className="mb-8">
-                  <KeywordAnalysisDashboard keywordAnalysis={keywordAnalysis} url={normalizeUrl(url)} />
-                </div>
-              )}
-
-              {/* Location Analytics */}
-              {isGaAuthenticated && gaPropertyId ? (
-                <div className="mb-8">
-                  <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
-                    <Globe className="w-6 h-6 text-purple-500 mr-2" />
-                    Real-Time Location Analytics
-                  </h3>
-                  <RealTimeLocationAnalytics 
-                    propertyId={gaPropertyId}
-                    isAuthenticated={isGaAuthenticated}
-                  />
-                </div>
-              ) : (
-                <div className="mb-8">
-                  <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
-                    <Globe className="w-6 h-6 text-purple-500 mr-2" />
-                    Location Analytics
-                  </h3>
-                  <GoogleAnalyticsAuth 
-                    onAuthenticated={handleGaAuthenticated}
-                    isAuthenticated={isGaAuthenticated}
-                  />
-                  {!isGaAuthenticated && (
-                    <div className="mt-6">
-                      <LocationAnalyticsDashboard url={normalizeUrl(url)} />
-                    </div>
-                  )}
-                </div>
-              )}
+              <React.Suspense fallback={
+                <div className="text-center py-8">
+                  <Loader className="w-8 h-8 animate-spin text-blue-500 mx-auto mb-4" />
+                  <p className="text-gray-600">Loading dashboard components...</p>
+                </div>
+              }>
+                {/* Dashboard Overview Cards */}
+                {analysis && (
+                  <div className="grid md:grid-cols-3 gap-6 mb-8">
+                    <SEOScoreCard
+                      score={analysis.overallScore}
+                      title="Overall SEO Score"
+                      description="Based on technical factors"
+                    />
+                    <SEOScoreCard
+                      score={Math.max(0, 100 - (analysis.issues.filter(i => i.type === 'critical').length * 20))}
+                      title="Critical Issues"
+                      description="High-priority fixes needed"
+                    />
+                    <SEOScoreCard
+                      score={Math.min(100, (analysis.issues.filter(i => i.type === 'good').length * 15))}
+                      title="Optimization Level"
+                      description="SEO best practices followed"
+                    />
+                  </div>
+                )}
+
+                {/* Charts and Metrics */}
+                {analysis && (
+                  <div className="mb-8">
+                    <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
+                      <BarChart3 className="w-6 h-6 text-blue-500 mr-2" />
+                      SEO Metrics Overview
+                    </h3>
+                    <SEOMetricsChart issues={analysis.issues} />
+                  </div>
+                )}
+
+                {/* Progress Bars */}
+                {analysis && (
+                  <div className="mb-8">
+                    <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
+                      <Target className="w-6 h-6 text-green-500 mr-2" />
+                      SEO Health Indicators
+                    </h3>
+                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
+                      <SEOProgressBar
+                        label="Title Optimization"
+                        value={analysis.issues.find(i => i.title.includes('Title') && i.type === 'good') ? 1 : 0}
+                        maxValue={1}
+                        color="green"
+                        icon={<div className="text-blue-500">📝</div>}
+                      />
+                      <SEOProgressBar
+                        label="Meta Description"
+                        value={analysis.issues.find(i => i.title.includes('Meta') && i.type === 'good') ? 1 : 0}
+                        maxValue={1}
+                        color="blue"
+                        icon={<div className="text-purple-500">📄</div>}
+                      />
+                      <SEOProgressBar
+                        label="Heading Structure"
+                        value={analysis.issues.find(i => i.title.includes('H1') && i.type === 'good') ? 1 : 0}
+                        maxValue={1}
+                        color="yellow"
+                        icon={<div className="text-green-500">🏷️</div>}
+                      />
+                      <SEOProgressBar
+                        label="Image Optimization"
+                        value={analysis.issues.find(i => i.title.includes('Images') && i.type === 'good') ? 1 : 0}
+                        maxValue={1}
+                        color="green"
+                        icon={<div className="text-orange-500">🖼️</div>}
+                      />
+                    </div>
+                  </div>
+                )}
+
+                {/* Gemini AI Report */}
+                {geminiReport && (
+                  <div className="mb-8">
+                    <AIInsightsDashboard geminiReport={geminiReport} />
+                  </div>
+                )}
+
+                {/* Keyword Analysis */}
+                {keywordAnalysis && (
+                  <div className="mb-8">
+                    <KeywordAnalysisDashboard keywordAnalysis={keywordAnalysis} url={normalizeUrl(url)} />
+                  </div>
+                )}
+
+                {/* Location Analytics */}
+                {isGaAuthenticated && gaPropertyId ? (
+                  <div className="mb-8">
+                    <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
+                      <Globe className="w-6 h-6 text-purple-500 mr-2" />
+                      Real-Time Location Analytics
+                    </h3>
+                    <RealTimeLocationAnalytics 
+                      propertyId={gaPropertyId}
+                      isAuthenticated={isGaAuthenticated}
+                    />
+                  </div>
+                ) : (
+                  <div className="mb-8">
+                    <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
+                      <Globe className="w-6 h-6 text-purple-500 mr-2" />
+                      Location Analytics
+                    </h3>
+                    <GoogleAnalyticsAuth 
+                      onAuthenticated={handleGaAuthenticated}
+                      isAuthenticated={isGaAuthenticated}
+                    />
+                    {!isGaAuthenticated && (
+                      <div className="mt-6">
+                        <LocationAnalyticsDashboard url={normalizeUrl(url)} />
+                      </div>
+                    )}
+                  </div>
+                )}
+              </React.Suspense>

@@ .. @@
               {/* Issues and Recommendations */}
               {analysis && (
-                <div>
-                  <DetailedSEOAnalysis issues={analysis.issues} url={normalizeUrl(url)} />
-                </div>
+                <React.Suspense fallback={
+                  <div className="text-center py-8">
+                    <Loader className="w-8 h-8 animate-spin text-blue-500 mx-auto mb-4" />
+                    <p className="text-gray-600">Loading detailed analysis...</p>
+                  </div>
+                }>
+                  <div>
+                    <DetailedSEOAnalysis issues={analysis.issues} url={normalizeUrl(url)} />
+                  </div>
+                </React.Suspense>
               )}