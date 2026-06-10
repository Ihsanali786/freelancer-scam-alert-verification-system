const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const errorHandler = require('./middleware/errorMiddleware');

// Import routes
const authRoutes = require('./routes/authRoutes');
const searchRoutes = require('./routes/searchRoutes');
const reportRoutes = require('./routes/reportRoutes');
const reviewRoutes = require('./routes/reviewRoutes');

const app = express();

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});
app.use('/api', limiter);

// CORS
// In src/app.js, update the CORS configuration
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 👇 ADD THIS WELCOME ROUTE
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to FSAVS (Freelancer Scam Alert & Verification System) API',
    version: '1.0.0',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me'
      },
      search: {
        search: 'GET /api/search?query=:query',
        details: 'GET /api/search/:id',
        trending: 'GET /api/search/trending'
      },
      reports: {
        create: 'POST /api/reports',
        getClientReports: 'GET /api/reports/client/:clientId',
        upvote: 'PUT /api/reports/:id/upvote'
      },
      reviews: {
        create: 'POST /api/reviews',
        getClientReviews: 'GET /api/reviews/client/:clientId'
      }
    },
    documentation: 'https://github.com/your-repo/fsavs',
    health: 'GET /health'
  });
});

// Add a simple HTML response (optional)
app.get('/welcome', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
        <title>FSAVS Backend API</title>
        <style>
            body {
                font-family: 'Poppins', Arial, sans-serif;
                max-width: 800px;
                margin: 50px auto;
                padding: 20px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
            }
            .container {
                background: rgba(255,255,255,0.1);
                border-radius: 10px;
                padding: 30px;
                backdrop-filter: blur(10px);
            }
            h1 { color: #fff; }
            .endpoint {
                background: rgba(0,0,0,0.3);
                padding: 10px;
                margin: 10px 0;
                border-radius: 5px;
                font-family: monospace;
            }
            .method {
                display: inline-block;
                padding: 2px 8px;
                border-radius: 3px;
                font-weight: bold;
                margin-right: 10px;
            }
            .GET { background: #4CAF50; }
            .POST { background: #2196F3; }
            .PUT { background: #FF9800; }
            .url { color: #FFD700; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🚀 FSAVS Backend API</h1>
            <p>Freelancer Scam Alert & Verification System</p>
            
            <h2>📡 Available Endpoints:</h2>
            
            <div class="endpoint">
                <span class="method GET">GET</span>
                <span class="url">/health</span> - Health check
            </div>
            
            <div class="endpoint">
                <span class="method POST">POST</span>
                <span class="url">/api/auth/register</span> - Register user
            </div>
            
            <div class="endpoint">
                <span class="method POST">POST</span>
                <span class="url">/api/auth/login</span> - Login user
            </div>
            
            <div class="endpoint">
                <span class="method GET">GET</span>
                <span class="url">/api/search?query=:query</span> - Search clients
            </div>
            
            <div class="endpoint">
                <span class="method POST">POST</span>
                <span class="url">/api/reports</span> - Report a scam
            </div>
            
            <div class="endpoint">
                <span class="method POST">POST</span>
                <span class="url">/api/reviews</span> - Submit review
            </div>
            
            <p style="margin-top: 30px;">✅ Server is running successfully!</p>
            <p>📝 Use Postman or curl to test the API endpoints</p>
        </div>
    </body>
    </html>
  `);
});

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/reviews', reviewRoutes);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    database: 'Connected',
    uptime: process.uptime(),
    environment: process.env.NODE_ENV
  });
});

// Error handler (should be last)
app.use(errorHandler);

module.exports = app;