#!/usr/bin/env node

const express = require('express');
const config = require('./config/config');
const { authenticateApiKey, errorHandler } = require('./middleware/authentication');
const webhooksRouter = require('./routes/webhooks');

const app = express();

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
  });
});

app.use('/webhook', authenticateApiKey, webhooksRouter);

app.use(errorHandler);

const server = app.listen(config.port, () => {
  console.log(`HTTP server running on port ${config.port}`);
  console.log(`Environment: ${config.nodeEnv}`);
});

process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

module.exports = app;
