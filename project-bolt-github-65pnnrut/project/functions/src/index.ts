import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  // Check if we have service account credentials
  if (process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      }),
      projectId: process.env.FIREBASE_PROJECT_ID,
    });
  } else {
    // Fallback to default initialization (uses Application Default Credentials)
    admin.initializeApp();
  }
}

interface FetchHtmlRequest {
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

// Fetch HTML Cloud Function
export const fetchHtml = functions.https.onCall(async (data: FetchHtmlRequest, context) => {
  const { url } = data;

  if (!url) {
    throw new functions.https.HttpsError('invalid-argument', 'URL is required');
  }

  // Validate URL
  let validUrl: URL;
  try {
    validUrl = new URL(url.startsWith('http') ? url : `https://${url}`);
  } catch {
    throw new functions.https.HttpsError('invalid-argument', 'Invalid URL format');
  }

  try {
    // Use dynamic import for fetch in Node.js environment
    const fetch = (await import('node-fetch')).default;
    
    const response = await fetch(validUrl.toString(), {
      headers: {
        'User-Agent': 'SEO-Audit-Tool/1.0 (Mozilla/5.0 compatible)',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'gzip, deflate',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
      },
    });

    if (!response.ok) {
      throw new functions.https.HttpsError(
        'failed-precondition',
        `Failed to fetch website: ${response.status} ${response.statusText}`
      );
    }

    const html = await response.text();

    // Basic validation that we got HTML content
    if (!html || html.length < 100) {
      throw new functions.https.HttpsError(
        'failed-precondition',
        "Response appears to be empty or too short"
      );
    }

    console.log(`Successfully fetched ${html.length} characters from ${validUrl.toString()}`);
    return { html, url: validUrl.toString() };

  } catch (error) {
    console.error('Error fetching HTML:', error);
    
    if (error instanceof functions.https.HttpsError) {
      throw error;
    }
    
    throw new functions.https.HttpsError(
      'internal',
      `Failed to fetch website content: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
});

// SEO Analysis Cloud Function
export const seoAnalyze = functions.https.onCall(async (data: SEOAnalyzeRequest, context) => {
  const { html, url } = data;

  if (!html || !url) {
    throw new functions.https.HttpsError('invalid-argument', 'HTML content and URL are required');
  }

  try {
    const analysis = analyzeHTML(html, url);
    console.log(`SEO analysis completed for ${url} with score: ${analysis.overallScore}`);
    return analysis;
  } catch (error) {
    console.error('Error analyzing SEO:', error);
    throw new functions.https.HttpsError(
      'internal',
      error instanceof Error ? error.message : 'Failed to analyze SEO'
    );
  }
});

function extractTextContent(html: string, selector: string): string {
  const regex = new RegExp(`<${selector}[^>]*>([^<]*)</${selector}>`, 'i');
  const match = html.match(regex);
  return match ? match[1].trim() : '';
}

function countOccurrences(html: string, pattern: RegExp): number {
  const matches = html.match(pattern);
  return matches ? matches.length : 0;
}

function analyzeHTML(html: string, url: string): SEOAnalysis {
  const issues: SEOIssue[] = [];
  let score = 0;
  const keyFindings: string[] = [];

  // Title Analysis
  const title = extractTextContent(html, 'title');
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

  // Heading Structure
  const h1Count = countOccurrences(html, /<h1[^>]*>/gi);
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

  // Images Alt Text
  const imgTags = html.match(/<img[^>]*>/gi) || [];
  const imgsWithAlt = imgTags.filter(img => /alt\s*=\s*["'][^"']*["']/i.test(img));
  const imgsWithoutAlt = imgTags.length - imgsWithAlt.length;

  if (imgTags.length > 0) {
    if (imgsWithoutAlt === 0) {
      issues.push({
        type: 'good',
        title: 'All Images Have Alt Text',
        description: `All ${imgTags.length} images have alt attributes for accessibility and SEO.`,
        recommendation: 'Perfect! Continue adding descriptive alt text to all images.'
      });
      score += 15;
      keyFindings.push('All images properly optimized with alt text');
    } else {
      issues.push({
        type: 'warning',
        title: 'Images Missing Alt Text',
        description: `${imgsWithoutAlt} out of ${imgTags.length} images are missing alt attributes.`,
        recommendation: 'Add descriptive alt text to all images for better accessibility and SEO.'
      });
      score += 5;
    }
  }

  // Mobile Viewport
  const hasViewport = /<meta[^>]*name=["\']viewport["\'][^>]*>/i.test(html);
  if (!hasViewport) {
    issues.push({
      type: 'critical',
      title: 'Missing Viewport Meta Tag',
      description: 'Your page lacks a viewport meta tag, affecting mobile usability.',
      recommendation: 'Add <meta name="viewport" content="width=device-width, initial-scale=1"> to your head section.'
    });
  } else {
    score += 15;
    keyFindings.push('Mobile-friendly viewport configuration detected');
  }

  // SSL Check (basic URL analysis)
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

  // Content Length Analysis
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  const bodyContent = bodyMatch ? bodyMatch[1] : html;
  const textContent = bodyContent.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const wordCount = textContent.split(' ').filter(word => word.length > 0).length;

  if (wordCount < 300) {
    issues.push({
      type: 'warning',
      title: 'Low Content Volume',
      description: `Your page has approximately ${wordCount} words, which may be considered thin content.`,
      recommendation: 'Consider adding more valuable, relevant content (aim for 300+ words) to improve SEO.'
    });
  } else {
    score += 10;
    keyFindings.push(`Good content volume with approximately ${wordCount} words`);
  }

  // Generate summary
  const criticalIssues = issues.filter(issue => issue.type === 'critical').length;
  const warningIssues = issues.filter(issue => issue.type === 'warning').length;
  const goodPractices = issues.filter(issue => issue.type === 'good').length;

  let summary = '';
  if (criticalIssues === 0 && warningIssues === 0) {
    summary = `Excellent! Your website follows SEO best practices with ${goodPractices} optimization points implemented correctly. Your site is well-positioned for search engine visibility.`;
  } else if (criticalIssues === 0) {
    summary = `Good foundation! Your website has ${goodPractices} SEO strengths and ${warningIssues} areas for improvement. Focus on the warning items to boost your search rankings.`;
  } else {
    summary = `Your website needs attention with ${criticalIssues} critical SEO issues that should be addressed immediately. These issues are significantly impacting your search engine visibility and should be your top priority.`;
  }

  return {
    overallScore: Math.min(100, Math.max(0, score)),
    issues,
    summary,
    keyFindings
  };
}