const express = require('express');
const { 
  createReport, 
  getClientReports, 
  upvoteReport,
  getUserReports,
  getUserReportStats
} = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');

const router = express.Router();

// Public routes
router.get('/client/:clientId', getClientReports);

// Protected routes (require authentication)
router.post('/', protect, upload.array('proofs', 5), createReport);
router.put('/:id/upvote', protect, upvoteReport);
router.get('/user/my-reports', protect, getUserReports);
router.get('/user/stats', protect, getUserReportStats);

// Test route
router.get('/test', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Reports route is working!',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;