import { kv } from '@vercel/kv';

export default async function handler(req, res) {
    await kv.incr('phishing_clicks');

    const currentHour = new Date().getHours() + ":00";
    await kv.hincrby('hourly_clicks', currentHour, 1);

    res.redirect(302, '/');
}