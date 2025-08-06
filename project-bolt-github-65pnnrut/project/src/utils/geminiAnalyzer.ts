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
      // Take first 2000 characters of body content to capture main content (reduced for faster processing)
      const truncatedBodyContent = fullBodyContent.substring(0, 2000);
      bodyContent = `<body${bodyMatch[0].match(/<body([^>]*)>/i)?.[1] || ''}>${truncatedBodyContent}${fullBodyContent.length > 3000 ? '...[content truncated]' : ''}</body>`;
    }
    
    // Extract title if not in head
    const titleMatch = html_code.match(/<title[^>]*>([^<]*)<\/title>/i);
    const titleContent = titleMatch ? titleMatch[0] : '';
    
    // Extract meta tags if not in head
    const metaMatches = html_code.match(/<meta[^>]*>/gi) || [];
    const metaContent = metaMatches.slice(0, 5).join('\n'); // Limit to first 5 meta tags
    
    // Extract h1 tags
    const h1Matches = html_code.match(/<h1[^>]*>([^<]*)<\/h1>/gi) || [];
    const h1Content = h1Matches.slice(0, 3).join('\n'); // Limit to first 3 h1 tags
    
    // Extract img tags for alt text analysis
    const imgMatches = html_code.match(/<img[^>]*>/gi) || [];
    const imgContent = imgMatches.slice(0, 10).join('\n'); // Limit to first 10 images
    
    // Combine essential SEO elements
    const truncatedHtml = `
${headContent}
${titleContent}
${metaContent}
${h1Content}
${imgContent}
${bodyContent}
    `.trim();
    
    // Final safety check - if still too long, truncate further
    if (truncatedHtml.length > 8000) {
      return truncatedHtml.substring(0, 8000) + '...[content truncated for analysis]';
    }
    
    return truncatedHtml;
    
  } catch (error) {
    // Fallback: simple truncation if parsing fails
    return html_code.substring(0, 5000) + '...[content truncated for analysis]';
  }
}