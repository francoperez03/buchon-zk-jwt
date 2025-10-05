import { app } from './app';
import { env } from './config';
import { logger } from './utils/logger';

// Iniciar servidor
const server = app.listen(env.port, () => {
  logger.info(`🚀 Buchon API Server running on port ${env.port}`);
  logger.info(`📝 Environment: ${env.nodeEnv}`);
  logger.info(`🔗 Health check: http://localhost:${env.port}/health`);
  logger.info(`📡 API: http://localhost:${env.port}/api`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

export { server };
