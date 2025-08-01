import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

type Brand = {
  name: string;
  imageUrl: string;
  description: string;
  vibeMatch: string;
  tags: string[];
  websiteUrl: string;
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { query } = body;

    if (!query || typeof query !== 'string') {
      return NextResponse.json({ message: 'Query is required' }, { status: 400 });
    }

    // --- 1. QLOO SEARCH API ---
    const searchParams = new URLSearchParams({
      query: query,
      take: '2',
    });
    const searchUrl = `https://hackathon.api.qloo.com/search?${searchParams}`;

    const qlooSearchResponse = await fetch(searchUrl, {
      headers: { 'X-Api-Key': process.env.QLOO_API_KEY! },
    });
    if (!qlooSearchResponse.ok) {
        const err = await qlooSearchResponse.json();
        throw new Error(`Qloo Search Error: ${err.error.message}`);
    }
    const searchData = await qlooSearchResponse.json();
    const entityId = searchData.results?.[0]?.entity_id;

    if (!entityId) {
      return NextResponse.json({ message: `Could not find "${query}" in Qloo.` }, { status: 404 });
    }

    // --- 2. QLOO INSIGHTS API ---
    const insightsParams = new URLSearchParams({
      'signal.interests.entities': entityId,
      'filter.type': 'urn:entity:brand',
      'take': '6',
    });
    const insightsUrl = `https://hackathon.api.qloo.com/v2/insights/?${insightsParams}`;

    const qlooInsightsResponse = await fetch(insightsUrl, {
      headers: { 'X-Api-Key': process.env.QLOO_API_KEY! },
    });
    if (!qlooInsightsResponse.ok) throw new Error('Qloo Insights API failed');
    
    const insightsData = await qlooInsightsResponse.json();
    const brandsFromQloo = insightsData.results?.entities || [];

    if (brandsFromQloo.length === 0) {
      return NextResponse.json({ message: `Found "${query}" but no associated brands found.` }, { status: 404 });
    }

    // --- 3. BATCH ENRICHMENT WITH GEMINI ---
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash-latest' });

    // Create a simplified list of brands for the prompt
    const brandsToEnrich = brandsFromQloo.map((brand: any) => ({
      name: brand.name,
      description: brand.properties.short_description || 'A popular brand.',
    }));

    const batchPrompt = `A person is a fan of "${query}". For each brand in the following JSON array, add a new key called "vibeMatch" with a creative, one-sentence explanation of why it's a perfect match for this person's vibe. Respond with ONLY the updated, valid JSON array.

    Input:
    ${JSON.stringify(brandsToEnrich, null, 2)}
    `;

    const result = await model.generateContent(batchPrompt);
    const textResponse = result.response.text();
    
    // Clean the response to ensure it's valid JSON
    const cleanedJsonString = textResponse.replace(/```json\n|```/g, '').trim();
    
    let enrichedData: { name: string, vibeMatch: string }[] = [];
    try {
        enrichedData = JSON.parse(cleanedJsonString);
    } catch (e) {
        throw new Error("Failed to parse Gemini's JSON response.");
    }

    // Merge the original Qloo data with the new Gemini data
    const finalBrands: Brand[] = brandsFromQloo.map((brand: any) => {
        const geminiEnrichment = enrichedData.find(e => e.name === brand.name);
        return {
          name: brand.name,
          imageUrl: brand.properties.image?.url || '',
          description: brand.properties.short_description || 'No description available.',
          vibeMatch: geminiEnrichment?.vibeMatch || 'A great match for your taste!',
          tags: brand.tags.map((tag: any) => tag.name),
          websiteUrl: brand.properties.official_site || '',
        }
    });

    return NextResponse.json({ brands: finalBrands });

  } catch (error: any) {
    console.error('❌ SERVER-SIDE ERROR in /api/tastelink:', error.message);
    return NextResponse.json({ message: 'An internal server error occurred', error: error.message }, { status: 500 });
  }
}