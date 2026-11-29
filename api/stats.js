import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

export default async function handler(req, res) {
    const totalClicks = (await redis.get('phishing_clicks')) || 0;
    const hourlyClicks = (await redis.hgetall('hourly_clicks')) || {};

    res.status(200).json({
        totalClicks: Number(totalClicks),
        labels: Object.keys(hourlyClicks),
        values: Object.values(hourlyClicks).map(Number)
    });
}
