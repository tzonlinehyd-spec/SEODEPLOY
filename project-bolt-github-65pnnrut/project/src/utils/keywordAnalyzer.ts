@@ .. @@
 export function extractKeywords(html: string, url: string): KeywordAnalysis {
   const keywords: KeywordData[] = [];
   let totalWords = 0;
   
-  console.log('Starting keyword extraction for:', url);
-
   // Extract text from different HTML sections
   const extractTextFromElement = (regex: RegExp, position: KeywordData['position']) => {
     const matches = html.match(regex);
@@ -102,7 +100,7 @@
   // Extract content from body (simplified)
   const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
   if (bodyMatch) {
-    const bodyText = bodyMatch[1].replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
+    const bodyText = bodyMatch[1].substring(0, 5000).replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
                                   .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
                                   .replace(/<[^>]*>/g, ' ')
                                   .replace(/\s+/g, ' ')
@@ -127,9 +125,6 @@
     totalWords += contentWords.length;
   }
   
-  console.log('Extracted keywords:', keywords.length);
-  console.log('Total words:', totalWords);
-
   // Calculate keyword density
   keywords.forEach(keyword => {
     keyword.density = (keyword.frequency / totalWords) * 100;
@@ -155,13 +150,6 @@
   // Generate recommendations
   const recommendations = generateKeywordRecommendations(keywords, totalWords, url);
   
-  console.log('Keyword analysis complete:', {
-    currentKeywords: keywords.length,
-    primaryKeywords: primaryKeywords.length,
-    competitiveKeywords: competitiveKeywords.length,
-    keywordGaps: keywordGaps.length
-  });
-
   return {
     currentKeywords: keywords.slice(0, 50), // Top 50 keywords
     primaryKeywords,    }
