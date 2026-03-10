import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import redis from '../lib/redis.js';

const store = redis ? new RedisStore({
  // @ts-expect-error - ioredis and rate-limit-redis types mismatch sometimes
  sendCommand: (...args: string[]) => redis.call(...args),
}) : undefined;

export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  store: store,
  message: { error: true, message: 'Too many requests from this IP, please try again after 15 minutes', code: 429 }
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  store: store,
  message: { error: true, message: 'Too many auth requests from this IP, please try again after 15 minutes', code: 429 }
});

export const aiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30, // Limit each user to 30 requests per minute
  standardHeaders: true,
  legacyHeaders: false,
  store: store,
  keyGenerator: (req: any) => req.user?.id || req.ip,
  message: { error: true, message: 'AI generation limit reached, please try again after a minute', code: 429 }
});
