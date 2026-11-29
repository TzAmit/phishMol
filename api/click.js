export default async function handler(req, res) {
    const restUrl = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;
    
    if (!restUrl || !token) {
        return res.status(500).json({ error: 'Redis not configured' });
    }

    try {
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
