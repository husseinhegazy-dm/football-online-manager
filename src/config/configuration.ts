import { registerAs } from '@nestjs/config';

export default registerAs('config', () => ({
  database: {
    uri:
      process.env.MONGODB_URI || 'mongodb://localhost:27017/football-manager',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'your-secret-key',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
  },
}));
