const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const env = require('./config/env');
const apiRoutes = require('./routes');
const errorHandler = require('./middlewares/errorHandler');
const ApiResponse = require('./utils/apiResponse');

const app = express();

// Security & Logging Middlewares
app.use(helmet({
  contentSecurityPolicy: false
}));

app.use(cors({
  origin: env.CLIENT_URL || 'http://localhost:5173' || 'https://forge-flow-client-p6p5.vercel.app/',
  credentials: true
}));

app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Production Health Check Endpoints (/health & /api/health)
const handleHealthCheck = (req, res) => {
  return res.status(200).json({
    status: 'OK',
    app: 'ForgeFlow MES Platform',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime())
  });
};

app.get('/health', handleHealthCheck);
app.get('/api/health', handleHealthCheck);

// Mount main API router under /api
app.use('/api', apiRoutes);

// 404 Route Handler
app.use((req, res) => {
  return ApiResponse.error(res, `Cannot ${req.method} ${req.url}`, null, 404);
});

// Global Error Handler
app.use(errorHandler);

module.exports = app;
