const express = require('express');
const { getGamificationStatus, spinTheWheel } = require('../controllers/gamificationController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All endpoints are private/authenticated
router.use(protect);

router.get('/status', getGamificationStatus);
router.post('/spin', spinTheWheel);

module.exports = router;
