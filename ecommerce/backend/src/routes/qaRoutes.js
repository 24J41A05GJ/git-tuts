const express = require('express');
const { getProductQA, askQuestion, answerQuestion } = require('../controllers/qaController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.route('/:productId/qa')
  .get(getProductQA)
  .post(protect, askQuestion);

router.route('/:productId/qa/:id/answer')
  .post(protect, answerQuestion);

module.exports = router;
