import React, { useState } from "react";
import {
  Book,
  Lightbulb,
  Users,
  TrendingUp,
  MessageSquare,
  Image,
  Brain,
  Sparkles,
} from "lucide-react";

export default function FictionVsNonFictionGuide() {
  const [activeType, setActiveType] = useState("fiction");

  const fictionStrategy = {
    bookTypes: ["Novels", "Fantasy", "Mystery", "Romance", "Sci-Fi"],
    whatToIllustrate: [
      "Character interactions and emotions",
      "Key plot moments and action scenes",
      "Settings and environments",
      "Dramatic moments and climaxes",
    ],
    contextNeeded: {
      characters:
        "Detailed physical descriptions (Alice = blonde hair, blue dress)",
      settings: "Location descriptions (Wonderland = whimsical forest)",
      style: "Art style (realistic, cartoon, watercolor)",
    },
    examplePrompt: `"Alice (young girl, blonde hair, blue dress, age 10) falling down a dark rabbit hole filled with floating objects, whimsical fantasy style, detailed illustration"`,
  };

  const nonFictionStrategy = {
    bookTypes: ["Business", "Self-help", "Educational", "Biography", "How-to"],
    whatToIllustrate: [
      "Concepts and ideas (abstract → visual)",
      "Scenarios and examples from the text",
      "Metaphors and analogies",
      "Key lessons and frameworks",
    ],
    contextNeeded: {
      theme: "Book's main topic (finance, personal growth, productivity)",
      tone: "Professional, casual, motivational, educational",
      visualStyle: "Infographic, metaphorical, realistic scenarios, minimalist",
    },
    examplePrompt: `"A visual metaphor: two paths diverging, one labeled 'Employee Mindset' showing a person in office cubicle, other labeled 'Investor Mindset' showing person reviewing financial charts, professional business illustration style"`,
  };

  const detectionCode = `// Step 1: Detect if book is Fiction or Non-Fiction

async function detectBookType(chunks) {
  const gemini = new ChatGoogleGenerativeAI({
    modelName: "gemini-pro",
    apiKey: process.env.GOOGLE_API_KEY
  });
  
  // Take first few chunks
  const sample = chunks.slice(0, 3).map(c => c.text).join('\\n\\n');
  
  const prompt = \`
    Analyze this book excerpt and determine:
    
    1. Is this FICTION (novel, story) or NON-FICTION (business, education, self-help)?
    2. What is the main topic/theme?
    3. What illustration style would work best?
    
    Book excerpt:
    \${sample}
    
    Return ONLY valid JSON:
    {
      "type": "fiction" or "nonfiction",
      "genre": "specific genre",
      "topic": "main topic",
      "suggestedStyle": "illustration style"
    }
  \`;
  
  const response = await gemini.invoke(prompt);
  const bookType = JSON.parse(response.content);
  
  return bookType;
}

// Save to MongoDB
await Book.findByIdAndUpdate(bookId, {
  bookType: bookType.type,  // 'fiction' or 'nonfiction'
  genre: bookType.genre,
  topic: bookType.topic,
  illustrationStyle: bookType.suggestedStyle
});`;

  const fictionContextCode = `// For FICTION books (Harry Potter, etc.)

async function extractFictionContext(chunks) {
  const sample = chunks.slice(0, 5).map(c => c.text).join('\\n\\n');
  
  const prompt = \`
    Extract from this fiction book:
    
    1. ALL main characters with DETAILED physical descriptions
    2. Important settings/locations with visual details
    3. Time period and atmosphere
    
    Text: \${sample}
    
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
  \`;
  
  const response = await gemini.invoke(prompt);
  return JSON.parse(response.content);
}

// Generate fiction image prompt
async function generateFictionPrompt(chunkText, context) {
  const prompt = \`
    CONTEXT (maintain consistency):
    Characters: \${JSON.stringify(context.characters)}
    Settings: \${JSON.stringify(context.settings)}
    
    SCENE: \${chunkText}
    
    Create an illustration showing the KEY VISUAL MOMENT.
    Use exact character descriptions above.
  \`;
  
  const response = await gemini.invoke(prompt);
  return response.content;
}`;

  const nonFictionContextCode = `// For NON-FICTION books (Rich Dad Poor Dad, Atomic Habits, etc.)

async function extractNonFictionContext(chunks) {
  const sample = chunks.slice(0, 5).map(c => c.text).join('\\n\\n');
  
  const prompt = \`
    Analyze this non-fiction book:
    
    1. What is the MAIN TOPIC/THEME?
    2. What KEY CONCEPTS are being taught?
    3. What metaphors or analogies are used?
    4. What is the tone? (professional, casual, motivational)
    
    Text: \${sample}
    
    Return JSON:
    {
      "topic": "main subject",
      "keyConcepts": ["concept1", "concept2"],
      "commonMetaphors": ["metaphor1", "metaphor2"],
      "tone": "writing tone",
      "targetAudience": "who this is for"
    }
  \`;
  
  const response = await gemini.invoke(prompt);
  return JSON.parse(response.content);
}

// Generate non-fiction image prompt - TOTALLY DIFFERENT!
async function generateNonFictionPrompt(chunkText, context) {
  const prompt = \`
    BOOK CONTEXT:
    Topic: \${context.topic}
    Tone: \${context.tone}
    Key Concepts: \${context.keyConcepts.join(', ')}
    
    TEXT CHUNK:
    \${chunkText}
    
    Create an illustration that:
    1. Visualizes the MAIN CONCEPT or lesson in this chunk
    2. If there's a scenario/example, illustrate it
    3. If there's a metaphor, make it visual
    4. Style: professional business illustration, clear and educational
    
    Example: If text talks about "rich vs poor mindset", show 
    two contrasting scenes side by side.
    
    Return ONLY the DALL-E prompt.
  \`;
  
  const response = await gemini.invoke(prompt);
  return response.content;
}`;

  const examplesCode = `// REAL EXAMPLES

// Example 1: Rich Dad Poor Dad
const chunk1 = \`
  Rich Dad taught me that the rich don't work for money. 
  Instead, they make money work for them. Poor Dad always 
  said "Go to school, get a good job." Rich Dad said 
  "Learn to build businesses and invest."
\`;

// Generated prompt for this chunk:
const prompt1 = \`
  Split illustration showing two contrasting paths:
  Left side: "Poor Dad Mindset" - person in office cubicle, 
  trading time for money, clock on wall, stressed expression
  Right side: "Rich Dad Mindset" - person reviewing investment 
  portfolio, money flowing in passively, relaxed, 
  professional business illustration style, clear visual metaphor
\`;

// Example 2: Atomic Habits
const chunk2 = \`
  Habits are the compound interest of self-improvement. 
  Getting 1% better every day counts for a lot in the 
  long run. Small changes compound into remarkable results.
\`;

// Generated prompt:
const prompt2 = \`
  Visual graph showing exponential growth curve over time.
  Starting point labeled "Day 1", small daily improvements 
  of 1% stacking up. By Day 365, dramatic upward curve.
  Clean minimalist infographic style, professional colors,
  concept of compound growth made visual
\`;

// Example 3: The Lean Startup
const chunk3 = \`
  The Build-Measure-Learn feedback loop is central to the 
  Lean Startup methodology. Start with a minimum viable product, 
  measure how customers respond, learn from the data, and iterate.
\`;

// Generated prompt:
const prompt3 = \`
  Circular diagram showing feedback loop with three stages:
  "BUILD" (person at computer creating MVP),
  "MEASURE" (charts and analytics),
  "LEARN" (lightbulb moment, insights),
  arrows connecting them in cycle,
  modern tech startup illustration style, isometric view
\`;`;

  const unifiedPipelineCode = `// UNIFIED PIPELINE - handles both fiction and non-fiction

async function illustrateBookPipeline(bookId, pdfPath) {
  
  // Step 1: Extract chunks (same for both)
  const chunks = await extractChunks(pdfPath);
  
  // Step 2: Detect book type
  const bookType = await detectBookType(chunks);
  console.log('📚 Book type:', bookType.type);
  
  // Step 3: Extract context (different based on type)
  let context;
  if (bookType.type === 'fiction') {
    context = await extractFictionContext(chunks);
    console.log('✅ Fiction context:', context.characters);
  } else {
    context = await extractNonFictionContext(chunks);
    console.log('✅ Non-fiction context:', context.topic);
  }
  
  // Save to DB
  await Book.findByIdAndUpdate(bookId, {
    bookType: bookType.type,
    context: context
  });
  
  // Step 4: Generate prompts (different based on type)
  const prompts = [];
  
  for (let i = 0; i < chunks.length; i++) {
    let prompt;
    
    if (bookType.type === 'fiction') {
      prompt = await generateFictionPrompt(chunks[i].text, context);
    } else {
      prompt = await generateNonFictionPrompt(chunks[i].text, context);
    }
    
    prompts.push({
      chunkId: i,
      prompt: prompt,
      text: chunks[i].text
    });
    
    console.log(\`✨ Prompt \${i+1}/\${chunks.length}: \${prompt.slice(0, 80)}...\`);
  }
  
  // Step 5: Generate images (same for both)
  const imageGen = new ImageGenerator();
  const images = await imageGen.generateBatch(prompts);
  
  // Step 6: Merge (same for both)
  const merger = new BookMerger();
  const htmlPath = await merger.createHTMLBook(chunks, images);
  
  return { htmlPath, bookType: bookType.type };
}`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <h1 className="text-4xl font-bold text-gray-800 mb-3">
            Fiction vs Non-Fiction Books
          </h1>
          <p className="text-gray-600 text-lg">
            Different book types need different illustration strategies
          </p>
        </div>

        {/* The Key Insight */}
        <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-start gap-4">
            <Lightbulb className="w-10 h-10 flex-shrink-0 mt-1" />
            <div>
              <h2 className="text-2xl font-bold mb-3">
                You Caught The Key Problem! 🎯
              </h2>
              <p className="text-lg mb-3">
                "Rich Dad Poor Dad" doesn't have characters like Harry Potter!
              </p>
              <div className="bg-white bg-opacity-20 rounded-lg p-4 space-y-2 text-sm">
                <p>
                  <strong>Fiction:</strong> Illustrate characters, scenes,
                  settings
                </p>
                <p>
                  <strong>Non-Fiction:</strong> Illustrate concepts, scenarios,
                  metaphors, ideas
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Book Type Selector */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setActiveType("fiction")}
              className={`p-6 rounded-lg border-2 transition-all ${
                activeType === "fiction"
                  ? "border-blue-500 bg-blue-50 shadow-lg"
                  : "border-gray-200 hover:border-blue-300"
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <Users
                  className={`w-8 h-8 ${activeType === "fiction" ? "text-blue-600" : "text-gray-400"}`}
                />
                <h3 className="text-xl font-bold">Fiction Books</h3>
              </div>
              <p className="text-sm text-gray-600 mb-3">
                Stories with characters
              </p>
              <div className="text-left space-y-1 text-xs text-gray-700">
                <div>• Harry Potter</div>
                <div>• Alice in Wonderland</div>
                <div>• The Great Gatsby</div>
              </div>
            </button>

            <button
              onClick={() => setActiveType("nonfiction")}
              className={`p-6 rounded-lg border-2 transition-all ${
                activeType === "nonfiction"
                  ? "border-purple-500 bg-purple-50 shadow-lg"
                  : "border-gray-200 hover:border-purple-300"
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <Lightbulb
                  className={`w-8 h-8 ${activeType === "nonfiction" ? "text-purple-600" : "text-gray-400"}`}
                />
                <h3 className="text-xl font-bold">Non-Fiction Books</h3>
              </div>
              <p className="text-sm text-gray-600 mb-3">Ideas and concepts</p>
              <div className="text-left space-y-1 text-xs text-gray-700">
                <div>• Rich Dad Poor Dad</div>
                <div>• Atomic Habits</div>
                <div>• Think and Grow Rich</div>
              </div>
            </button>
          </div>
        </div>

        {/* Strategy Comparison */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div
            className={`bg-white rounded-lg shadow-lg p-6 border-2 ${
              activeType === "fiction" ? "border-blue-500" : "border-gray-200"
            }`}
          >
            <h3 className="text-xl font-bold mb-4 text-blue-600 flex items-center gap-2">
              <Users className="w-6 h-6" />
              Fiction Strategy
            </h3>

            <div className="mb-4">
              <h4 className="font-semibold mb-2 text-sm text-gray-700">
                What to Illustrate:
              </h4>
              <ul className="space-y-1 text-sm">
                {fictionStrategy.whatToIllustrate.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-blue-500 mt-1">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mb-4">
              <h4 className="font-semibold mb-2 text-sm text-gray-700">
                Context Needed:
              </h4>
              <div className="bg-blue-50 p-3 rounded text-xs space-y-1">
                <p>
                  <strong>Characters:</strong>{" "}
                  {fictionStrategy.contextNeeded.characters}
                </p>
                <p>
                  <strong>Settings:</strong>{" "}
                  {fictionStrategy.contextNeeded.settings}
                </p>
                <p>
                  <strong>Style:</strong> {fictionStrategy.contextNeeded.style}
                </p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-2 text-sm text-gray-700">
                Example Prompt:
              </h4>
              <div className="bg-gray-900 p-3 rounded">
                <p className="text-green-400 text-xs">
                  {fictionStrategy.examplePrompt}
                </p>
              </div>
            </div>
          </div>

          <div
            className={`bg-white rounded-lg shadow-lg p-6 border-2 ${
              activeType === "nonfiction"
                ? "border-purple-500"
                : "border-gray-200"
            }`}
          >
            <h3 className="text-xl font-bold mb-4 text-purple-600 flex items-center gap-2">
              <Lightbulb className="w-6 h-6" />
              Non-Fiction Strategy
            </h3>

            <div className="mb-4">
              <h4 className="font-semibold mb-2 text-sm text-gray-700">
                What to Illustrate:
              </h4>
              <ul className="space-y-1 text-sm">
                {nonFictionStrategy.whatToIllustrate.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-purple-500 mt-1">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mb-4">
              <h4 className="font-semibold mb-2 text-sm text-gray-700">
                Context Needed:
              </h4>
              <div className="bg-purple-50 p-3 rounded text-xs space-y-1">
                <p>
                  <strong>Theme:</strong>{" "}
                  {nonFictionStrategy.contextNeeded.theme}
                </p>
                <p>
                  <strong>Tone:</strong> {nonFictionStrategy.contextNeeded.tone}
                </p>
                <p>
                  <strong>Style:</strong>{" "}
                  {nonFictionStrategy.contextNeeded.visualStyle}
                </p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-2 text-sm text-gray-700">
                Example Prompt:
              </h4>
              <div className="bg-gray-900 p-3 rounded">
                <p className="text-green-400 text-xs">
                  {nonFictionStrategy.examplePrompt}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Code Implementation */}
        <div className="space-y-6">
          {/* Detection */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4 text-gray-800 flex items-center gap-2">
              <Brain className="w-7 h-7 text-blue-600" />
              Step 1: Auto-Detect Book Type
            </h2>
            <p className="text-gray-600 mb-4">
              Let Gemini figure out if it's fiction or non-fiction automatically
            </p>
            <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
              <pre className="text-green-400 text-sm font-mono whitespace-pre-wrap">
                <code>{detectionCode}</code>
              </pre>
            </div>
          </div>

          {/* Fiction Context */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4 text-blue-800 flex items-center gap-2">
              <Users className="w-7 h-7" />
              Fiction: Extract Characters & Settings
            </h2>
            <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
              <pre className="text-green-400 text-sm font-mono whitespace-pre-wrap">
                <code>{fictionContextCode}</code>
              </pre>
            </div>
          </div>

          {/* Non-Fiction Context */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4 text-purple-800 flex items-center gap-2">
              <Lightbulb className="w-7 h-7" />
              Non-Fiction: Extract Concepts & Theme
            </h2>
            <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
              <pre className="text-green-400 text-sm font-mono whitespace-pre-wrap">
                <code>{nonFictionContextCode}</code>
              </pre>
            </div>
          </div>

          {/* Real Examples */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4 text-gray-800 flex items-center gap-2">
              <Sparkles className="w-7 h-7 text-yellow-600" />
              Real Examples (Non-Fiction)
            </h2>
            <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
              <pre className="text-green-400 text-sm font-mono whitespace-pre-wrap">
                <code>{examplesCode}</code>
              </pre>
            </div>
          </div>

          {/* Unified Pipeline */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">
              Complete Pipeline (Handles Both!)
            </h2>
            <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
              <pre className="text-green-400 text-sm font-mono whitespace-pre-wrap">
                <code>{unifiedPipelineCode}</code>
              </pre>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold mb-4">
            Summary: How to Handle Both
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white bg-opacity-20 rounded-lg p-6">
              <h3 className="font-bold text-xl mb-3 flex items-center gap-2">
                <Users className="w-6 h-6" />
                Fiction (Harry Potter)
              </h3>
              <div className="space-y-2 text-sm">
                <p>1️⃣ Extract: Character descriptions</p>
                <p>2️⃣ Context: "Harry = scar, glasses, black hair"</p>
                <p>
                  3️⃣ Prompts: "Harry (with scar and glasses) fighting Voldemort"
                </p>
                <p>4️⃣ Result: Characters look consistent!</p>
              </div>
            </div>

            <div className="bg-white bg-opacity-20 rounded-lg p-6">
              <h3 className="font-bold text-xl mb-3 flex items-center gap-2">
                <TrendingUp className="w-6 h-6" />
                Non-Fiction (Rich Dad Poor Dad)
              </h3>
              <div className="space-y-2 text-sm">
                <p>1️⃣ Extract: Main topic & key concepts</p>
                <p>
                  2️⃣ Context: "Topic = financial education, tone = motivational"
                </p>
                <p>3️⃣ Prompts: "Visual metaphor showing asset vs liability"</p>
                <p>4️⃣ Result: Concepts become visual!</p>
              </div>
            </div>
          </div>

          <div className="mt-6 bg-yellow-400 text-gray-900 rounded-lg p-4">
            <p className="font-bold mb-2">🎯 The Magic:</p>
            <p className="text-sm">
              Same pipeline, different context extraction! Gemini auto-detects
              the book type and extracts the right kind of context. Fiction gets
              characters, non-fiction gets concepts. Then you generate
              appropriate prompts for each type.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
