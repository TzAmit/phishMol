import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

export default async function handler(req, res) {
    await redis.incr('phishing_clicks');

    const currentHour = new Date().getHours() + ":00";
    await redis.hincrby('hourly_clicks', currentHour, 1);

    res.redirect(302, '/');
}
