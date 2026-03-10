import Redis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

const redisUrl = process.env.REDIS_URL || '';

const redis = redisUrl ? new Redis(redisUrl) : null;

if (redis) {
  redis.on('error', (err) => {
    console.error('Redis connection error:', err);
  });

  redis.on('connect', () => {
    console.log('Connected to Redis');
  });
} else {
  console.warn('REDIS_URL not provided. Redis operations will be disabled.');
}

export default redis;
