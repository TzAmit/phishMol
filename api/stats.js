import { kv } from '@vercel/kv';

export default async function handler(req, res) {
    const totalClicks = (await kv.get('phishing_clicks')) || 0;
    const hourlyClicks = (await kv.hgetall('hourly_clicks')) || {};

    res.status(200).json({
        totalClicks,
        labels: Object.keys(hourlyClicks),
        values: Object.values(hourlyClicks)
    });
}