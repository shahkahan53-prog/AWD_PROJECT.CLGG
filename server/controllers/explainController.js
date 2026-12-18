const mongoose = require('mongoose');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Explanation = require('../models/Explanation');

const FALLBACK_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-3.1-flash-lite',
  'gemini-3-flash-preview',
  'gemini-3.6-flash',
  'gemini-3.5-flash',
  'gemini-flash-latest'
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Return true when an error is transient or model-specific (e.g., 503 high demand,
 * rate limit, or retired model) so trying a fallback model can recover.
 */
function isModelFallbackError(error) {
  const status = error && error.status;
  if (status === 503 || status === 500 || status === 429 || status === 404) {
    return true;
  }

  const msg = (error && error.message) || '';
  return (
    msg.includes('high demand') ||
    msg.includes('overloaded') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('no longer available') ||
    msg.includes('is not found')
  );
}

/**
 * Discover active generateContent-capable Flash models for the API key
 * as a last-resort fallback if static model names are ever retired.
 */
async function discoverFlashModels(apiKey) {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
    );
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data.models)) return [];

    return data.models
      .filter(
        (m) =>
          m.name &&
          m.name.includes('flash') &&
          !m.name.includes('tts') &&
          !m.name.includes('image') &&
          Array.isArray(m.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes('generateContent')
      )
      .map((m) => m.name.replace(/^models\//, ''));
  } catch {
    return [];
  }
}

/**
 * Call Gemini generateContent with a fast fallback across active Flash models
 * if the primary model fails due to temporary high demand or availability issues.
 */
async function generateWithFallback(genAI, prompt, primaryModel, apiKey) {
  const modelsToTry = Array.from(new Set([primaryModel, ...FALLBACK_MODELS].filter(Boolean)));
  const tried = new Set();
  let lastError;

  const tryModels = async (candidates, retryPrimary) => {
    for (let i = 0; i < candidates.length; i++) {
      const modelName = candidates[i];
      if (tried.has(modelName)) continue;
      tried.add(modelName);

      const maxAttempts = retryPrimary && i === 0 ? 2 : 1;

      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        const startedAt = Date.now();
        try {
          const model = genAI.getGenerativeModel({ model: modelName });
          const result = await model.generateContent(prompt);
          const response = await result.response;
          const text = response.text();
          if (text) {
            return text;
          }
          lastError = new Error('Received empty explanation from AI service.');
          break;
        } catch (error) {
          lastError = error;

          if (!isModelFallbackError(error)) {
            throw error;
          }

          // Only retry the primary model once if the failure returned quickly;
          // otherwise move immediately to a healthy fallback model.
          const isTransient = error.status === 503 || error.status === 500;
          if (attempt < maxAttempts && isTransient && Date.now() - startedAt < 3000) {
            await sleep(400);
            continue;
          }

          console.warn(`Model ${modelName} failed (${error.status || error.message}); trying next fallback...`);
          break;
        }
      }
    }
    return null;
  };

  const text = await tryModels(modelsToTry, true);
  if (text) return text;

  const discovered = await discoverFlashModels(apiKey);
  const discoveredText = await tryModels(discovered, false);
  if (discoveredText) return discoveredText;

  throw lastError || new Error('Failed to generate explanation from Gemini AI.');
}

function ensureDatabaseAvailable(res) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message: 'Database is currently unavailable. Please ensure MongoDB is running and reachable.'
    });
  }

  return null;
}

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
    const { code, language = 'javascript', mode = 'beginner', title } = req.body || {};

    const databaseCheck = ensureDatabaseAvailable(res);
    if (databaseCheck) {
      return databaseCheck;
    }

    // Validate that code is provided as a non-empty string
    if (typeof code !== 'string' || !code.trim()) {
      return res.status(400).json({ message: 'Please provide some code to explain.' });
    }

    const safeLanguage = typeof language === 'string' && language.trim() ? language.trim() : 'javascript';
    const safeMode = ['beginner', 'detailed', 'summary'].includes(mode) ? mode : 'beginner';

    // Check if Gemini API Key is configured
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      return res.status(500).json({
        message: 'Gemini API Key is missing. Please set your GEMINI_API_KEY in the server/.env file.'
      });
    }

    // Initialize the Gemini client and generate explanation with automatic retry/fallback
    const genAI = new GoogleGenerativeAI(apiKey);
    const primaryModel = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
    const prompt = buildPrompt(code, safeLanguage, safeMode);
    const explanationText = await generateWithFallback(genAI, prompt, primaryModel, apiKey);

    if (!explanationText) {
      return res.status(502).json({ message: 'Received empty explanation from AI service.' });
    }

    // Determine title
    const finalTitle =
      typeof title === 'string' && title.trim()
        ? title.trim()
        : generateSnippetTitle(code, safeLanguage);

    // Save to MongoDB
    const newExplanation = new Explanation({
      title: finalTitle,
      language: safeLanguage.toLowerCase(),
      codeSnippet: code,
      explanationMode: safeMode,
      explanationText
    });

    const savedExplanation = await newExplanation.save();

    res.status(201).json({
      message: 'Explanation generated successfully!',
      explanation: savedExplanation
    });
  } catch (error) {
    console.error('Error generating explanation:', error);

    // Handle specific Gemini API errors (such as invalid key, quota, or high demand)
    if (
      error.message &&
      (error.message.includes('API_KEY_INVALID') || error.message.includes('API key not valid'))
    ) {
      return res.status(401).json({
        message: 'Invalid Gemini API key. Please check your key in server/.env.'
      });
    }

    if (error.status === 429 || (error.message && error.message.includes('RESOURCE_EXHAUSTED'))) {
      return res.status(429).json({
        message: 'Gemini API quota exceeded or rate limit reached. Please try again shortly.'
      });
    }

    if (
      error.status === 503 ||
      (error.message && (error.message.includes('high demand') || error.message.includes('UNAVAILABLE')))
    ) {
      return res.status(503).json({
        message: 'Gemini AI models are temporarily experiencing high demand. Please try again in a few seconds.'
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
    const databaseCheck = ensureDatabaseAvailable(res);
    if (databaseCheck) {
      return databaseCheck;
    }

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
    const databaseCheck = ensureDatabaseAvailable(res);
    if (databaseCheck) {
      return databaseCheck;
    }

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid explanation ID.' });
    }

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
    const databaseCheck = ensureDatabaseAvailable(res);
    if (databaseCheck) {
      return databaseCheck;
    }

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid explanation ID.' });
    }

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
