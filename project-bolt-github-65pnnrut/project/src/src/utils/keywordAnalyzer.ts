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

// Common stop words to filter out
const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
  'by', 'from', 'up', 'about', 'into', 'through', 'during', 'before', 'after',
  'above', 'below', 'between', 'among', 'is', 'are', 'was', 'were', 'be', 'been',
  'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
  'should', 'may', 'might', 'must', 'can', 'this', 'that', 'these', 'those',
  'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them',
  'my', 'your', 'his', 'her', 'its', 'our', 'their', 'mine', 'yours', 'ours',
  'theirs', 'myself', 'yourself', 'himself', 'herself', 'itself', 'ourselves',
  'yourselves', 'themselves', 'what', 'which', 'who', 'whom', 'whose', 'where',
  'when', 'why', 'how', 'all', 'any', 'both', 'each', 'few', 'more', 'most',
  'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so',
  'than', 'too', 'very', 'just', 'now', 'here', 'there', 'then', 'also'
]);

// Industry-specific competitive keywords database
const COMPETITIVE_KEYWORDS = {
  'business': ['marketing', 'strategy', 'growth', 'consulting', 'solutions', 'services', 'professional', 'expert', 'success', 'results'],
  'technology': ['software', 'development', 'innovation', 'digital', 'automation', 'AI', 'machine learning', 'cloud', 'security', 'analytics'],
  'ecommerce': ['shop', 'buy', 'sale', 'discount', 'free shipping', 'best price', 'quality', 'reviews', 'customer service', 'guarantee'],
  'health': ['wellness', 'fitness', 'nutrition', 'healthy', 'treatment', 'care', 'medical', 'doctor', 'therapy', 'prevention'],
  'education': ['learning', 'course', 'training', 'certification', 'skills', 'knowledge', 'expert', 'tutorial', 'guide', 'study'],
  'finance': ['investment', 'savings', 'loan', 'credit', 'banking', 'financial', 'money', 'wealth', 'planning', 'advisor'],
  'real estate': ['property', 'home', 'house', 'apartment', 'rent', 'buy', 'sell', 'investment', 'location', 'market'],
  'food': ['restaurant', 'recipe', 'cooking', 'fresh', 'organic', 'delivery', 'catering', 'menu', 'taste', 'cuisine']
};

export function extractKeywords(html: string, url: string): KeywordAnalysis {
  const keywords: KeywordData[] = [];
  let totalWords = 0;
  
  console.log('Starting keyword extraction for:', url);

  // Extract text from different HTML sections
  const extractTextFromElement = (regex: RegExp, position: KeywordData['position']) => {
    const matches = html.match(regex);
    if (matches) {
      matches.forEach(match => {
        const text = match.replace(/<[^>]*>/g, '').trim();
        if (text) {
          const words = tokenizeText(text);
          words.forEach(word => {
            if (word.length > 2 && !STOP_WORDS.has(word.toLowerCase())) {
              const existing = keywords.find(k => k.keyword.toLowerCase() === word.toLowerCase() && k.position === position);
              if (existing) {
                existing.frequency++;
              } else {
                keywords.push({
                  keyword: word,
                  frequency: 1,
                  density: 0,
                  position,
                  context: text.substring(0, 100) + '...'
                });
              }
            }
          });
          totalWords += words.length;
        }
      });
    }
  };

  // Extract keywords from different sections
  extractTextFromElement(/<title[^>]*>([^<]*)<\/title>/gi, 'title');
  extractTextFromElement(/<meta[^>]*name=["\']description["\'][^>]*content=["\']([^"\']*)["\'][^>]*>/gi, 'meta');
  extractTextFromElement(/<h1[^>]*>([^<]*)<\/h1>/gi, 'h1');
  extractTextFromElement(/<h2[^>]*>([^<]*)<\/h2>/gi, 'h2');
  extractTextFromElement(/<h3[^>]*>([^<]*)<\/h3>/gi, 'h3');
  extractTextFromElement(/<img[^>]*alt=["\']([^"\']*)["\'][^>]*>/gi, 'alt');

  // Extract content from body (simplified)
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  if (bodyMatch) {
    const bodyText = bodyMatch[1].replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
                                  .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
                                  .replace(/<[^>]*>/g, ' ')
                                  .replace(/\s+/g, ' ')
                                  .trim();
    
    const contentWords = tokenizeText(bodyText);
    contentWords.forEach(word => {
      if (word.length > 2 && !STOP_WORDS.has(word.toLowerCase())) {
        const existing = keywords.find(k => k.keyword.toLowerCase() === word.toLowerCase() && k.position === 'content');
        if (existing) {
          existing.frequency++;
        } else {
          keywords.push({
            keyword: word,
            frequency: 1,
            density: 0,
            position: 'content',
            context: bodyText.substring(0, 150) + '...'
          });
        }
      }
    });
    totalWords += contentWords.length;
  }
  
  console.log('Extracted keywords:', keywords.length);
  console.log('Total words:', totalWords);

  // Calculate keyword density
  keywords.forEach(keyword => {
    keyword.density = (keyword.frequency / totalWords) * 100;
  });

  // Sort keywords by frequency
  keywords.sort((a, b) => b.frequency - a.frequency);

  // Categorize keywords
  const primaryKeywords = keywords.filter(k => k.frequency >= 3 && (k.position === 'title' || k.position === 'h1'))
                                  .slice(0, 5)
                                  .map(k => k.keyword);

  const secondaryKeywords = keywords.filter(k => k.frequency >= 2 && k.position !== 'content')
                                   .slice(0, 10)
                                   .map(k => k.keyword);

  const longTailKeywords = extractLongTailKeywords(html);

  // Generate competitive keywords
  const competitiveKeywords = generateCompetitiveKeywords(keywords, url);

  // Identify keyword gaps
  const keywordGaps = identifyKeywordGaps(keywords, url);

  // Generate recommendations
  const recommendations = generateKeywordRecommendations(keywords, totalWords, url);
  
  console.log('Keyword analysis complete:', {
    currentKeywords: keywords.length,
    primaryKeywords: primaryKeywords.length,
    competitiveKeywords: competitiveKeywords.length,
    keywordGaps: keywordGaps.length
  });

  return {
    currentKeywords: keywords.slice(0, 50), // Top 50 keywords
    primaryKeywords,
    secondaryKeywords,
    longTailKeywords,
    keywordDensity: keywords.reduce((sum, k) => sum + k.density, 0),
    totalWords,
    competitiveKeywords,
    keywordGaps,
    recommendations
  };
}

function tokenizeText(text: string): string[] {
  return text.toLowerCase()
             .replace(/[^\w\s]/g, ' ')
             .split(/\s+/)
             .filter(word => word.length > 0);
}

function extractLongTailKeywords(html: string): string[] {
  const longTailPhrases: string[] = [];
  
  // Extract phrases from title and headings
  const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
  if (titleMatch) {
    const phrases = extractPhrasesFromText(titleMatch[1], 3, 5);
    longTailPhrases.push(...phrases);
  }

  const h1Matches = html.match(/<h1[^>]*>([^<]*)<\/h1>/gi);
  if (h1Matches) {
    h1Matches.forEach(match => {
      const text = match.replace(/<[^>]*>/g, '');
      const phrases = extractPhrasesFromText(text, 3, 5);
      longTailPhrases.push(...phrases);
    });
  }

  return [...new Set(longTailPhrases)].slice(0, 10);
}

function extractPhrasesFromText(text: string, minWords: number, maxWords: number): string[] {
  const words = tokenizeText(text).filter(word => !STOP_WORDS.has(word));
  const phrases: string[] = [];

  for (let i = 0; i <= words.length - minWords; i++) {
    for (let len = minWords; len <= Math.min(maxWords, words.length - i); len++) {
      const phrase = words.slice(i, i + len).join(' ');
      if (phrase.length > 10) {
        phrases.push(phrase);
      }
    }
  }

  return phrases;
}

function generateCompetitiveKeywords(keywords: KeywordData[], url: string): string[] {
  const competitive: string[] = [];
  
  // Determine industry based on URL and existing keywords
  const industry = detectIndustry(keywords, url);
  
  if (industry && COMPETITIVE_KEYWORDS[industry]) {
    competitive.push(...COMPETITIVE_KEYWORDS[industry]);
  }

  // Add generic competitive keywords based on existing content
  const existingKeywordSet = new Set(keywords.map(k => k.keyword.toLowerCase()));
  
  // SEO-focused competitive keywords
  const seoKeywords = [
    'best', 'top', 'professional', 'expert', 'quality', 'premium', 'affordable',
    'reliable', 'trusted', 'certified', 'experienced', 'leading', 'innovative',
    'comprehensive', 'complete', 'advanced', 'proven', 'effective', 'efficient'
  ];

  seoKeywords.forEach(keyword => {
    if (!existingKeywordSet.has(keyword)) {
      competitive.push(keyword);
    }
  });

  return competitive.slice(0, 15);
}

function detectIndustry(keywords: KeywordData[], url: string): string | null {
  const urlLower = url.toLowerCase();
  const keywordText = keywords.map(k => k.keyword.toLowerCase()).join(' ');

  // Check URL for industry indicators
  if (urlLower.includes('shop') || urlLower.includes('store') || urlLower.includes('buy')) return 'ecommerce';
  if (urlLower.includes('tech') || urlLower.includes('software') || urlLower.includes('app')) return 'technology';
  if (urlLower.includes('health') || urlLower.includes('medical') || urlLower.includes('fitness')) return 'health';
  if (urlLower.includes('food') || urlLower.includes('restaurant') || urlLower.includes('recipe')) return 'food';
  if (urlLower.includes('real') || urlLower.includes('property') || urlLower.includes('home')) return 'real estate';
  if (urlLower.includes('finance') || urlLower.includes('bank') || urlLower.includes('invest')) return 'finance';
  if (urlLower.includes('learn') || urlLower.includes('course') || urlLower.includes('education')) return 'education';

  // Check keywords for industry indicators
  if (keywordText.includes('business') || keywordText.includes('consulting')) return 'business';
  if (keywordText.includes('software') || keywordText.includes('development')) return 'technology';
  if (keywordText.includes('shop') || keywordText.includes('product')) return 'ecommerce';

  return 'business'; // Default fallback
}

function identifyKeywordGaps(keywords: KeywordData[], url: string): string[] {
  const gaps: string[] = [];
  const existingKeywords = new Set(keywords.map(k => k.keyword.toLowerCase()));

  // Common SEO keywords that should be present
  const essentialKeywords = [
    'services', 'solutions', 'contact', 'about', 'home', 'help', 'support',
    'free', 'new', 'best', 'top', 'professional', 'quality', 'experience'
  ];

  essentialKeywords.forEach(keyword => {
    if (!existingKeywords.has(keyword)) {
      gaps.push(keyword);
    }
  });

  // Location-based keywords (if not present)
  const locationKeywords = ['local', 'near me', 'city', 'area', 'location'];
  locationKeywords.forEach(keyword => {
    if (!existingKeywords.has(keyword)) {
      gaps.push(keyword);
    }
  });

  return gaps.slice(0, 10);
}

function generateKeywordRecommendations(keywords: KeywordData[], totalWords: number, url: string): string[] {
  const recommendations: string[] = [];

  // Keyword density recommendations
  const highDensityKeywords = keywords.filter(k => k.density > 3);
  if (highDensityKeywords.length > 0) {
    recommendations.push(`Reduce keyword density for: ${highDensityKeywords.map(k => k.keyword).join(', ')}. Aim for 1-2% density.`);
  }

  // Missing primary keywords
  const titleKeywords = keywords.filter(k => k.position === 'title');
  if (titleKeywords.length < 2) {
    recommendations.push('Add more relevant keywords to your title tag for better SEO targeting.');
  }

  // H1 keyword optimization
  const h1Keywords = keywords.filter(k => k.position === 'h1');
  if (h1Keywords.length === 0) {
    recommendations.push('Include your primary keywords in H1 tags for better content structure.');
  }

  // Long-tail keyword opportunities
  recommendations.push('Focus on long-tail keywords (3-5 words) to target specific user intent and reduce competition.');

  // Competitive keyword suggestions
  recommendations.push('Consider adding competitive keywords like "professional", "expert", "quality" to improve rankings.');

  // Content length recommendations
  if (totalWords < 300) {
    recommendations.push('Increase content length to 300+ words and naturally incorporate more relevant keywords.');
  }

  return recommendations;
}