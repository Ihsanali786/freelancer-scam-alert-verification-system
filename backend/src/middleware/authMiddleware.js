const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;
  
  console.log('🔐 Auth middleware - Checking token...');
  
  // Check Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
    console.log('✅ Token found in headers');
  }
  
  // Also check for token in body (for FormData)
  if (!token && req.body.token) {
    token = req.body.token;
    console.log('✅ Token found in body');
  }
  
  if (!token) {
    console.log('❌ No token provided');
    console.log('Headers:', req.headers);
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route. Please login.'
    });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('✅ Token verified, user ID:', decoded.id);
    
    req.user = await User.findById(decoded.id).select('-password');
    
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }
    
    console.log('✅ User found:', req.user.email);
    next();
    
  } catch (error) {
    console.error('❌ Token verification failed:', error.message);
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }
};

module.exports = { protect };