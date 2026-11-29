export default async function handler(req, res) {
    const restUrl = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;
    
    if (!restUrl || !token) {
        return res.status(500).json({ error: 'Redis not configured' });
    }

    try {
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
        
        // Parse hourly data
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
