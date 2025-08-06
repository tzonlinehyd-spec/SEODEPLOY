interface PageElement {
  type: 'title' | 'meta' | 'h1' | 'h2' | 'h3' | 'image' | 'link';
  content: string;
  attributes?: Record<string, string>;
  location: string;
  lineNumber?: number;
}

interface PageAnalysis {
  url: string;
  pageType: 'homepage' | 'blog' | 'product' | 'category' | 'about' | 'contact' | 'other';
  title: string;
  metaDescription: string;
  h1Tags: PageElement[];
  h2Tags: PageElement[];
  h3Tags: PageElement[];
  images: PageElement[];
  internalLinks: PageElement[];
  issues: Array<{
    type: 'critical' | 'warning' | 'good';
    element: string;
    location: string;
    issue: string;
    recommendation: string;
    pageSpecific: boolean;
  }>;
}

export function parseHTMLForPageAnalysis(html: string, url: string): PageAnalysis {
  const analysis: PageAnalysis = {
    url,
    pageType: 'other',
    title: '',
    metaDescription: '',
    h1Tags: [],
    h2Tags: [],
    h3Tags: [],
    images: [],
    internalLinks: [],
    issues: []
  };

  // Determine page type from URL and content
  const urlLower = url.toLowerCase();
  if (urlLower.includes('/blog/') || urlLower.includes('/post/') || urlLower.includes('/article/')) {
    analysis.pageType = 'blog';
  } else if (urlLower.includes('/product/') || urlLower.includes('/shop/')) {
    analysis.pageType = 'product';
  } else if (urlLower.includes('/category/') || urlLower.includes('/categories/')) {
    analysis.pageType = 'category';
  } else if (urlLower.includes('/about')) {
    analysis.pageType = 'about';
  } else if (urlLower.includes('/contact')) {
    analysis.pageType = 'contact';
  } else if (urlLower === url || urlLower.endsWith('/') || urlLower.split('/').length <= 3) {
    analysis.pageType = 'homepage';
  }

  // Extract title
  const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
  if (titleMatch) {
    analysis.title = titleMatch[1].trim();
  }

  // Extract meta description
  const metaDescMatch = html.match(/<meta[^>]*name=["\']description["\'][^>]*content=["\']([^"\']*)["\'][^>]*>/i);
  if (metaDescMatch) {
    analysis.metaDescription = metaDescMatch[1].trim();
  }

  // Extract H1 tags with context
  const h1Matches = html.matchAll(/<h1[^>]*>([^<]*)<\/h1>/gi);
  for (const match of h1Matches) {
    const beforeContext = html.substring(Math.max(0, match.index! - 200), match.index!);
    const afterContext = html.substring(match.index! + match[0].length, Math.min(html.length, match.index! + match[0].length + 200));
    
    let location = 'Main content area';
    if (beforeContext.includes('header') || beforeContext.includes('nav')) {
      location = 'Header section';
    } else if (beforeContext.includes('article') || beforeContext.includes('post')) {
      location = 'Article/Blog post content';
    } else if (beforeContext.includes('sidebar')) {
      location = 'Sidebar section';
    } else if (beforeContext.includes('footer')) {
      location = 'Footer section';
    }

    analysis.h1Tags.push({
      type: 'h1',
      content: match[1].trim(),
      location,
      lineNumber: html.substring(0, match.index!).split('\n').length
    });
  }

  // Extract H2 tags
  const h2Matches = html.matchAll(/<h2[^>]*>([^<]*)<\/h2>/gi);
  for (const match of h2Matches) {
    const beforeContext = html.substring(Math.max(0, match.index! - 100), match.index!);
    let location = 'Content section';
    if (beforeContext.includes('article')) location = 'Article content';
    if (beforeContext.includes('sidebar')) location = 'Sidebar';

    analysis.h2Tags.push({
      type: 'h2',
      content: match[1].trim(),
      location,
      lineNumber: html.substring(0, match.index!).split('\n').length
    });
  }

  // Extract images with detailed analysis
  const imgMatches = html.matchAll(/<img[^>]*>/gi);
  for (const match of imgMatches) {
    const imgTag = match[0];
    const srcMatch = imgTag.match(/src=["\']([^"\']*)["\']/i);
    const altMatch = imgTag.match(/alt=["\']([^"\']*)["\']/i);
    
    const beforeContext = html.substring(Math.max(0, match.index! - 300), match.index!);
    let location = 'Content area';
    
    if (beforeContext.includes('header')) location = 'Header section';
    else if (beforeContext.includes('hero')) location = 'Hero section';
    else if (beforeContext.includes('article') || beforeContext.includes('post')) location = 'Article/Blog content';
    else if (beforeContext.includes('gallery')) location = 'Image gallery';
    else if (beforeContext.includes('sidebar')) location = 'Sidebar';
    else if (beforeContext.includes('footer')) location = 'Footer';

    analysis.images.push({
      type: 'image',
      content: srcMatch ? srcMatch[1] : 'Unknown source',
      attributes: {
        alt: altMatch ? altMatch[1] : '',
        hasAlt: !!altMatch
      },
      location,
      lineNumber: html.substring(0, match.index!).split('\n').length
    });
  }

  // Generate page-specific issues
  generatePageSpecificIssues(analysis);

  return analysis;
}

function generatePageSpecificIssues(analysis: PageAnalysis) {
  const pageTypeLabels = {
    homepage: 'Homepage',
    blog: 'Blog Post',
    product: 'Product Page',
    category: 'Category Page',
    about: 'About Page',
    contact: 'Contact Page',
    other: 'Page'
  };

  const pageLabel = pageTypeLabels[analysis.pageType];

  // Title analysis
  if (!analysis.title) {
    analysis.issues.push({
      type: 'critical',
      element: 'Title Tag',
      location: `${pageLabel} - HTML <head> section`,
      issue: `Missing title tag on ${pageLabel.toLowerCase()}`,
      recommendation: `Add a descriptive title tag specific to this ${pageLabel.toLowerCase()}. Include your main keyword and brand name.`,
      pageSpecific: true
    });
  } else if (analysis.title.length < 30) {
    analysis.issues.push({
      type: 'warning',
      element: 'Title Tag',
      location: `${pageLabel} - Current title: "${analysis.title}"`,
      issue: `Title too short (${analysis.title.length} characters) on ${pageLabel.toLowerCase()}`,
      recommendation: `Expand the title to 50-60 characters. Current title: "${analysis.title}". Consider adding more descriptive keywords relevant to this ${pageLabel.toLowerCase()}.`,
      pageSpecific: true
    });
  } else if (analysis.title.length > 60) {
    analysis.issues.push({
      type: 'warning',
      element: 'Title Tag',
      location: `${pageLabel} - Current title: "${analysis.title}"`,
      issue: `Title too long (${analysis.title.length} characters) on ${pageLabel.toLowerCase()}`,
      recommendation: `Shorten the title to under 60 characters. Current title: "${analysis.title}". Remove less important words while keeping the main keyword.`,
      pageSpecific: true
    });
  }

  // Meta description analysis
  if (!analysis.metaDescription) {
    analysis.issues.push({
      type: 'critical',
      element: 'Meta Description',
      location: `${pageLabel} - HTML <head> section`,
      issue: `Missing meta description on ${pageLabel.toLowerCase()}`,
      recommendation: `Add a compelling meta description (150-160 characters) that summarizes this ${pageLabel.toLowerCase()}'s content and includes your target keywords.`,
      pageSpecific: true
    });
  } else if (analysis.metaDescription.length < 120) {
    analysis.issues.push({
      type: 'warning',
      element: 'Meta Description',
      location: `${pageLabel} - Current description: "${analysis.metaDescription.substring(0, 50)}..."`,
      issue: `Meta description too short (${analysis.metaDescription.length} characters) on ${pageLabel.toLowerCase()}`,
      recommendation: `Expand the meta description to 150-160 characters. Current: "${analysis.metaDescription}". Add more details about this ${pageLabel.toLowerCase()}.`,
      pageSpecific: true
    });
  }

  // H1 analysis with specific locations
  if (analysis.h1Tags.length === 0) {
    analysis.issues.push({
      type: 'critical',
      element: 'H1 Tag',
      location: `${pageLabel} - Main content area`,
      issue: `Missing H1 tag on ${pageLabel.toLowerCase()}`,
      recommendation: `Add one H1 tag to the main content area of this ${pageLabel.toLowerCase()}. It should clearly describe the page's main topic.`,
      pageSpecific: true
    });
  } else if (analysis.h1Tags.length > 1) {
    const locations = analysis.h1Tags.map(h1 => `"${h1.content}" in ${h1.location}`).join(', ');
    analysis.issues.push({
      type: 'warning',
      element: 'H1 Tags',
      location: `${pageLabel} - Multiple locations: ${locations}`,
      issue: `Multiple H1 tags (${analysis.h1Tags.length}) found on ${pageLabel.toLowerCase()}`,
      recommendation: `Keep only one H1 tag on this ${pageLabel.toLowerCase()}. Convert the others to H2 or H3 tags. Current H1s: ${locations}`,
      pageSpecific: true
    });
  }

  // Image analysis with specific locations
  const imagesWithoutAlt = analysis.images.filter(img => !img.attributes?.hasAlt);
  if (imagesWithoutAlt.length > 0) {
    const imageLocations = imagesWithoutAlt.map(img => `${img.location} (line ${img.lineNumber})`).join(', ');
    analysis.issues.push({
      type: 'warning',
      element: 'Image Alt Text',
      location: `${pageLabel} - Images in: ${imageLocations}`,
      issue: `${imagesWithoutAlt.length} images missing alt text on ${pageLabel.toLowerCase()}`,
      recommendation: `Add descriptive alt text to images in: ${imageLocations}. This improves accessibility and SEO for this ${pageLabel.toLowerCase()}.`,
      pageSpecific: true
    });
  }

  // Page-type specific recommendations
  if (analysis.pageType === 'blog') {
    if (analysis.h2Tags.length < 2) {
      analysis.issues.push({
        type: 'warning',
        element: 'Content Structure',
        location: 'Blog Post - Content sections',
        issue: 'Blog post lacks proper heading structure',
        recommendation: 'Add more H2 headings to break up your blog content into readable sections. This improves user experience and SEO.',
        pageSpecific: true
      });
    }
  } else if (analysis.pageType === 'product') {
    if (!analysis.title.toLowerCase().includes('buy') && !analysis.title.toLowerCase().includes('shop')) {
      analysis.issues.push({
        type: 'warning',
        element: 'Product Title',
        location: 'Product Page - Title optimization',
        issue: 'Product page title could be more commerce-focused',
        recommendation: 'Consider adding action words like "Buy", "Shop", or "Order" to your product page title to improve conversion rates.',
        pageSpecific: true
      });
    }
  }
}