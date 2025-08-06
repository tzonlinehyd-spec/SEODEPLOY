/**
 * HTML Content Fetcher Code Block
 * 
 * Input variable: website_url (string)
 * Output variable: html_code (string)
 */

export async function fetchHtmlContent(website_url: string): Promise<string> {
  try {
    // Use a CORS proxy to fetch the HTML content
    const proxyUrl = 'https://api.allorigins.win/get?url=';
    const targetUrl = encodeURIComponent(website_url.trim().startsWith('http') ? website_url.trim() : `https://${website_url.trim()}`);
    
    const response = await fetch(proxyUrl + targetUrl, {
      signal: AbortSignal.timeout(15000), // 15 second timeout
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch website: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.contents) {
      throw new Error('No content received from the website');
    }

    const html_code = data.contents;

    // Basic validation that we received HTML content
    if (!html_code.toLowerCase().includes('<html') && 
        !html_code.toLowerCase().includes('<!doctype') &&
        !html_code.toLowerCase().includes('<head')) {
      throw new Error('Response does not appear to be HTML content');
    }

    return html_code;

  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error('Request timeout - website took too long to respond');
    }
    
    if (error instanceof Error) {
      throw error;
    }

    throw new Error('Failed to fetch website content');
  }
}

/**
 * Simple HTML fetcher (exact implementation as requested)
 * 
 * @param website_url - The URL to fetch HTML from
 * @returns html_code - The HTML content as string
 */
export async function simpleHtmlFetcher(website_url: string): Promise<string> {
  const response = await fetch(website_url);
  const html = await response.text();
  return html;
}