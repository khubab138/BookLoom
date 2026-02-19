const { GoogleGenerativeAI } = require("@google/generative-ai");
const { getRandomChunks } = require("../randomChunks");

const { GEMINI_API_KEY } = process.env;

const genai = new GoogleGenerativeAI(GEMINI_API_KEY);

exports.getBookType = async (chunks) => {
  const randoms = getRandomChunks(chunks, 5);

  const texts = randoms.map((doc) => doc.pageContent);
  const fullText = texts.join("\n\n");
  const cleanedText = fullText.replace(/\s+/g, " ").trim();

  const prompt = `
  Analyze this book excerpt and determine:
  
    1. Is this FICTION (novel, story) or NON-FICTION (business, education, self-help)?
    2. What is the main topic/theme?
    3. What illustration style would work best?
    
    Book excerpt:
    ${JSON.stringify(cleanedText, null, 2)}
    
    Return ONLY valid JSON:
    {
      "type": "fiction" or "nonfiction",
      "genre": "specific genre",
      "topic": "main topic",
      "suggestedStyle": "illustration style"
      }
      `;

  try {
    const model = genai.getGenerativeModel({ model: "gemini-3-flash-preview" });
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        thinkingConfig: {
          thinkingLevel: "low",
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
