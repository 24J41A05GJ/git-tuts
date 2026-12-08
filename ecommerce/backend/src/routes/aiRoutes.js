const express = require('express');
const { chatbot, getRecommendations } = require('../controllers/aiController');

const router = express.Router();

router.post('/chatbot', chatbot);
router.get('/recommendations', getRecommendations);

module.exports = router;
