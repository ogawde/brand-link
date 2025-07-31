require('dotenv').config({ path: '.env.local' });
const { GoogleGenerativeAI } = require('@google/generative-ai');

// --- CONFIGURATION ---
const searchQuery = 'Blade Runner 2049';
const searchType = 'urn:entity:movie';
const QLOO_API_KEY = process.env.QLOO_API_KEY;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
// ---------------------

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function runFullTest() {
  console.log('--- STARTING FULL API FLOW TEST ---');

  if (!QLOO_API_KEY || !GEMINI_API_KEY) {
    console.error('❌ ERROR: Missing API keys in .env.local file.');
    return;
  }
  console.log('✅ API Keys loaded.');

  try {
    // === 1. QLOO /search API ===
    console.log(`\n[1/3] Calling Qloo /search for "${searchQuery}"...`);
    const searchParams = new URLSearchParams({ 
        query: searchQuery, 
        types: searchType,
        take: '2'
    });
    const searchUrl = `https://hackathon.api.qloo.com/search?${searchParams}`;
    
    const qlooSearchResponse = await fetch(searchUrl, { headers: { 'X-Api-Key': QLOO_API_KEY } });
    if (!qlooSearchResponse.ok) throw new Error(`Qloo Search failed: ${qlooSearchResponse.status}`);
    
    const searchData = await qlooSearchResponse.json();
    
    // --- THE FINAL FIX ---
    const entityId = searchData.results?.[0]?.entity_id; 
    
    if (!entityId) throw new Error('Could not find a valid entity ID from /search response.');
    console.log(`  ➡️  Success! Found Entity ID: ${entityId}`);

    // === 2. QLOO /v2/insights API ===
    console.log('\n[2/3] Calling Qloo /insights with the found ID...');
    const insightsParams = new URLSearchParams({
      'signal.interests.entities': entityId,
      'filter.type': 'urn:entity:brand',
      'take': '3',
    });
    const insightsUrl = `https://hackathon.api.qloo.com/v2/insights/?${insightsParams}`;

    const qlooInsightsResponse = await fetch(insightsUrl, { headers: { 'X-Api-Key': QLOO_API_KEY } });
    if (!qlooInsightsResponse.ok) throw new Error(`Qloo Insights failed: ${qlooInsightsResponse.status}`);
    
    const insightsData = await qlooInsightsResponse.json();
    const brandsFromQloo = insightsData.results?.entities || [];
    if (brandsFromQloo.length === 0) throw new Error('Found the entity but no associated brands.');
    console.log(`  ➡️  Success! Found ${brandsFromQloo.length} brand recommendations.`);

    // === 3. GEMINI Enrichment ===
    console.log('\n[3/3] Calling Gemini to enrich each brand...');
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash-latest' });

    const enrichedBrands = [];
    for (const brand of brandsFromQloo) {
      console.log(`  - Enriching "${brand.name}"...`);
      const prompt = `A person is a fan of "${searchQuery}". A recommended brand is "${brand.name}". In one creative sentence, explain why this brand is a perfect match for this person's vibe.`;
      
      await sleep(200);
      const result = await model.generateContent(prompt);
      const vibeMatch = result.response.text();
      
      enrichedBrands.push({
        name: brand.name,
        vibeMatch: vibeMatch.trim(),
      });
    }
    console.log('  ➡️  Success! All brands enriched.');

    // === FINAL RESULT ===
    console.log('\n--- ✅ FINAL ENRICHED DATA ---');
    console.log(enrichedBrands);
    console.log('\n--- TEST COMPLETE ---');

  } catch (error) {
    console.error('\n❌ TEST FAILED:', error.message);
  }
}

runFullTest();