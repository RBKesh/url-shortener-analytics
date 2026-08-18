const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'urls.db'));

// Initialize DB schema
function initDb() {
    db.exec(`
        CREATE TABLE IF NOT EXISTS links (
            code TEXT PRIMARY KEY,
            original_url TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            expiry_date DATETIME,
            clicks INTEGER DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS analytics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            code TEXT NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            browser TEXT,
            os TEXT,
            referrer TEXT,
            FOREIGN KEY (code) REFERENCES links(code)
        );
    `);
}

initDb();

function createLink(code, url, expiry) {
    const stmt = db.prepare('INSERT INTO links (code, original_url, expiry_date) VALUES (?, ?, ?)');
    stmt.run(code, url, expiry);
}

function getLink(code) {
    const stmt = db.prepare('SELECT * FROM links WHERE code = ?');
    return stmt.get(code);
}

function getAllLinks() {
    const stmt = db.prepare('SELECT * FROM links ORDER BY created_at DESC');
    return stmt.all();
}

function trackClick(code, browser, os, referrer) {
    const updateClicks = db.prepare('UPDATE links SET clicks = clicks + 1 WHERE code = ?');
    const insertAnalytics = db.prepare('INSERT INTO analytics (code, browser, os, referrer) VALUES (?, ?, ?, ?)');
    
    // Run in transaction
    const transaction = db.transaction(() => {
        updateClicks.run(code);
        insertAnalytics.run(code, browser, os, referrer);
    });
    
    transaction();
}

function getLinkStats(code) {
    return getLink(code);
}

function getClicks(code) {
    const stmt = db.prepare('SELECT * FROM analytics WHERE code = ? ORDER BY timestamp DESC LIMIT 100');
    return stmt.all();
}

module.exports = {
    createLink,
    getLink,
    getAllLinks,
    trackClick,
    getLinkStats,
    getClicks
};
