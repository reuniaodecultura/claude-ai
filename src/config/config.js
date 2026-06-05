require('dotenv').config();

const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  apiKey: process.env.API_KEY || 'test-api-key',
  webhookSecret: process.env.WEBHOOK_SECRET || 'webhook-secret',
  n8nWebhookUrl: process.env.N8N_WEBHOOK_URL || 'http://localhost:5678',
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:3000,http://localhost:5678').split(','),
  logLevel: process.env.LOG_LEVEL || 'info',
  isProduction: process.env.NODE_ENV === 'production',
};

module.exports = config;
