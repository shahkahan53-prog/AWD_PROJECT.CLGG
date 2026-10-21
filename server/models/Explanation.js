const mongoose = require('mongoose');

// Mongoose schema for saving code explanations in MongoDB
const explanationSchema = new mongoose.Schema({
  // A friendly title or summary of the snippet
  title: {
    type: String,
    trim: true,
    default: 'Untitled Snippet'
  },
  // The programming language (e.g., JavaScript, Python, C++, Java)
  language: {
    type: String,
    required: true,
    trim: true,
    default: 'javascript'
  },
  // The exact code that was submitted
  codeSnippet: {
    type: String,
    required: true
  },
  // The selected explanation style (beginner, detailed, summary)
  explanationMode: {
    type: String,
    enum: ['beginner', 'detailed', 'summary'],
    default: 'beginner'
  },
  // The AI-generated explanation content
  explanationText: {
    type: String,
    required: true
  },
  // Timestamp when this explanation was created
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Explanation', explanationSchema);
