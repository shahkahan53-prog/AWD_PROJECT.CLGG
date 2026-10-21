const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

const explainRoutes = require('./routes/explainRoutes');

const app = express();
const PORT = process.env.PORT || 5002;
const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ai_code_explainer';

// Middlewares
app.use(cors());
app.use(express.json());

// Connect to MongoDB (works with local MongoDB or MongoDB Atlas)
mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('Successfully connected to MongoDB.');
  })
  .catch((error) => {
    console.error('MongoDB connection error:', error.message);
  });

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

// Start the Express server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
