const express = require('express');
const cors = require('cors');
const { nanoid } = require('nanoid');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// POST /api/shorten (create short URL)
app.post('/api/shorten', (req, res) => {
    const { url, alias, expiry } = req.body;

    if (!url) {
        return res.status(400).json({ error: 'URL is required' });
    }

    let code = alias || nanoid(8);
    
    try {
        db.createLink(code, url, expiry || null);
        res.status(201).json({ code, url, shortUrl: `http://localhost:${PORT}/${code}` });
    } catch (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(409).json({ error: 'Alias already in use' });
        }
        res.status(500).json({ error: 'Database error' });
    }
});

// GET /api/links (list all links)
app.get('/api/links', (req, res) => {
    try {
        const links = db.getAllLinks();
        res.json(links);
    } catch (err) {
        res.status(500).json({ error: 'Database error' });
    }
});

// GET /api/stats/:code (analytics data)
app.get('/api/stats/:code', (req, res) => {
    const { code } = req.params;
    try {
        const link = db.getLinkStats(code);
        if (!link) {
            return res.status(404).json({ error: 'Link not found' });
        }
        const clicks = db.getClicks(code);
        res.json({ link, clicks });
    } catch (err) {
        res.status(500).json({ error: 'Database error' });
    }
});

// GET /:code (redirect + track click)
app.get('/:code', (req, res) => {
    const { code } = req.params;
    try {
        const link = db.getLink(code);
        
        if (!link) {
            return res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
        }

        if (link.expiry_date && new Date(link.expiry_date) < new Date()) {
            return res.status(410).send('Link has expired');
        }

        // Track click
        const userAgent = req.headers['user-agent'] || 'Unknown';
        const referrer = req.headers['referer'] || 'Direct';
        
        // Basic user agent parsing
        let browser = 'Unknown';
        if (userAgent.includes('Firefox')) browser = 'Firefox';
        else if (userAgent.includes('Chrome')) browser = 'Chrome';
        else if (userAgent.includes('Safari')) browser = 'Safari';
        else if (userAgent.includes('Edge')) browser = 'Edge';

        let os = 'Unknown';
        if (userAgent.includes('Windows')) os = 'Windows';
        else if (userAgent.includes('Mac OS')) os = 'MacOS';
        else if (userAgent.includes('Linux')) os = 'Linux';
        else if (userAgent.includes('Android')) os = 'Android';
        else if (userAgent.includes('iOS')) os = 'iOS';

        db.trackClick(code, browser, os, referrer);

        // Redirect
        res.redirect(link.original_url);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
