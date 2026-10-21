const express = require('express');
const router = express.Router();
const explainController = require('../controllers/explainController');

// Route to generate an AI explanation for submitted code
// POST /api/explain
router.post('/', explainController.explainCode);

// Route to get all saved explanations
// GET /api/explain
router.get('/', explainController.getAllExplanations);

// Route to get a specific explanation by ID
// GET /api/explain/:id
router.get('/:id', explainController.getExplanationById);

// Route to delete an explanation by ID
// DELETE /api/explain/:id
router.delete('/:id', explainController.deleteExplanation);

module.exports = router;
