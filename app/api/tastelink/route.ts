import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// A helper type for our enriched brand data
type Brand = {
  name: string;
  imageUrl: string;
  description: string;
  vibeMatch: string;
  tags: string[];
};

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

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
      take: '2', // Ask for 2 results as required by the API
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

    // --- 3. GEMINI ENRICHMENT ---
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash-latest' });

    const enrichedBrands: Brand[] = await Promise.all(
      brandsFromQloo.map(async (brand: any) => {
        const prompt = `A person is a fan of "${query}". A recommended brand for them is "${brand.name}", which is described as "${brand.properties.short_description}". In one creative, compelling sentence, explain why this brand is a perfect match for this person's vibe.`;
        
        await sleep(200); // Small delay between Gemini calls
        const result = await model.generateContent(prompt);
        const vibeMatch = result.response.text();

        return {
          name: brand.name,
          imageUrl: brand.properties.image?.url || '',
          description: brand.properties.short_description || 'No description available.',
          vibeMatch: vibeMatch.trim(),
          tags: brand.tags.map((tag: any) => tag.name),
        };
      })
    );

    return NextResponse.json({ brands: enrichedBrands });

  } catch (error: any) {
    console.error('❌ SERVER-SIDE ERROR in /api/tastelink:', error.message);
    return NextResponse.json({ message: 'An internal server error occurred', error: error.message }, { status: 500 });
  }
}