import { httpsCallable, HttpsCallableResult } from 'firebase/functions';
import { functions } from '../config/firebase';
import { collection, addDoc, getDocs, query, where, orderBy, limit, doc, setDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

interface FetchHtmlRequest {
  url: string;
}

interface FetchHtmlResponse {
  html: string;
  url: string;
}

interface SEOAnalyzeRequest {
  html: string;
  url: string;
}

interface SEOIssue {
  type: 'critical' | 'warning' | 'good';
  title: string;
  description: string;
  recommendation: string;
}

interface SEOAnalysis {
  overallScore: number;
  issues: SEOIssue[];
  summary: string;
  keyFindings: string[];
}

interface SEOReport {
  url: string;
  overallScore: number;
  issues: SEOIssue[];
  summary: string;
  keyFindings: string[];
  userId?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export class FirebaseService {
  static async fetchHtml(url: string): Promise<FetchHtmlResponse> {
    try {
      console.log('🔄 Fetching HTML for:', url);
      
      // Try Firebase Functions first
      try {
        const fetchHtmlFunction = httpsCallable<FetchHtmlRequest, FetchHtmlResponse>(functions, 'fetchHtml');
        const result: HttpsCallableResult<FetchHtmlResponse> = await fetchHtmlFunction({ url });
        console.log('✅ HTML fetched via Firebase Functions');
        return result.data;
      } catch (functionError) {
        console.warn('⚠️ Firebase Functions failed, using fallback:', functionError);
        
        // Fallback to direct fetch with CORS proxy
        const proxyUrl = 'https://api.allorigins.win/get?url=';
        const targetUrl = encodeURIComponent(url.startsWith('http') ? url : `https://${url}`);
        
        const response = await fetch(proxyUrl + targetUrl);
        if (!response.ok) {
          throw new Error(`Failed to fetch: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('✅ HTML fetched via CORS proxy');
        
        return {
          html: data.contents,
          url: url
        };
      }
    } catch (error) {
      console.error('❌ Error fetching HTML:', error);
      throw new Error(`Failed to fetch HTML: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static async analyzeSEO(html: string, url: string): Promise<SEOAnalysis> {
    try {
      console.log('🔄 Analyzing SEO for:', url);
      
      // Try Firebase Functions first
      try {
        const analyzeSEOFunction = httpsCallable<SEOAnalyzeRequest, SEOAnalysis>(functions, 'seoAnalyze');
        const result: HttpsCallableResult<SEOAnalysis> = await analyzeSEOFunction({ html, url });
        console.log('✅ SEO analyzed via Firebase Functions');
        return result.data;
      } catch (functionError) {
        console.warn('⚠️ Firebase Functions failed, using fallback analysis:', functionError);
        
        // Fallback to client-side analysis
        return this.fallbackSEOAnalysis(html, url);
      }
    } catch (error) {
      console.error('❌ Error analyzing SEO:', error);
      throw new Error(`Failed to analyze SEO: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private static fallbackSEOAnalysis(html: string, url: string): SEOAnalysis {
    const issues: SEOIssue[] = [];
    let score = 0;
    const keyFindings: string[] = [];

    // Title Analysis
    const title = this.extractTextContent(html, 'title');
    if (!title) {
      issues.push({
        type: 'critical',
        title: 'Missing Page Title',
        description: 'Your page doesn\'t have a title tag, which is crucial for SEO.',
        recommendation: 'Add a descriptive title tag (50-60 characters) that includes your main keyword.'
      });
    } else if (title.length < 30) {
      issues.push({
        type: 'warning',
        title: 'Title Too Short',
        description: `Your title is only ${title.length} characters long.`,
        recommendation: 'Expand your title to 50-60 characters for better SEO impact.'
      });
      score += 10;
    } else if (title.length > 60) {
      issues.push({
        type: 'warning',
        title: 'Title Too Long',
        description: `Your title is ${title.length} characters, which may be truncated in search results.`,
        recommendation: 'Shorten your title to 50-60 characters to avoid truncation.'
      });
      score += 10;
    } else {
      issues.push({
        type: 'good',
        title: 'Good Title Length',
        description: `Your title is ${title.length} characters, which is optimal.`,
        recommendation: 'Great! Your title length is perfect for SEO.'
      });
      score += 20;
      keyFindings.push('Title length is optimized for search engines');
    }

    // Meta Description
    const metaDescRegex = /<meta[^>]*name=["\']description["\'][^>]*content=["\']([^"\']*)["\'][^>]*>/i;
    const metaDescMatch = html.match(metaDescRegex);
    const metaDescription = metaDescMatch ? metaDescMatch[1] : '';

    if (!metaDescription) {
      issues.push({
        type: 'critical',
        title: 'Missing Meta Description',
        description: 'Your page lacks a meta description, missing a key SEO opportunity.',
        recommendation: 'Add a compelling meta description (150-160 characters) that summarizes your page content.'
      });
    } else if (metaDescription.length < 120) {
      issues.push({
        type: 'warning',
        title: 'Meta Description Too Short',
        description: `Your meta description is only ${metaDescription.length} characters.`,
        recommendation: 'Expand to 150-160 characters to maximize search result visibility.'
      });
      score += 10;
    } else if (metaDescription.length > 160) {
      issues.push({
        type: 'warning',
        title: 'Meta Description Too Long',
        description: `Your meta description is ${metaDescription.length} characters and may be truncated.`,
        recommendation: 'Trim to 150-160 characters to avoid truncation in search results.'
      });
      score += 10;
    } else {
      issues.push({
        type: 'good',
        title: 'Optimal Meta Description',
        description: `Your meta description is ${metaDescription.length} characters, which is perfect.`,
        recommendation: 'Excellent! Your meta description length is ideal for SEO.'
      });
      score += 20;
      keyFindings.push('Meta description is properly optimized');
    }

    // H1 Analysis
    const h1Count = this.countOccurrences(html, /<h1[^>]*>/gi);
    if (h1Count === 0) {
      issues.push({
        type: 'critical',
        title: 'Missing H1 Heading',
        description: 'Your page doesn\'t have an H1 tag, which is important for SEO structure.',
        recommendation: 'Add one H1 tag that clearly describes your page\'s main topic.'
      });
    } else if (h1Count > 1) {
      issues.push({
        type: 'warning',
        title: 'Multiple H1 Tags',
        description: `Found ${h1Count} H1 tags. Best practice is to use only one H1 per page.`,
        recommendation: 'Use only one H1 tag and convert others to H2 or H3 tags.'
      });
      score += 10;
    } else {
      issues.push({
        type: 'good',
        title: 'Proper H1 Usage',
        description: 'You have exactly one H1 tag, which is perfect for SEO.',
        recommendation: 'Great! Your heading structure follows SEO best practices.'
      });
      score += 15;
      keyFindings.push('Proper H1 heading structure implemented');
    }

    // HTTPS Check
    if (url.startsWith('https://')) {
      score += 10;
      keyFindings.push('Website uses secure HTTPS protocol');
    } else {
      issues.push({
        type: 'critical',
        title: 'No HTTPS Security',
        description: 'Your website is not using HTTPS, which affects SEO rankings.',
        recommendation: 'Enable HTTPS/SSL certificate for better security and SEO.'
      });
    }

    const criticalIssues = issues.filter(issue => issue.type === 'critical').length;
    const warningIssues = issues.filter(issue => issue.type === 'warning').length;
    const goodPractices = issues.filter(issue => issue.type === 'good').length;

    let summary = '';
    if (criticalIssues === 0 && warningIssues === 0) {
      summary = `Excellent! Your website follows SEO best practices with ${goodPractices} optimization points implemented correctly.`;
    } else if (criticalIssues === 0) {
      summary = `Good foundation! Your website has ${goodPractices} SEO strengths and ${warningIssues} areas for improvement.`;
    } else {
      summary = `Your website needs attention with ${criticalIssues} critical SEO issues that should be addressed immediately.`;
    }

    return {
      overallScore: Math.min(100, Math.max(0, score)),
      issues,
      summary,
      keyFindings
    };
  }

  private static extractTextContent(html: string, selector: string): string {
    const regex = new RegExp(`<${selector}[^>]*>([^<]*)</${selector}>`, 'i');
    const match = html.match(regex);
    return match ? match[1].trim() : '';
  }

  private static countOccurrences(html: string, pattern: RegExp): number {
    const matches = html.match(pattern);
    return matches ? matches.length : 0;
  }

  static async saveSEOReport(report: SEOReport, userId?: string): Promise<string> {
    try {
      console.log('🔄 Saving SEO report to Firestore...');
      
      const reportsCollection = collection(db, 'seoReports');
      const reportData = {
        ...report,
        userId: userId || null,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const docRef = await addDoc(reportsCollection, reportData);
      console.log('✅ SEO report saved to Firestore:', docRef.id);
      return docRef.id;
    } catch (error) {
      console.error('❌ Error saving SEO report:', error);
      
      // Fallback to localStorage
      const reportId = `report_${Date.now()}`;
      const existingReports = JSON.parse(localStorage.getItem('seo_reports') || '[]');
      existingReports.push({ id: reportId, ...report, userId, createdAt: new Date() });
      localStorage.setItem('seo_reports', JSON.stringify(existingReports));
      console.log('✅ SEO report saved to localStorage as fallback');
      
      return reportId;
    }
  }

  static async getUserReports(userId: string, limitCount: number = 10): Promise<any[]> {
    try {
      console.log('🔄 Fetching user reports from Firestore...');
      
      const reportsCollection = collection(db, 'seoReports');
      const q = query(
        reportsCollection,
        where('userId', '==', userId),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );
      
      const querySnapshot = await getDocs(q);
      const reports = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      console.log('✅ User reports fetched from Firestore:', reports.length);
      return reports;
    } catch (error) {
      console.error('❌ Error fetching user reports:', error);
      
      // Fallback to localStorage
      const existingReports = JSON.parse(localStorage.getItem('seo_reports') || '[]');
      const userReports = existingReports.filter((report: any) => report.userId === userId);
      console.log('✅ User reports fetched from localStorage as fallback:', userReports.length);
      
      return userReports.slice(0, limitCount);
    }
  }

  static async testConnection(): Promise<boolean> {
    try {
      console.log('🔄 Testing Firebase connection...');
      
      // Test Firestore connection by writing to test collection
      const testCollection = collection(db, 'test');
      const testDoc = doc(testCollection, 'connection_test');
      
      await setDoc(testDoc, {
        timestamp: new Date(),
        message: 'Connection test successful'
      });
      
      console.log('✅ Firebase connection test successful');
      return true;
    } catch (error) {
      console.error('❌ Firebase connection test failed:', error);
      return false;
    }
  }
}