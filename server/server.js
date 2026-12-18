const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables from server/.env regardless of working directory
dotenv.config({ path: path.join(__dirname, '.env') });

const explainRoutes = require('./routes/explainRoutes');

const app = express();
const PORT = process.env.PORT || 5002;
const DEFAULT_LOCAL_MONGODB_URI = 'mongodb://127.0.0.1:27017/ai_code_explainer';
const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI || DEFAULT_LOCAL_MONGODB_URI;

const logMongoUri = (uri) => {
  if (!uri || !uri.includes('@')) return uri;
  return uri.replace(/:(.*)@/, ':***@');
};

const connectToMongo = async (uri, attempt = 1) => {
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      retryWrites: true,
      appName: 'ai-code-explainer'
    });

    console.log(`Successfully connected to MongoDB: ${logMongoUri(uri)}`);
  } catch (error) {
    console.error(`MongoDB connection attempt ${attempt} failed: ${error.message}`);

    if (uri !== DEFAULT_LOCAL_MONGODB_URI && attempt === 1) {
      console.warn('Atlas connection failed. Retrying with the local MongoDB fallback...');
      return connectToMongo(DEFAULT_LOCAL_MONGODB_URI, 2);
    }

    console.error('MongoDB is not available. The server will continue running, and database-backed API routes will return 503 until MongoDB is reachable. Retrying in 15s...');
    setTimeout(() => connectToMongo(DEFAULT_LOCAL_MONGODB_URI, 2), 15000).unref();
  }
};

// Middlewares
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Connect to MongoDB (works with local MongoDB or MongoDB Atlas)
connectToMongo(MONGODB_URI);

// API Routes
app.use('/api/explain', explainRoutes);

// Health check endpoint
app.get('/', (req, res) => {
  res.send('AI Code Explainer API is running.');
});

// 404 handler for undefined routes
app.use((req, res) => {
  res.status(404).json({ message: 'API route not found.' });
});

// Global JSON error handler (e.g., malformed JSON request body)
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON request body.' });
  }
  console.error('Unhandled server error:', err);
  return res.status(err.status || 500).json({
    message: err.message || 'Internal server error.'
  });
});

// Start the Express server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
