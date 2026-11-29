const express = require('express');
const path = require('path');
const { kv } = require('@vercel/kv'); // חיבור ל-Vercel KV

const app = express();

// הגשת קבצים סטטיים מתיקיית public (תמונות, css, html)
app.use(express.static(path.join(__dirname, 'public')));

// 1. הקישור שמגיע מהמייל (רושם לחיצה ומעביר לדף)
app.get('/phish-counter', async (req, res) => {
    try {
        // העלאת המונה הכללי ב-1 בבסיס הנתונים
        await kv.incr('phishing_clicks');

        // רישום לפי השעה הנוכחית
        const currentHour = new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });
        await kv.hincrby('hourly_clicks', currentHour, 1);
    } catch (err) {
        console.error('Error updating KV:', err);
    }

    // העברת המשתמש לעמוד התוצאות
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 2. API המחזיר את הנתונים לגרף בדף הנחיתה
app.get('/api/stats', async (req, res) => {
    try {
        const totalClicks = (await kv.get('phishing_clicks')) || 0;
        const hourlyClicks = (await kv.hgetall('hourly_clicks')) || {};

        res.json({
            totalClicks: totalClicks,
            labels: Object.keys(hourlyClicks),
            values: Object.values(hourlyClicks)
        });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

// יצוא האפליקציה עבור Vercel (ללא app.listen)
module.exports = app;