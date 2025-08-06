import React, { useState, useEffect } from 'react';
import { Search, Globe, Brain, CheckCircle, AlertCircle, Loader, ExternalLink, TrendingUp, BarChart3, Target, Zap } from 'lucide-react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '../config/firebase';
import { analyzeSEOWithGemini } from './utils/geminiAnalyzer';
import { extractKeywords } from './utils/keywordAnalyzer';
import { FirebaseService } from '../services/firebaseService';
import { SignInSlider } from '../components/SignInSlider';
import { SEOScoreCard } from './components/SEOScoreCard';
import { SEOMetricsChart } from './components/SEOMetricsChart';
import { SEOProgressBar } from './components/SEOProgressBar';
import { SEOIssueCard } from './components/SEOIssueCard';
import { AIInsightsDashboard } from './components/AIInsightsDashboard';
import { DetailedSEOAnalysis } from './components/DetailedSEOAnalysis';
import { KeywordAnalysisDashboard } from './components/KeywordAnalysisDashboard';
import { LocationAnalyticsDashboard } from './components/LocationAnalyticsDashboard';
import { GoogleAnalyticsAuth } from './components/GoogleAnalyticsAuth';
import { RealTimeLocationAnalytics } from './components/RealTimeLocationAnalytics';

interface SEOAnalysis {
  overallScore: number;
  issues: Array<{
    type: 'critical' | 'warning' | 'good';
    title: string;
    description: string;
    recommendation: string;
  }>;
  summary: string;
  keyFindings: string[];
}

interface KeywordAnalysis {
  currentKeywords: Array<{
    keyword: string;
    frequency: number;
    density: number;
    position: 'title' | 'meta' | 'h1' | 'h2' | 'h3' | 'content' | 'alt';
    context: string;
  }>;
  primaryKeywords: string[];
  secondaryKeywords: string[];
  longTailKeywords: string[];
  keywordDensity: number;
  totalWords: number;
  competitiveKeywords: string[];
  keywordGaps: string[];
  recommendations: string[];
}

type Step = 'input' | 'fetching' | 'analyzing' | 'results';

function App() {
  const [currentStep, setCurrentStep] = useState<Step>('input');
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [url, setUrl] = useState('');
  const [html, setHtml] = useState<string>('');
  const [analysis, setAnalysis] = useState<SEOAnalysis | null>(null);
  const [geminiReport, setGeminiReport] = useState<string>('');
  const [keywordAnalysis, setKeywordAnalysis] = useState<KeywordAnalysis | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [gaPropertyId, setGaPropertyId] = useState('');
  const [isGaAuthenticated, setIsGaAuthenticated] = useState(false);

  useEffect(() => {
    // Listen for authentication state changes
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setIsAuthLoading(false);
    });
    // Check for demo user first
    const demoUser = localStorage.getItem('demo-user');
    if (demoUser) {
      try {
        const parsedUser = JSON.parse(demoUser);
        setUser(parsedUser);
        setIsAuthLoading(false);
        return;
      } catch (error) {
        console.error('Error parsing demo user:', error);
        localStorage.removeItem('demo-user');
        localStorage.removeItem('demo-auth-token');
      }
    }

    // Try Firebase auth
    const unsubscribe2 = onAuthStateChanged(auth, (user) => {
      if (!localStorage.getItem('demo-user')) {
        setUser(user);
      }
      setIsAuthLoading(false);
    }, (error) => {
      console.error('Auth state change error:', error);
      // If Firebase auth fails, check for demo user
      const demoUser = localStorage.getItem('demo-user');
      if (demoUser) {
        try {
          const parsedUser = JSON.parse(demoUser);
          setUser(parsedUser);
        } catch (e) {
          console.error('Error parsing demo user:', e);
        }
      }
      setIsAuthLoading(false);
    });

    return () => {
      unsubscribe();
      unsubscribe2();
    };
  }, []);

  useEffect(() => {
    // Check if Google Analytics is already authenticated
    const storedPropertyId = localStorage.getItem('ga4_property_id');
    const storedToken = localStorage.getItem('ga4_access_token');
    
    if (storedPropertyId && storedToken) {
      setGaPropertyId(storedPropertyId);
      setIsGaAuthenticated(true);
    }
  }, []);

  const validateUrl = (url: string): boolean => {
    try {
      new URL(url.startsWith('http') ? url : `https://${url}`);
      return true;
    } catch {
      return false;
    }
  };

  const normalizeUrl = (url: string): string => {
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      return `https://${url}`;
    }
    return url;
  };

  const handleAnalyze = async () => {
    if (!url.trim()) {
      setError('Please enter a website URL');
      return;
    }

    const normalizedUrl = normalizeUrl(url.trim());
    
    if (!validateUrl(normalizedUrl)) {
      setError('Please enter a valid website URL');
      return;
    }

    setError('');
    setIsLoading(true);
    setCurrentStep('fetching');

    try {
      // Step 1: Fetch HTML
      const fetchResult = await FirebaseService.fetchHtml(normalizedUrl);
      const html = fetchResult.html;
      
      if (!html) {
        throw new Error('No HTML content received from the website');
      }
      
      // Step 2: Analyze with Gemini AI
      setCurrentStep('analyzing');
      
     // Store HTML for page-specific analysis
     setHtml(html);
     
      // Extract keywords
      const keywords = extractKeywords(html, normalizedUrl);
      setKeywordAnalysis(keywords);
      
      const seo_report = await analyzeSEOWithGemini(html);
      setGeminiReport(seo_report);
      
      // Also run our built-in analysis for structured data
      setTimeout(async () => {
        try {
          const analysisResult = await FirebaseService.analyzeSEO(html, normalizedUrl);
          setAnalysis(analysisResult);
          
          // Save the report to Firestore if user is authenticated
          if (user && analysisResult) {
            try {
              await FirebaseService.saveSEOReport({
                url: normalizedUrl,
                overallScore: analysisResult.overallScore,
                issues: analysisResult.issues,
                summary: analysisResult.summary,
                keyFindings: analysisResult.keyFindings
              }, user.uid);
              console.log('✅ SEO report saved to database');
            } catch (saveError) {
              console.warn('⚠️ Failed to save SEO report:', saveError);
            }
          }
        } catch (error) {
          console.warn('⚠️ Built-in SEO analysis failed:', error);
        }
      }, 1000);
      
      setCurrentStep('results');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during analysis');
      setCurrentStep('input');
    } finally {
      setIsLoading(false);
    }
  };

  const resetAnalysis = () => {
    setCurrentStep('input');
    setAnalysis(null);
    setKeywordAnalysis(null);
    setHtml('');
    setGeminiReport('');
    setError('');
    setUrl('');
  };

  const handleGaAuthenticated = (propertyId: string) => {
    setGaPropertyId(propertyId);
    setIsGaAuthenticated(true);
  };

  const handleSignIn = (user: User) => {
    setUser(user);
  };

  // Show loading screen while checking authentication
  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Show sign-in slider if user is not authenticated
  if (!user) {
    return <SignInSlider onSignIn={handleSignIn} />;
  }

  const getStepIcon = (step: Step, isActive: boolean, isCompleted: boolean) => {
    const baseClasses = "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300";
    
    if (isCompleted) {
      return (
        <div className={`${baseClasses} bg-green-500 text-white`}>
          <CheckCircle className="w-5 h-5" />
        </div>
      );
    }
    
    if (isActive && isLoading) {
      return (
        <div className={`${baseClasses} bg-blue-500 text-white`}>
          <Loader className="w-5 h-5 animate-spin" />
        </div>
      );
    }
    
    if (isActive) {
      return (
        <div className={`${baseClasses} bg-blue-500 text-white`}>
          {step === 'input' && <Search className="w-5 h-5" />}
          {step === 'fetching' && <Globe className="w-5 h-5" />}
          {step === 'analyzing' && <Brain className="w-5 h-5" />}
          {step === 'results' && <TrendingUp className="w-5 h-5" />}
        </div>
      );
    }
    
    return (
      <div className={`${baseClasses} bg-gray-200 text-gray-500`}>
        {step === 'input' && <Search className="w-5 h-5" />}
        {step === 'fetching' && <Globe className="w-5 h-5" />}
        {step === 'analyzing' && <Brain className="w-5 h-5" />}
        {step === 'results' && <TrendingUp className="w-5 h-5" />}
      </div>
    );
  };

  const steps = [
    { key: 'input' as Step, label: 'Enter URL', description: 'Provide your website URL' },
    { key: 'fetching' as Step, label: 'Fetch Content', description: 'Retrieving website HTML' },
    { key: 'analyzing' as Step, label: 'AI Analysis', description: 'Analyzing with Gemini AI' },
    { key: 'results' as Step, label: 'SEO Report', description: 'View your insights' }
  ];

  const getCurrentStepIndex = () => steps.findIndex(step => step.key === currentStep);

  const formatSEOReport = (report: string): string => {
    return report
      // Format headers with emojis
      .replace(/^(Title tag status and content|Title Tag Analysis|TITLE TAG)/gmi, '📝 **Title Tag Analysis**')
      .replace(/^(Meta description status|Meta Description Analysis|META DESCRIPTION)/gmi, '📄 **Meta Description Analysis**')
      .replace(/^(H1 tag presence|H1 Tag Analysis|H1 TAGS?)/gmi, '🏷️ **H1 Tag Analysis**')
      .replace(/^(Number of images missing alt tags|Image Alt Text|ALT TEXT|IMAGES)/gmi, '🖼️ **Image Alt Text Analysis**')
      .replace(/^(Whether HTTPS is used|HTTPS Status|SSL|SECURITY)/gmi, '🔒 **HTTPS Security Status**')
      .replace(/^(Easy-to-understand SEO suggestions|SEO Suggestions|RECOMMENDATIONS)/gmi, '💡 **SEO Recommendations**')
      
      // Format bullet points
      .replace(/^[-•*]\s*/gm, '• ')
      .replace(/^\d+\.\s*/gm, '• ')
      
      // Format status indicators
      .replace(/\b(good|excellent|perfect|optimized)\b/gi, '✅ $1')
      .replace(/\b(missing|not found|absent|none)\b/gi, '❌ $1')
      .replace(/\b(warning|needs improvement|could be better)\b/gi, '⚠️ $1')
      .replace(/\b(https|ssl|secure)\b/gi, '🔒 $1')
      
      // Format line breaks and paragraphs
      .replace(/\n\n/g, '<br><br>')
      .replace(/\n/g, '<br>')
      
      // Format bold text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      
      // Add spacing for better readability
      .replace(/(<br>)(\s*)(📝|📄|🏷️|🖼️|🔒|💡)/g, '<br><br>$3');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-blue-500 p-3 rounded-xl mr-4">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">SEO Audit Tool</h1>
              {user && (
                <p className="text-sm text-gray-600 mt-1">Welcome back, {user.email}</p>
              )}
            </div>
          </div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Get actionable SEO insights for your website using AI-powered analysis
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-8">
            {steps.map((step, index) => {
              const isActive = step.key === currentStep;
              const isCompleted = getCurrentStepIndex() > index;
              
              return (
                <div key={step.key} className="flex flex-col items-center flex-1">
                  {getStepIcon(step.key, isActive, isCompleted)}
                  <div className="mt-3 text-center">
                    <p className={`text-sm font-medium ${isActive || isCompleted ? 'text-gray-900' : 'text-gray-500'}`}>
                      {step.label}
                    </p>
                    <p className={`text-xs ${isActive || isCompleted ? 'text-gray-600' : 'text-gray-400'}`}>
                      {step.description}
                    </p>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`hidden md:block absolute w-24 h-0.5 mt-4 ml-16 ${
                      isCompleted ? 'bg-green-500' : 'bg-gray-200'
                    }`} style={{ transform: 'translateX(50%)' }} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {currentStep === 'input' && (
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Enter Your Website URL
              </h2>
              <div className="max-w-md mx-auto">
                <div className="relative mb-4">
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="example.com"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors text-lg"
                    onKeyPress={(e) => e.key === 'Enter' && handleAnalyze()}
                  />
                  <Globe className="absolute right-3 top-3.5 w-5 h-5 text-gray-400" />
                </div>
                {error && (
                  <div className="flex items-center justify-center text-red-600 mb-4">
                    <AlertCircle className="w-4 h-4 mr-2" />
                    <span className="text-sm">{error}</span>
                  </div>
                )}
                <button
                  onClick={handleAnalyze}
                  disabled={isLoading}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <Loader className="w-5 h-5 animate-spin mr-2" />
                      Analyzing...
                    </div>
                  ) : (
                    'Run SEO Audit'
                  )}
                </button>
              </div>
            </div>
          )}

          {(currentStep === 'fetching' || currentStep === 'analyzing') && (
            <div className="text-center py-12">
              <div className="mb-8">
                <Loader className="w-16 h-16 animate-spin text-blue-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  {currentStep === 'fetching' ? 'Fetching Website Content...' : 'Analyzing with AI...'}
                </h2>
                <p className="text-gray-600">
                  {currentStep === 'fetching' 
                    ? 'Retrieving your website\'s HTML content for analysis'
                    : 'Gemini AI is examining your website for SEO opportunities'
                  }
                </p>
              </div>
            </div>
          )}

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
                <button
                  onClick={() => {
                    auth.signOut();
                    setUser(null);
                  }}
                  className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-lg transition-colors font-medium"
                >
                  Sign Out
                </button>
              </div>

              {/* Dashboard Overview Cards */}
              {analysis && (
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                  <SEOScoreCard
                    score={analysis.overallScore}
                    title="Overall SEO Score"
                    description="Based on technical factors"
                  />
                  <SEOScoreCard
                    score={Math.max(0, 100 - (analysis.issues.filter(i => i.type === 'critical').length * 20))}
                    title="Critical Issues"
                    description="High-priority fixes needed"
                  />
                  <SEOScoreCard
                    score={Math.min(100, (analysis.issues.filter(i => i.type === 'good').length * 15))}
                    title="Optimization Level"
                    description="SEO best practices followed"
                  />
                </div>
              )}

              {/* Charts and Metrics */}
              {analysis && (
                <div className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                    <BarChart3 className="w-6 h-6 text-blue-500 mr-2" />
                    SEO Metrics Overview
                  </h3>
                  <SEOMetricsChart issues={analysis.issues} />
                </div>
              )}

              {/* Progress Bars */}
              {analysis && (
                <div className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                    <Target className="w-6 h-6 text-green-500 mr-2" />
                    SEO Health Indicators
                  </h3>
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <SEOProgressBar
                      label="Title Optimization"
                      value={analysis.issues.find(i => i.title.includes('Title') && i.type === 'good') ? 1 : 0}
                      maxValue={1}
                      color="green"
                      icon={<div className="text-blue-500">📝</div>}
                    />
                    <SEOProgressBar
                      label="Meta Description"
                      value={analysis.issues.find(i => i.title.includes('Meta') && i.type === 'good') ? 1 : 0}
                      maxValue={1}
                      color="blue"
                      icon={<div className="text-purple-500">📄</div>}
                    />
                    <SEOProgressBar
                      label="Heading Structure"
                      value={analysis.issues.find(i => i.title.includes('H1') && i.type === 'good') ? 1 : 0}
                      maxValue={1}
                      color="yellow"
                      icon={<div className="text-green-500">🏷️</div>}
                    />
                    <SEOProgressBar
                      label="Image Optimization"
                      value={analysis.issues.find(i => i.title.includes('Images') && i.type === 'good') ? 1 : 0}
                      maxValue={1}
                      color="green"
                      icon={<div className="text-orange-500">🖼️</div>}
                    />
                  </div>
                </div>
              )}

              {/* Gemini AI Report */}
              {geminiReport && (
                <div className="mb-8">
                  <AIInsightsDashboard geminiReport={geminiReport} />
                </div>
              )}

              {/* Keyword Analysis */}
              {keywordAnalysis && (
                <div className="mb-8">
                  <KeywordAnalysisDashboard keywordAnalysis={keywordAnalysis} url={normalizeUrl(url)} />
                </div>
              )}

              {/* Location Analytics */}
              {isGaAuthenticated && gaPropertyId ? (
                <div className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                    <Globe className="w-6 h-6 text-purple-500 mr-2" />
                    Real-Time Location Analytics
                  </h3>
                  <RealTimeLocationAnalytics 
                    propertyId={gaPropertyId}
                    isAuthenticated={isGaAuthenticated}
                  />
                </div>
              ) : (
                <div className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                    <Globe className="w-6 h-6 text-purple-500 mr-2" />
                    Location Analytics
                  </h3>
                  <GoogleAnalyticsAuth 
                    onAuthenticated={handleGaAuthenticated}
                    isAuthenticated={isGaAuthenticated}
                  />
                  {!isGaAuthenticated && (
                    <div className="mt-6">
                      <LocationAnalyticsDashboard url={normalizeUrl(url)} />
                    </div>
                  )}
                </div>
              )}

              {/* Overall Score */}
              {analysis && (
                <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-xl p-8 mb-8 shadow-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-2xl font-semibold text-gray-900 mb-2">Technical SEO Score</h3>
                      <p className="text-gray-600">Based on key SEO factors</p>
                    </div>
                    <div className="text-right">
                      <div className="text-5xl font-bold text-blue-600">{analysis.overallScore}/100</div>
                      <div className={`text-sm font-medium ${
                        analysis.overallScore >= 80 ? 'text-green-600' :
                        analysis.overallScore >= 60 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {analysis.overallScore >= 80 ? 'Excellent' :
                         analysis.overallScore >= 60 ? 'Good' : 'Needs Improvement'}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Summary */}
              {analysis && (
                <div className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-900 mb-6">Executive Summary</h3>
                  <div className="bg-gray-50 rounded-xl p-6">
                    <p className="text-gray-700 leading-relaxed">{analysis.summary}</p>
                  </div>
                </div>
              )}

              {/* Key Findings */}
              {analysis && analysis.keyFindings.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                    <Zap className="w-6 h-6 text-yellow-500 mr-2" />
                    Key Findings
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {analysis.keyFindings.map((finding, index) => (
                      <div key={index} className="bg-blue-50 rounded-lg p-6 border border-blue-200 hover:shadow-md transition-shadow">
                        <div className="flex items-start">
                          <CheckCircle className="w-5 h-5 text-blue-500 mr-3 mt-0.5 flex-shrink-0" />
                          <p className="text-gray-700 font-medium">{finding}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Issues and Recommendations */}
              {analysis && (
                <div>
                  <DetailedSEOAnalysis issues={analysis.issues} url={normalizeUrl(url)} />
                </div>
              )}

              {/* Call to Action */}
              <div className="mt-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-10 text-center text-white shadow-2xl">
                <h3 className="text-3xl font-bold mb-4">Ready to Boost Your Rankings? 🚀</h3>
                <p className="text-blue-100 mb-8 max-w-2xl mx-auto text-lg">
                  Use these insights to optimize your website and improve your search engine rankings.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button
                    onClick={resetAnalysis}
                    className="bg-white text-blue-600 hover:bg-gray-100 font-semibold py-4 px-8 rounded-lg transition-colors shadow-lg"
                  >
                    🔍 Analyze Another Site
                  </button>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-4 px-8 rounded-lg transition-colors inline-flex items-center shadow-lg"
                  >
                    🌐 Visit Your Website
                    <ExternalLink className="w-4 h-4 ml-2" />
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-12 text-gray-500">
          <p className="text-lg">Powered by Google Gemini AI • Built with ❤️ for businesses worldwide</p>
        </div>
      </div>
    </div>
  );
}

export default App;