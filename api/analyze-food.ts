// @ts-nocheck

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!GEMINI_API_KEY) {
    return res.status(500).json({ error: 'Gemini API key is not configured.' });
  }

  const { image, mimeType } = req.body || {};
  if (!image || typeof image !== 'string') {
    return res.status(400).json({ error: 'Please upload a valid food image.' });
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  const safeMimeType = allowedTypes.includes(mimeType) ? mimeType : 'image/jpeg';

  const prompt = `Analyze this meal photo as a nutrition assistant. Identify the visible foods and estimate the total nutrition for one full serving shown.

Return only valid JSON in this exact format:
{
  "name": "Short meal or dish name",
  "items": ["identified item 1", "identified item 2"],
  "servingSize": "estimated serving description",
  "calories": 0,
  "protein": 0,
  "carbs": 0,
  "fat": 0,
  "fiber": 0,
  "sugar": 0,
  "sodium": 0,
  "confidence": "high|medium|low",
  "notes": "One short nutrition or portion-size disclaimer"
}
Use numeric values only. Sodium in milligrams. State an estimate if ingredients cannot be clearly identified.`;

  try {
    let modelCandidates = ['gemini-3.5-flash-lite', 'gemini-2.5-flash-lite', 'gemini-2.5-flash'];

    try {
      const listRes = await fetch(`https://generativelanguage.googleapis.com/v1/models?key=${GEMINI_API_KEY}`);
      if (listRes.ok) {
        const listData = await listRes.json();
        const available = (listData.models || [])
          .filter((model: any) => model.supportedGenerationMethods?.includes('generateContent'))
          .map((model: any) => model.name?.replace(/^models\//, ''))
          .filter((name: string | undefined): name is string => !!name && name.includes('flash'));

        if (available.length) {
          const priority = (name: string) => {
            if (name.includes('3.5') && name.includes('lite')) return 0;
            if (name.includes('2.5') && name.includes('lite')) return 1;
            if (name.includes('3.5')) return 2;
            if (name.includes('2.5')) return 3;
            return 4;
          };
          modelCandidates = available.sort((a: string, b: string) => priority(a) - priority(b));
        }
      }
    } catch {}

    let geminiRes: Response | null = null;
    let rawText = '';
    let lastError = 'Unable to analyze the food image.';

    for (const model of modelCandidates) {
      const candidateRes = await fetch(
        `https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              role: 'user',
              parts: [
                { text: prompt },
                { inlineData: { mimeType: safeMimeType, data: image } }
              ]
            }],
            generationConfig: {
              temperature: 0.2,
              responseMimeType: 'application/json'
            }
          })
        }
      );

      const candidateText = await candidateRes.text();
      if (candidateRes.ok) {
        geminiRes = candidateRes;
        rawText = candidateText;
        break;
      }

      try {
        const errorJson = JSON.parse(candidateText);
        lastError = errorJson.error?.message || lastError;
      } catch {
        lastError = candidateText || lastError;
      }
    }

    if (!geminiRes) {
      return res.status(502).json({ error: lastError });
    }

    let data: any;
    try {
      data = JSON.parse(rawText);
    } catch {
      return res.status(502).json({ error: 'Gemini returned a non-JSON response.' });
    }

    const answer = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!answer) {
      return res.status(502).json({ error: 'The nutrition analysis did not return any results.' });
    }

    let cleanJson = answer.trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();

    try {
      if (!(cleanJson.startsWith('{') && cleanJson.endsWith('}'))) {
        const start = cleanJson.indexOf('{');
        const end = cleanJson.lastIndexOf('}');
        if (start !== -1 && end > start) cleanJson = cleanJson.slice(start, end + 1);
      }
      return res.status(200).json(JSON.parse(cleanJson));
    } catch {
      return res.status(502).json({ error: 'The nutrition analysis returned an invalid response. Please try again.' });
    }
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Internal server error.' });
  }
}
