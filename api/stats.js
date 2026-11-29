export default async function handler(req, res) {
    const REDIS_URL = process.env.REDIS_URL;
    
    if (!REDIS_URL) {
        return res.status(500).json({ error: 'REDIS_URL not configured' });
    }

    try {
        const url = new URL(REDIS_URL);
        const token = url.password;
        const host = url.hostname;
        const restUrl = `https://${host}`;

        // Get total clicks
        const clicksRes = await fetch(`${restUrl}/get/phishing_clicks`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        const clicksData = await clicksRes.json();
        const totalClicks = clicksData.result || 0;

        // Get hourly clicks
        const hourlyRes = await fetch(`${restUrl}/hgetall/hourly_clicks`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        const hourlyData = await hourlyRes.json();
        
        // Parse hourly data (comes as array: [key1, val1, key2, val2, ...])
        const hourlyClicks = {};
        if (hourlyData.result && Array.isArray(hourlyData.result)) {
            for (let i = 0; i < hourlyData.result.length; i += 2) {
                hourlyClicks[hourlyData.result[i]] = Number(hourlyData.result[i + 1]);
            }
        }

        res.status(200).json({
            totalClicks: Number(totalClicks),
            labels: Object.keys(hourlyClicks),
            values: Object.values(hourlyClicks)
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
}
