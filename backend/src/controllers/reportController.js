const Report = require('../models/Report');
const Client = require('../models/Client');
const User = require('../models/User');
const { cloudinary } = require('../config/cloudinary');

// @desc    Create a new report with file upload
// @route   POST /api/reports
// @access  Private
const createReport = async (req, res) => {
  try {
    console.log('========== REPORT SUBMISSION ==========');
    console.log('User:', req.user?.email);
    console.log('Request Body:', req.body);
    console.log('Files:', req.files?.length || 0);
    
    const { clientName, phone, email, platform, description, scamType } = req.body;
    
    // Validation
    if (!clientName) {
      // Clean up uploaded files if validation fails
      if (req.files) {
        for (const file of req.files) {
          try {
            await cloudinary.uploader.destroy(file.filename);
          } catch(e) { console.log('Cleanup error:', e); }
        }
      }
      return res.status(400).json({ 
        success: false, 
        message: 'Client name is required' 
      });
    }
    
    if (!platform) {
      if (req.files) {
        for (const file of req.files) {
          try {
            await cloudinary.uploader.destroy(file.filename);
          } catch(e) { console.log('Cleanup error:', e); }
        }
      }
      return res.status(400).json({ 
        success: false, 
        message: 'Platform is required' 
      });
    }
    
    if (!description) {
      if (req.files) {
        for (const file of req.files) {
          try {
            await cloudinary.uploader.destroy(file.filename);
          } catch(e) { console.log('Cleanup error:', e); }
        }
      }
      return res.status(400).json({ 
        success: false, 
        message: 'Description is required' 
      });
    }
    
    // Handle file uploads - get URLs from Cloudinary
    const proofUrls = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        proofUrls.push(file.path); // Cloudinary URL
        console.log(`📎 Uploaded file: ${file.originalname} -> ${file.path}`);
      }
      console.log(`✅ Uploaded ${proofUrls.length} proof files to Cloudinary`);
    }
    
    // Find or create client
    let client = await Client.findOne({ 
      name: { $regex: new RegExp(`^${clientName}$`, 'i') } 
    });
    
    if (!client) {
      console.log('Creating new client:', clientName);
      client = new Client({
        name: clientName,
        phone: phone || '',
        email: email || '',
        platform: [platform],
        scamScore: 10,
        riskLevel: 'Medium',
        totalReports: 1,
        averageRating: 0
      });
      await client.save();
      console.log('Client created successfully');
    } else {
      console.log('Found existing client:', client.name);
      client.totalReports += 1;
      
      // Update scam score
      let newScore = Math.min(client.totalReports * 10, 100);
      client.scamScore = newScore;
      
      if (newScore <= 30) client.riskLevel = 'Safe';
      else if (newScore <= 60) client.riskLevel = 'Medium';
      else client.riskLevel = 'High';
      
      await client.save();
      console.log('Client updated successfully');
    }
    
    // Create report with proof URLs
    const report = new Report({
      client: client._id,
      reportedBy: req.user.id,
      platform: platform,
      description: description,
      scamType: scamType ? (Array.isArray(scamType) ? scamType : [scamType]) : ['Other'],
      proofUrls: proofUrls,
      status: 'pending'
    });
    
    await report.save();
    console.log('✅ Report created successfully with Cloudinary uploads!');
    
    // Update user report count
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { totalReports: 1 }
    });
    
    res.status(201).json({
      success: true,
      message: 'Report submitted successfully with evidence!',
      data: {
        report: report,
        client: client,
        proofUrls: proofUrls
      }
    });
    
  } catch (error) {
    console.error('❌ ERROR in createReport:', error);
    
    // Clean up uploaded files if there's an error
    if (req.files && req.files.length > 0) {
      console.log('🧹 Cleaning up uploaded files due to error...');
      for (const file of req.files) {
        try {
          if (file.filename) {
            await cloudinary.uploader.destroy(file.filename);
          }
        } catch (cleanupError) {
          console.error('Error cleaning up file:', cleanupError);
        }
      }
    }
    
    res.status(500).json({ 
      success: false, 
      message: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// @desc    Get all reports for a specific client
// @route   GET /api/reports/client/:clientId
// @access  Public
const getClientReports = async (req, res) => {
  try {
    const reports = await Report.find({ client: req.params.clientId })
      .populate('reportedBy', 'name email')
      .sort('-createdAt');
    
    res.status(200).json({
      success: true,
      count: reports.length,
      data: reports
    });
  } catch (error) {
    console.error('Error in getClientReports:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Upvote a report
// @route   PUT /api/reports/:id/upvote
// @access  Private
const upvoteReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }
    
    report.upvotes += 1;
    await report.save();
    
    res.status(200).json({
      success: true,
      data: report
    });
  } catch (error) {
    console.error('Error in upvoteReport:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all reports submitted by the logged-in user
// @route   GET /api/reports/user/my-reports
// @access  Private
const getUserReports = async (req, res) => {
  try {
    const reports = await Report.find({ reportedBy: req.user.id })
      .populate('client', 'name phone email')
      .sort('-createdAt');
    
    console.log(`Found ${reports.length} reports for user: ${req.user.email}`);
    
    res.status(200).json({
      success: true,
      count: reports.length,
      data: reports
    });
  } catch (error) {
    console.error('Error in getUserReports:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get report statistics for the logged-in user
// @route   GET /api/reports/user/stats
// @access  Private
const getUserReportStats = async (req, res) => {
  try {
    const reports = await Report.find({ reportedBy: req.user.id });
    
    const stats = {
      totalReports: reports.length,
      pendingReports: reports.filter(r => r.status === 'pending').length,
      verifiedReports: reports.filter(r => r.status === 'verified').length,
      rejectedReports: reports.filter(r => r.status === 'rejected').length,
      totalUpvotes: reports.reduce((sum, r) => sum + (r.upvotes || 0), 0)
    };
    
    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error in getUserReportStats:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Export all functions
module.exports = { 
  createReport, 
  getClientReports, 
  upvoteReport,
  getUserReports,
  getUserReportStats
};