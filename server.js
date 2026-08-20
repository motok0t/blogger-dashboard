const express = require('express');
const axios = require('axios');
require('dotenv').config();

const app = express();
const port = 3000;

app.use(express.static('public'));

const APIFY_TOKEN = process.env.APIFY_API_KEY;

let cachedVideos = [];

async function fetchInstagramPosts() {
    try {
        const runResponse = await axios.post(
            'https://api.apify.com/v2/acts/apify~instagram-scraper/runs',
            {
                "usernames": ["humansofny"],
                "resultsLimit": 10
            },
            {
                params: {
                    token: APIFY_TOKEN
                },
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        );

        const runId = runResponse.data.data.id;
        
        let status = 'RUNNING';
        let attempts = 0;
        while (status !== 'SUCCEEDED' && attempts < 30) {
            await new Promise(resolve => setTimeout(resolve, 3000));
            const statusResponse = await axios.get(
                `https://api.apify.com/v2/actor-runs/${runId}`,
                {
                    params: {
                        token: APIFY_TOKEN
                    }
                }
            );
            status = statusResponse.data.data.status;
            attempts++;
        }

        if (status !== 'SUCCEEDED') {
            throw new Error('Актор не завершился успешно');
        }

        const datasetId = runResponse.data.data.defaultDatasetId;
        const dataResponse = await axios.get(
            `https://api.apify.com/v2/datasets/${datasetId}/items`,
            {
                params: {
                    token: APIFY_TOKEN,
                    limit: 10
                }
            }
        );

        const posts = dataResponse.data.map((item, index) => ({
            id: index + 1,
            title: item.caption || item.text || `Пост ${index + 1}`,
            views: item.likesCount || Math.floor(Math.random() * 30000) + 5000,
            date: item.timestamp ? item.timestamp.split('T')[0] : new Date(Date.now() - index * 86400000).toISOString().split('T')[0],
            cover: item.displayUrl || item.imageUrl || 'https://via.placeholder.com/400/eee/999?text=No+Image',
            username: 'humansofny',
            postUrl: item.url || item.postUrl || ''
        }));

        if (posts.length < 3) {
            console.log('Apify вернул мало постов, используем моки');
            return null;
        }

        return posts;
    } catch (error) {
        console.error('Ошибка Apify:', error.message);
        return null;
    }
}

const blogers = [
    { id: 1, username: 'humansofny', name: 'Humans of NY', avatar: 'https://i.pravatar.cc/100?img=1', bio: 'Истории людей' },
    { id: 2, username: 'blogger2', name: 'Мария', avatar: 'https://i.pravatar.cc/100?img=2', bio: 'Бьюти-блогер' },
    { id: 3, username: 'blogger3', name: 'Екатерина', avatar: 'https://i.pravatar.cc/100?img=3', bio: 'Лайфстайл' },
    { id: 4, username: 'blogger4', name: 'Ольга', avatar: 'https://i.pravatar.cc/100?img=4', bio: 'Фитнес' },
    { id: 5, username: 'blogger5', name: 'Наталья', avatar: 'https://i.pravatar.cc/100?img=5', bio: 'Кулинария' }
];

let realVideos = [];

app.get('/api/videos', async (req, res) => {
    const username = req.query.username;
    
    if (realVideos.length === 0) {
        const data = await fetchInstagramPosts();
        if (data && data.length > 0) {
            realVideos = data;
        } else {
            realVideos = [
                { id: 1, title: "Мой первый рилс", views: 15234, date: "2026-08-19", cover: "https://i.pravatar.cc/400?img=1", username: 'humansofny' },
                { id: 2, title: "Утро в Париже", views: 8432, date: "2026-08-18", cover: "https://i.pravatar.cc/400?img=2", username: 'blogger2' },
                { id: 3, title: "Лайфхак для фотосессии", views: 21567, date: "2026-08-17", cover: "https://i.pravatar.cc/400?img=3", username: 'blogger3' },
                { id: 4, title: "Обзор нового телефона", views: 9876, date: "2026-08-16", cover: "https://i.pravatar.cc/400?img=4", username: 'blogger4' },
                { id: 5, title: "Мой гардероб", views: 31245, date: "2026-08-15", cover: "https://i.pravatar.cc/400?img=5", username: 'blogger5' },
                { id: 6, title: "Тренировка", views: 5432, date: "2026-08-14", cover: "https://i.pravatar.cc/400?img=1", username: 'humansofny' },
                { id: 7, title: "Путешествие", views: 12456, date: "2026-08-13", cover: "https://i.pravatar.cc/400?img=3", username: 'blogger3' }
            ];
        }
    }

    let result = realVideos;
    if (username) {
        result = realVideos.filter(v => v.username === username);
    }
    res.setHeader('Content-Type', 'application/json');
    res.json(result);
});

app.get('/api/blogers', (req, res) => {
    const result = blogers.map(b => {
        const userVideos = realVideos.filter(v => v.username === b.username);
        return {
            ...b,
            totalViews: userVideos.reduce((sum, v) => sum + v.views, 0),
            totalVideos: userVideos.length
        };
    });
    res.setHeader('Content-Type', 'application/json');
    res.json(result);
});

app.get('/api/bloger/:username', (req, res) => {
    const username = req.params.username;
    const bloger = blogers.find(b => b.username === username);
    if (!bloger) {
        return res.status(404).json({ error: 'Блогер не найден' });
    }
    const userVideos = realVideos.filter(v => v.username === username);
    res.json({
        ...bloger,
        totalViews: userVideos.reduce((sum, v) => sum + v.views, 0),
        totalVideos: userVideos.length,
        videos: userVideos
    });
});

app.get('/api/stats', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.json({
        totalVideos: realVideos.length,
        totalViews: realVideos.reduce((sum, v) => sum + v.views, 0),
        totalBlogers: blogers.length
    });
});

app.listen(port, () => {
    console.log(`Сервер запущен: http://localhost:3000`);
});
