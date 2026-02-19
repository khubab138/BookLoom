const { GoogleGenerativeAI } = require("@google/generative-ai");
const { decision } = require("./decision");
const { GEMINI_API_KEY } = process.env;

const genai = new GoogleGenerativeAI(GEMINI_API_KEY);
exports.getNonFictional = async (chunks, BookType) => {
  const results = [];

  for (let i = 0; i <= 1; i++) {
    const result = await decision(chunks[i]?.pageContent, BookType);
    results.push(result);
  }

  return console.log("result", results);
};
