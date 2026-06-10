const express = require('express');
const { createReview, getClientReviews } = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, createReview);
router.get('/client/:clientId', getClientReviews);

module.exports = router;