const express = require('express');
const {
  getAllReports,
  updateReportStatus,
  getAdminStats
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { isAdmin, hasPermission } = require('../middleware/adminMiddleware');

const router = express.Router();

// All admin routes are protected
router.use(protect);
router.use(isAdmin);

router.get('/reports', hasPermission('manage_reports'), getAllReports);
router.put('/reports/:id/status', hasPermission('manage_reports'), updateReportStatus);
router.get('/stats', hasPermission('view_analytics'), getAdminStats);

module.exports = router;