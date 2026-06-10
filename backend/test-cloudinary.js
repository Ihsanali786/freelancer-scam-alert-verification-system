const cloudinary = require('cloudinary').v2;
require('dotenv').config();

// Load credentials from .env
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

console.log('🔍 Testing Cloudinary connection...');
console.log('Cloud Name:', process.env.CLOUDINARY_CLOUD_NAME);
console.log('API Key:', process.env.CLOUDINARY_API_KEY ? '✓ Present' : '✗ Missing');
console.log('API Secret:', process.env.CLOUDINARY_API_SECRET ? '✓ Present' : '✗ Missing');

// Test the connection
cloudinary.api.ping((error, result) => {
  if (error) {
    console.log('❌ Cloudinary Error:', error.message);
    console.log('\n💡 Please check your credentials in .env file');
  } else {
    console.log('✅ Cloudinary Connected Successfully!');
    console.log('Result:', result);
  }
  process.exit();
});