const Client = require('../models/Client');
const Report = require('../models/Report');
const Review = require('../models/Review');
const ScamDetectionService = require('../services/scamDetectionService');

// @desc    Search clients
// @route   GET /api/search?query=:query
// @access  Public
const searchClients = async (req, res) => {
  try {
    const { query } = req.query;
    
    if (!query || query.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Please provide a search query',
      });
    }
    
    // Search for clients
    const clients = await Client.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { phone: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
      ],
    });
    
    if (clients.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No clients found',
      });
    }
    
    // Get detailed info for each client
    const results = await Promise.all(
      clients.map(async (client) => {
        const reports = await Report.find({ client: client._id });
        const reviews = await Review.find({ client: client._id });
        
        return {
          client: {
            _id: client._id,
            name: client.name,
            phone: client.phone,
            email: client.email,
            platform: client.platform,
            scamScore: client.scamScore,
            riskLevel: client.riskLevel,
            totalReports: client.totalReports,
            averageRating: client.averageRating,
          },
          stats: {
            reportCount: reports.length,
            reviewCount: reviews.length,
            recentReports: reports.slice(0, 3),
          },
        };
      })
    );
    
    res.status(200).json({
      success: true,
      count: results.length,
      data: results,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get client details by ID
// @route   GET /api/search/:id
// @access  Public
const getClientDetails = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);
    
    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found',
      });
    }
    
    const reports = await Report.find({ client: client._id })
      .populate('reportedBy', 'name email')
      .sort('-createdAt');
    
    const reviews = await Review.find({ client: client._id })
      .populate('user', 'name email')
      .sort('-createdAt');
    
    res.status(200).json({
      success: true,
      data: {
        client,
        reports,
        reviews,
        scamAnalysis: ScamDetectionService.analyzeTrendingScams(reports),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get trending scams
// @route   GET /api/search/trending
// @access  Public
const getTrendingScams = async (req, res) => {
  try {
    const recentReports = await Report.find()
      .sort('-createdAt')
      .limit(100)
      .populate('client', 'name');
    
    const analysis = ScamDetectionService.analyzeTrendingScams(recentReports);
    
    res.status(200).json({
      success: true,
      data: analysis,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  searchClients,
  getClientDetails,
  getTrendingScams,
};