const config = require('../config/config');

const authenticateApiKey = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      status: 'error',
      message: 'Missing or invalid authorization header',
      timestamp: new Date().toISOString(),
    });
  }

  const token = authHeader.substring(7);

  if (token !== config.apiKey) {
    return res.status(403).json({
      status: 'error',
      message: 'Invalid API key',
      timestamp: new Date().toISOString(),
    });
  }

  next();
};

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  res.status(statusCode).json({
    status: 'error',
    message,
    timestamp: new Date().toISOString(),
  });
};

module.exports = {
  authenticateApiKey,
  errorHandler,
};
