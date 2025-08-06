import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Gemini SEO Analysis Code Block
 * 
 * Model: gemini-1.5-flash
 * Input variable: html_code (string)
 * Output variable: seo_report (string)
 */

const genAI = new GoogleGenerativeAI('AIzaSyBIoDjtCzE6rnqeoJ1wbIKAhrz_b_VvJys');

function truncateHtmlForAnalysis(html_code: string): string {
  try {
    // Extract head section (contains most SEO elements)
    const headMatch = html_code.match(/<head[^>]*>([\s\S]*?)<\/head>/i);
    const headContent = headMatch ? headMatch[0] : '';
    
    // Extract body opening tag and first part of body content
    const bodyMatch = html_code.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    let bodyContent = '';
    
    if (bodyMatch) {
      const fullBodyContent = bodyMatch[1];
      // Take first 3000 characters of body content to capture main content
      const truncatedBodyContent = fullBodyContent.substring(0, 3000);
      bodyContent = `<body${bodyMatch[0].match(/<body([^>]*)>/i)?.[1] || ''}>${truncatedBodyContent}${fullBodyContent.length > 3000 ? '...[content truncated]' : ''}</body>`;
    }
    
    // Extract title if not in head
    const titleMatch = html_code.match(/<title[^>]*>([^<]*)<\/title>/i);
    const titleContent = titleMatch ? titleMatch[0] : '';
    
    // Extract meta tags if not in head
    const metaMatches = html_code.match(/<meta[^>]*>/gi) || [];
    const metaContent = metaMatches.slice(0, 10).join('\n'); // Limit to first 10 meta tags
    
    // Extract h1 tags
    const h1Matches = html_code.match(/<h1[^>]*>([^<]*)<\/h1>/gi) || [];
    const h1Content = h1Matches.slice(0, 5).join('\n'); // Limit to first 5 h1 tags
    
    // Extract img tags for alt text analysis
    const imgMatches = html_code.match(/<img[^>]*>/gi) || [];
    const imgContent = imgMatches.slice(0, 20).join('\n'); // Limit to first 20 images
    
    // Combine essential SEO elements
    const truncatedHtml = `
<!DOCTYPE html>
<html>
${headContent}
${bodyContent}

<!-- Additional SEO Elements -->
${titleContent}
${metaContent}
${h1Content}
${imgContent}
</html>
    `.trim();
    
    // Final safety check - if still too long, truncate further
    if (truncatedHtml.length > 15000) {
      return truncatedHtml.substring(0, 15000) + '...[content truncated for analysis]';
    }
    
    return truncatedHtml;
    
  } catch (error) {
    // Fallback: simple truncation if parsing fails
    return html_code.substring(0, 10000) + '...[content truncated for analysis]';
  }
}

export async function analyzeSEOWithGemini(html_code: string): Promise<string> {
  try {
    // Truncate HTML to stay within token limits while preserving SEO elements
    const truncatedHtml = truncateHtmlForAnalysis(html_code);
    
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `Analyze the HTML of this website and return a beginner-friendly SEO report. Include:

Title tag status and content

Meta description status

H1 tag presence

Number of images missing alt tags

Whether HTTPS is used

Easy-to-understand SEO suggestions

HTML:
${truncatedHtml}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const seo_report = response.text();

    return seo_report;

  } catch (error) {
    console.error('Gemini API Error:', error);
    throw new Error(`Failed to analyze SEO with Gemini: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}