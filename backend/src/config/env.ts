import dotenv from 'dotenv';

// Cargar variables de entorno
dotenv.config();

export const env = {
  // Server
  port: parseInt(process.env.PORT || '4000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',

  // MongoDB
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/buchon',
  mongodbTestUri: process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/buchon-test',

  // IPFS
  ipfs: {
    host: process.env.IPFS_HOST || 'localhost',
    port: parseInt(process.env.IPFS_PORT || '5001', 10),
    protocol: process.env.IPFS_PROTOCOL || 'http'
  },

  // Semaphore
  merkleTreeDepth: parseInt(process.env.MERKLE_TREE_DEPTH || '20', 10),

  // Logging
  logLevel: process.env.LOG_LEVEL || 'info',

  // Security
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
  rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),

  // Testing
  useInMemory: process.env.USE_IN_MEMORY === 'true'
} as const;
