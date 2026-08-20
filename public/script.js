let currentView = 'grid';
let currentUsername = null;

async function fetchData(url) {
    const response = await fetch(url);
    return response.json();
}

async function loadDashboard() {
    const stats = await fetchData('/api/stats');
    const blogers = await fetchData('/api/blogers');
    
    const container = document.getElementById('dashboard');
    container.style.display = 'block';
    container.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card">
                <h3>${stats.totalVideos}</h3>
                <p>Всего видео</p>
            </div>
            <div class="stat-card">
                <h3>${stats.totalViews.toLocaleString()}</h3>
                <p>Всего просмотров</p>
            </div>
            <div class="stat-card">
                <h3>${stats.totalBlogers}</h3>
                <p>Блогеров</p>
            </div>
        </div>
        <h2>Блогеры</h2>
        <div class="blogers-grid">
            ${blogers.map(b => `
                <div class="bloger-card" data-username="${b.username}">
                    <img src="${b.avatar}" alt="${b.name}">
                    <h4>${b.name}</h4>
                    <p>@${b.username}</p>
                    <p>📹 ${b.totalVideos} видео • 👁️ ${b.totalViews.toLocaleString()}</p>
                    <button class="profile-btn" data-username="${b.username}">👤 Профиль</button>
                </div>
            `).join('')}
        </div>
    `;
    
    document.querySelectorAll('.bloger-card').forEach(card => {
        card.addEventListener('click', function(e) {
            if (e.target.classList.contains('profile-btn')) return;
            const username = this.dataset.username;
            filterByBloger(username);
        });
    });
    
    document.querySelectorAll('.profile-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            showProfile(this.dataset.username);
        });
    });
}

async function showProfile(username) {
    document.getElementById('dashboard').style.display = 'none';
    document.getElementById('blogers-list').style.display = 'none';
    document.getElementById('video-section').style.display = 'none';
    document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
    
    const data = await fetchData(`/api/bloger/${username}`);
    const container = document.getElementById('profile');
    container.style.display = 'block';
    container.innerHTML = `
        <div class="profile-header">
            <button id="backFromProfile" class="back-btn">← Назад</button>
            <div class="profile-info">
                <img src="${data.avatar}" alt="${data.name}" class="profile-avatar">
                <h2>${data.name}</h2>
                <p>@${data.username}</p>
                <p class="profile-bio">${data.bio || ''}</p>
                <div class="profile-stats">
                    <span>📹 ${data.totalVideos} видео</span>
                    <span>👁️ ${data.totalViews.toLocaleString()} просмотров</span>
                </div>
            </div>
        </div>
        <h3>Видео блогера</h3>
        <div class="profile-videos">
            ${data.videos.map(v => `
                <div class="video-card">
                    <img src="${v.cover}" alt="${v.title}">
                    <h3>${v.title}</h3>
                    <p>👁️ ${v.views.toLocaleString()} просмотров</p>
                    <p>📅 ${v.date}</p>
                </div>
            `).join('')}
        </div>
    `;
    
    document.getElementById('backFromProfile').addEventListener('click', function() {
        document.getElementById('profile').style.display = 'none';
        document.getElementById('video-section').style.display = 'block';
        loadVideos();
    });
}

function filterByBloger(username) {
    currentUsername = username;
    document.getElementById('dashboard').style.display = 'none';
    document.getElementById('blogers-list').style.display = 'none';
    document.getElementById('profile').style.display = 'none';
    document.getElementById('video-section').style.display = 'block';
    document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
    document.getElementById('allBtn').classList.add('active');
    loadVideos(username);
}

async function loadVideos(username = null) {
    try {
        let url = '/api/videos';
        if (username) {
            url += `?username=${username}`;
        }
        const videos = await fetchData(url);
        renderVideos(videos, currentView);
        
        const blogers = await fetchData('/api/blogers');
        const blogerList = document.getElementById('blogers-list');
        blogerList.style.display = 'block';
        blogerList.innerHTML = `
            <div class="bloger-tabs">
                <button class="bloger-tab ${!username ? 'active' : ''}" data-username="">Все</button>
                ${blogers.map(b => `
                    <button class="bloger-tab ${username === b.username ? 'active' : ''}" data-username="${b.username}">
                        ${b.name}
                    </button>
                `).join('')}
            </div>
        `;
        
        document.querySelectorAll('.bloger-tab').forEach(tab => {
            tab.addEventListener('click', function() {
                const uname = this.dataset.username;
                document.querySelectorAll('.bloger-tab').forEach(t => t.classList.remove('active'));
                this.classList.add('active');
                loadVideos(uname || null);
            });
        });
    } catch (error) {
        console.error('Ошибка загрузки:', error);
        document.getElementById('video-list').innerHTML = '<p>Ошибка загрузки видео</p>';
    }
}

function renderVideos(videos, view) {
    const container = document.getElementById('video-list');
    container.innerHTML = '';
    
    if (videos.length === 0) {
        container.innerHTML = '<p>Нет видео у этого блогера</p>';
        return;
    }
    
    if (view === 'grid') {
        container.className = 'grid-view';
        videos.forEach(video => {
            const card = document.createElement('div');
            card.className = 'video-card';
            card.innerHTML = `
                <img src="${video.cover}" alt="${video.title}">
                <h3>${video.title}</h3>
                <p>👁️ ${video.views.toLocaleString()} просмотров</p>
                <p>📅 ${video.date}</p>
                <p>@${video.username}</p>
            `;
            container.appendChild(card);
        });
    } else {
        container.className = 'list-view';
        const table = document.createElement('table');
        table.innerHTML = `
            <thead>
                <tr>
                    <th>Обложка</th>
                    <th>Название</th>
                    <th>Просмотры</th>
                    <th>Дата</th>
                    <th>Блогер</th>
                    <th>Действие</th>
                </tr>
            </thead>
            <tbody></tbody>
        `;
        const tbody = table.querySelector('tbody');
        videos.forEach(video => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><img src="${video.cover}" width="50" height="50" style="border-radius:8px;object-fit:cover;"></td>
                <td>${video.title}</td>
                <td>${video.views.toLocaleString()}</td>
                <td>${video.date}</td>
                <td>@${video.username}</td>
                <td><button class="delete-btn" data-id="${video.id}">🗑️</button></td>
            `;
            tbody.appendChild(row);
        });
        container.appendChild(table);
        
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                if (confirm('Удалить видео?')) {
                    alert('Видео удалено (мок)');
                    loadVideos(currentUsername);
                }
            });
        });
    }
}

async function initAddModal() {
    const modal = document.getElementById('addModal');
    const closeBtn = document.querySelector('.close');
    const addBtn = document.getElementById('addVideoBtn');
    const select = document.getElementById('videoBloger');
    
    const blogers = await fetchData('/api/blogers');
    select.innerHTML = blogers.map(b => 
        `<option value="${b.username}">${b.name}</option>`
    ).join('');
    
    addBtn.addEventListener('click', () => {
        modal.style.display = 'block';
    });
    
    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });
    
    window.addEventListener('click', (e) => {
        if (e.target === modal) modal.style.display = 'none';
    });
    
    document.getElementById('addVideoForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const title = document.getElementById('videoTitle').value;
        const url = document.getElementById('videoUrl').value;
        const username = document.getElementById('videoBloger').value;
        alert(`✅ Видео "${title}" добавлено блогеру ${username}!\nСсылка: ${url}`);
        modal.style.display = 'none';
        this.reset();
        loadVideos(currentUsername);
    });
}

document.getElementById('gridView').addEventListener('click', function() {
    currentView = 'grid';
    document.querySelectorAll('.view-toggle button').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    loadVideos(currentUsername);
});

document.getElementById('listView').addEventListener('click', function() {
    currentView = 'list';
    document.querySelectorAll('.view-toggle button').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    loadVideos(currentUsername);
});

document.getElementById('allBtn').addEventListener('click', function() {
    document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    document.getElementById('dashboard').style.display = 'none';
    document.getElementById('blogers-list').style.display = 'none';
    document.getElementById('profile').style.display = 'none';
    document.getElementById('video-section').style.display = 'block';
    currentUsername = null;
    loadVideos();
});

document.getElementById('dashboardBtn').addEventListener('click', function() {
    document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    document.getElementById('video-list').innerHTML = '';
    document.getElementById('blogers-list').style.display = 'none';
    document.getElementById('profile').style.display = 'none';
    document.getElementById('video-section').style.display = 'block';
    loadDashboard();
});

loadVideos();
initAddModal();
