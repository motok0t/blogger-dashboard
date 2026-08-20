# Blogger Dashboard

Web application for aggregating and viewing blogger videos with analytics dashboard and personal profiles.

## Features

- Video feed in card layout (Pinterest-style)
- Video list as a table with delete option
- Dashboard with statistics: total videos, views, bloggers
- Filter videos by blogger
- Blogger profile with stats and videos
- Add new video (mock form)

## Technologies

- Node.js + Express
- JavaScript (vanilla) + HTML + CSS
- Apify API (Instagram scraping)
- Git

## Installation and Setup

### 1. Clone repository

git clone https://github.com/motok0t/blogger-dashboard.git

cd blogger-dashboard

### 2. Install dependencies

npm install

### 3. Apify API setup (optional)

To fetch real data from Instagram:

1. Sign up at Apify.com
2. Create an API key in account settings
3. Create a .env file in project root:

APIFY_API_KEY=your_api_key_here

Note: Apify free tier does not provide residential proxies required to bypass Instagram restrictions. If data fetching fails, the server automatically falls back to mock data.

### 4. Start server

node server.js

Open in browser: http://localhost:3000

## Project Structure

```text
blogger-dashboard/
├── server.js
├── package.json
├── .env
├── .gitignore
├── README.md
└── public/
    ├── index.html
    ├── styles.css
    └── script.js
```

## Notes

- On first start, server attempts to fetch data from Apify.
- If the request fails or returns less than 3 posts, mock data is used automatically.
- Refresh the page (F5) after starting the server to see the feed.
- All features (feed, list, dashboard, profiles, add video) work fully with mock data.
- Code is ready for integration with paid Apify plans and residential proxies.
