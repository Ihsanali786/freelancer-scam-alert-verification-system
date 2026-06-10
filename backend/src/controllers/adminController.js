const Report = require('../models/Report');
const User = require('../models/User');
const Client = require('../models/Client');

// Get all reports with filters
const getAllReports = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    
    const query = {};
    if (status) query.status = status;
    
    const reports = await Report.find(query)
      .populate('client', 'name phone email')
      .populate('reportedBy', 'name email')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Report.countDocuments(query);
    
    res.status(200).json({
      success: true,
      data: reports,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update report status
const updateReportStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;
    
    const report = await Report.findByIdAndUpdate(
      id,
      { 
        status, 
        adminNotes,
        verifiedAt: status === 'verified' ? Date.now() : null,
        verifiedBy: req.user.id
      },
      { new: true }
    );
    
    // Update client risk score if report verified
    if (status === 'verified') {
      const client = await Client.findById(report.client);
      const verifiedReports = await Report.find({ 
        client: client._id, 
        status: 'verified' 
      });
      
      client.totalReports = verifiedReports.length;
      client.scamScore = Math.min(client.totalReports * 15, 100);
      
      if (client.scamScore <= 30) client.riskLevel = 'Safe';
      else if (client.scamScore <= 60) client.riskLevel = 'Medium';
      else client.riskLevel = 'High';
      
      await client.save();
    }
    
    res.status(200).json({
      success: true,
      data: report
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get dashboard statistics
const getAdminStats = async (req, res) => {
  try {
    const stats = {
      totalReports: await Report.countDocuments(),
      pendingReports: await Report.countDocuments({ status: 'pending' }),
      verifiedReports: await Report.countDocuments({ status: 'verified' }),
      rejectedReports: await Report.countDocuments({ status: 'rejected' }),
      totalUsers: await User.countDocuments(),
      totalClients: await Client.countDocuments(),
      recentReports: await Report.find()
        .sort('-createdAt')
        .limit(5)
        .populate('client', 'name')
    };
    
    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getAllReports,
  updateReportStatus,
  getAdminStats
};