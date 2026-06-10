const Admin = require('../models/Admin');

const isAdmin = async (req, res, next) => {
  try {
    const admin = await Admin.findOne({ user: req.user.id });
    
    if (!admin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin only.'
      });
    }
    
    req.admin = admin;
    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const hasPermission = (permission) => {
  return async (req, res, next) => {
    try {
      const admin = await Admin.findOne({ user: req.user.id });
      
      if (!admin.permissions.includes(permission)) {
        return res.status(403).json({
          success: false,
          message: `Missing permission: ${permission}`
        });
      }
      
      next();
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  };
};

module.exports = { isAdmin, hasPermission };