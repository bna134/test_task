import * as redis from 'redis';

export const redisClient = redis.createClient({
    url: 'redis://127.0.0.1:6379'
});
