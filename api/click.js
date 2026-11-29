export default async function handler(req, res) {
    const REDIS_URL = process.env.REDIS_URL;
    
    if (!REDIS_URL) {
        return res.status(500).json({ error: 'REDIS_URL not configured' });
    }

    try {
        // Parse Redis URL to get Upstash REST credentials
        // Format: redis://default:TOKEN@HOST:PORT
        const url = new URL(REDIS_URL);
        const token = url.password;
        const host = url.hostname;
        const restUrl = `https://${host}`;

        // Increment total clicks
        await fetch(`${restUrl}/incr/phishing_clicks`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        // Increment hourly clicks
        const currentHour = new Date().getHours() + ":00";
        await fetch(`${restUrl}/hincrby/hourly_clicks/${currentHour}/1`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        res.redirect(302, '/');
    } catch (error) {
        console.error('Error:', error);
        res.redirect(302, '/');
    }
}
