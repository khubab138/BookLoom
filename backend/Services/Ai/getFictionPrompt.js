const { GoogleGenerativeAI } = require("@google/generative-ai");
const { GEMINI_API_KEY } = process.env;

const genai = new GoogleGenerativeAI(GEMINI_API_KEY);
exports.getFictionPrompt = async (chunks) => {
  const prompt = `
    Extract from this fiction book Cluster:
    
    1. ALL main characters with DETAILED physical descriptions
    2. Important settings/locations with visual details
    3. Time period and atmosphere
    
    Text: ${chunk}
    
    Return JSON:
    {
      "characters": {
        "name": "detailed physical description"
      },
      "settings": {
        "location": "visual description"
      },
      "timePeriod": "when story takes place",
      "atmosphere": "mood and tone"
    }
  `;

  try {
    const model = genai.getGenerativeModel({ model: "gemini-3-flash-preview" });
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        thinkingConfig: {
          thinkingLevel: "medium",
        },
        maxOutputTokens: 500,
      },
    });
    const textOutput = result.response.text();

    return JSON.parse(textOutput.replace(/```json|```/g, ""));
  } catch (err) {
    if (err.status === 429 && retryCount < 3) {
      console.warn(`Rate limit hit. Retrying attempt #${retryCount + 1}`);
      await new Promise((res) => setTimeout(res, 16000));

      return exports.getBookInfo(chunks, retryCount + 1);
    }
    throw err;
  }
};
