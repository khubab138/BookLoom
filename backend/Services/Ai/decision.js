const { GoogleGenerativeAI } = require("@google/generative-ai");
const { GEMINI_API_KEY } = process.env;
const genai = new GoogleGenerativeAI(GEMINI_API_KEY);
exports.decision = async (chunk, BookType) => {
  const prompt = `
      Analyze this text and determine if it needs an illustration.
      
      Book type: ${BookType}
      
      Text:
      ${chunk}
      
      SHOULD ILLUSTRATE IF:
      - Key action scenes or events
      - Character introductions or interactions
      - Visual descriptions of settings
      - Important visual concepts (for non-fiction)
      - Dramatic or emotional moments
      
      SHOULD NOT ILLUSTRATE IF:
      - Pure dialogue without action
      - Internal thoughts or reflections
      - Transitions ("The next day...")
      - Abstract concepts without visual elements
      - Lists or summaries
      
      Return ONLY valid JSON:
      {
        "needsIllustration": true/false,
        "illustrationType": if needsIllustration true give a prompt to generate a illustration "PROMPT_HERE" 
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

    return textOutput;
  } catch (err) {
    const status = err?.status;
    const retryCount = 0;
    if ((status === 429 || status === 503) && retryCount < 5) {
      const delay = Math.pow(2, retryCount) * 2000; // 2s, 4s, 8s, 16s, 32s
      console.warn(
        `Retrying in ${delay / 1000}s... Attempt #${retryCount + 1}`,
      );
      await new Promise((res) => setTimeout(res, delay));

      return exports.decision(chunk, BookType, retryCount + 1);
    }
    throw err;
  }
};
