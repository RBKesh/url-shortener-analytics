# 🔗 URL Shortener with Analytics

![Node.js](https://img.shields.io/badge/Node.js-18+-green?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-4.x-black?style=for-the-badge&logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-3-blue?style=for-the-badge&logo=sqlite&logoColor=white)

A full-stack URL shortener featuring an intuitive dashboard and detailed click analytics. Built with Express.js and SQLite, this project provides a clean dark-themed UI to manage your shortened links and track their performance.

## ✨ Features
- **URL Shortening:** Generate random short codes (using `nanoid`) or provide custom aliases.
- **Link Expiry:** Set optional expiration dates for your links.
- **Click Tracking:** Records timestamp, parsed browser, OS, and referrer for every click.
- **Analytics Dashboard:**
  - View all generated links and total click counts.
  - Interactive charts (Chart.js) showing browser and OS breakdowns.
  - Table of recent clicks.
- **Modern UI:** Responsive Single Page Application (SPA) with a sleek dark theme.

## 📸 Screenshots
*(Add screenshots here)*
- Main Dashboard
- Analytics Modal

## 🚀 Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/RBKesh/url-shortener-analytics.git
   cd url-shortener-analytics
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```
   *(Note: This project uses `better-sqlite3` which requires node-gyp for compilation on some systems.)*

## 💻 Usage

Start the server:
```bash
npm start
```
The application will run on `http://localhost:3000`. Navigate there in your browser to start shortening URLs!

## 📖 API Documentation

| Endpoint | Method | Description | Body / Params |
|----------|--------|-------------|---------------|
| `/api/shorten` | POST | Create a new short URL | `{ url, alias (opt), expiry (opt) }` |
| `/api/links` | GET | List all links | None |
| `/api/stats/:code` | GET | Get stats for a link | `:code` (URL param) |
| `/:code` | GET | Redirect to original URL | `:code` (URL param) |

## 🛠️ Tech Stack
- **Backend:** Node.js, Express.js
- **Database:** SQLite (`better-sqlite3`)
- **Frontend:** HTML/CSS/Vanilla JS
- **Charts:** Chart.js

## 📜 License
MIT License. Copyright (c) 2024 Rishi B.
