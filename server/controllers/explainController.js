const { GoogleGenerativeAI } = require('@google/generative-ai');
const Explanation = require('../models/Explanation');

// Helper to construct clear system instructions based on mode
function buildPrompt(code, language, mode) {
  let modeInstruction = '';

  if (mode === 'detailed') {
    modeInstruction = `
Provide a thorough and deep technical breakdown:
1. Overview: What does this code do and why?
2. Line-by-Line Breakdown: Walk through key lines and explain the syntax and logic.
3. Time & Space Complexity: Big-O analysis of time and memory.
4. Edge Cases & Potential Bugs: What could fail with unexpected inputs?
5. Improvement Suggestions: Modern idioms, optimizations, or cleaner alternatives.
`;
  } else if (mode === 'summary') {
    modeInstruction = `
Provide a quick, high-level summary:
1. Purpose: One clear sentence explaining the objective of this code.
2. How It Works: 3 to 5 concise bullet points covering the core logic.
3. Inputs & Outputs: What goes in, what comes out.
`;
  } else {
    // Default: beginner
    modeInstruction = `
Explain this code for a beginner learning to code:
1. Plain-English Summary: What is this code trying to achieve? (Use a simple real-world analogy if helpful).
2. Step-by-Step Walkthrough: Explain what each part is doing in simple words without unnecessary jargon.
3. Important Concepts: Highlight 2-3 programming concepts used (e.g. loops, recursion, array methods) and explain what they mean.
4. Key Takeaway: One sentence memory rule for a beginner.
`;
  }

  return `
You are an expert programming mentor and teacher.
Language: ${language}
Target Mode: ${mode}

Please explain the following code snippet:
\`\`\`${language}
${code}
\`\`\`

Instructions:
${modeInstruction}

Format your response clearly with Markdown headers (###), bullet points, and code highlights where appropriate. Keep it encouraging, readable, and neat.
`;
}

// Helper to generate a short title if not provided
function generateSnippetTitle(code, language) {
  const firstLine = code.trim().split('\n')[0].slice(0, 40);
  return `${language.toUpperCase()} Snippet: ${firstLine}...`;
}

// POST /api/explain - Generate AI explanation using Gemini
exports.explainCode = async (req, res) => {
  try {
    const { code, language = 'javascript', mode = 'beginner', title } = req.body;

    // Validate that code is provided
    if (!code || !code.trim()) {
      return res.status(400).json({ message: 'Please provide some code to explain.' });
    }

    // Check if Gemini API Key is configured
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      return res.status(500).json({
        message: 'Gemini API Key is missing. Please set your GEMINI_API_KEY in the server/.env file.'
      });
    }

    // Initialize the Gemini client
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });

    // Generate prompt and send to Gemini
    const prompt = buildPrompt(code, language, mode);
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const explanationText = response.text();

    if (!explanationText) {
      return res.status(502).json({ message: 'Received empty explanation from AI service.' });
    }

    // Determine title
    const finalTitle = title && title.trim() ? title.trim() : generateSnippetTitle(code, language);

    // Save to MongoDB
    const newExplanation = new Explanation({
      title: finalTitle,
      language: language.toLowerCase(),
      codeSnippet: code,
      explanationMode: mode,
      explanationText
    });

    const savedExplanation = await newExplanation.save();

    res.status(201).json({
      message: 'Explanation generated successfully!',
      explanation: savedExplanation
    });
  } catch (error) {
    console.error('Error generating explanation:', error);

    // Handle specific Gemini API errors (such as invalid key or quota)
    if (error.status === 400 || (error.message && error.message.includes('API_KEY_INVALID'))) {
      return res.status(401).json({
        message: 'Invalid Gemini API key. Please check your key in server/.env.'
      });
    }

    if (error.status === 429 || (error.message && error.message.includes('RESOURCE_EXHAUSTED'))) {
      return res.status(429).json({
        message: 'Gemini API quota exceeded or rate limit reached. Please try again shortly.'
      });
    }

    res.status(500).json({
      message: error.message || 'Server error while generating code explanation.'
    });
  }
};

// GET /api/explain - Fetch all saved explanations
exports.getAllExplanations = async (req, res) => {
  try {
    const explanations = await Explanation.find().sort({ createdAt: -1 });
    res.status(200).json(explanations);
  } catch (error) {
    console.error('Error fetching explanations:', error);
    res.status(500).json({ message: 'Server error while fetching explanations.' });
  }
};

// GET /api/explain/:id - Get a single explanation by ID
exports.getExplanationById = async (req, res) => {
  try {
    const { id } = req.params;
    const explanation = await Explanation.findById(id);

    if (!explanation) {
      return res.status(404).json({ message: 'Explanation not found.' });
    }

    res.status(200).json(explanation);
  } catch (error) {
    console.error('Error fetching explanation details:', error);
    res.status(500).json({ message: 'Server error while fetching explanation.' });
  }
};

// DELETE /api/explain/:id - Delete an explanation by ID
exports.deleteExplanation = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Explanation.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: 'Explanation not found or already deleted.' });
    }

    res.status(200).json({ message: 'Explanation deleted successfully.', id });
  } catch (error) {
    console.error('Error deleting explanation:', error);
    res.status(500).json({ message: 'Server error while deleting explanation.' });
  }
};
