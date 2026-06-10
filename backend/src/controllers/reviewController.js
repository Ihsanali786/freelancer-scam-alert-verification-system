const Review = require('../models/Review');
const Client = require('../models/Client');
const ScamDetectionService = require('../services/scamDetectionService');

// @desc    Create a review
// @route   POST /api/reviews
// @access  Private
const createReview = async (req, res) => {
  try {
    const { clientId, rating, comment, verifiedWork } = req.body;
    
    // Check if user already reviewed this client
    const existingReview = await Review.findOne({
      client: clientId,
      user: req.user.id,
    });
    
    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this client',
      });
    }
    
    const review = await Review.create({
      client: clientId,
      user: req.user.id,
      rating,
      comment,
      verifiedWork: verifiedWork || false,
    });
    
    // Update client average rating
    const allReviews = await Review.find({ client: clientId });
    const avgRating = ScamDetectionService.calculateAverageRating(allReviews);
    
    await Client.findByIdAndUpdate(clientId, {
      averageRating: avgRating,
    });
    
    // Update client scam score
    const reports = await Report.find({ client: clientId });
    const client = await Client.findById(clientId);
    client.scamScore = ScamDetectionService.calculateRiskScore(reports, allReviews);
    client.riskLevel = ScamDetectionService.getRiskLevel(client.scamScore);
    await client.save();
    
    res.status(201).json({
      success: true,
      data: review,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get reviews for a client
// @route   GET /api/reviews/client/:clientId
// @access  Public
const getClientReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ client: req.params.clientId })
      .populate('user', 'name email')
      .sort('-createdAt');
    
    const averageRating = ScamDetectionService.calculateAverageRating(reviews);
    
    res.status(200).json({
      success: true,
      count: reviews.length,
      averageRating,
      data: reviews,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createReview,
  getClientReviews,
};