let currentFilter = 'all';

// Загрузка данных
async function loadStats() {
    try {
        const response = await fetch('/api/stats');
        const stats = await response.json();
        
        document.getElementById('stats').innerHTML = `
            <div class="stat-card">
                <h3>${stats.total}</h3>
                <p>Всего задач</p>
            </div>
            <div class="stat-card">
                <h3>${stats.pending}</h3>
                <p>В ожидании</p>
            </div>
            <div class="stat-card">
                <h3>${stats.inProgress}</h3>
                <p>В работе</p>
            </div>
            <div class="stat-card">
                <h3>${stats.completed}</h3>
                <p>Выполнено</p>
            </div>
        `;
    } catch (error) {
        console.error('Ошибка загрузки статистики:', error);
    }
}

async function loadTasks() {
    try {
        const params = currentFilter !== 'all' ? `?status=${currentFilter}` : '';
        const response = await fetch(`/api/tasks${params}`);
        const tasks = await response.json();
        renderTasks(tasks);
    } catch (error) {
        console.error('Ошибка загрузки задач:', error);
    }
}

// Добавление задачи
document.getElementById('addTaskForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const task = {
        title: document.getElementById('title').value,
        description: document.getElementById('description').value,
        category: document.getElementById('category').value,
        priority: document.getElementById('priority').value,
        due_date: document.getElementById('due_date').value || null
    };
    
    try {
        const response = await fetch('/api/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(task)
        });
        
        if (response.ok) {
            document.getElementById('addTaskForm').reset();
            await loadTasks();
            await loadStats();
        }
    } catch (error) {
        console.error('Ошибка добавления задачи:', error);
        alert('Ошибка при добавлении задачи');
    }
});

// Действия с задачами
async function completeTask(id) {
    try {
        const response = await fetch(`/api/tasks/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'done' })
        });
        
        if (response.ok) {
            await loadTasks();
            await loadStats();
        }
    } catch (error) {
        console.error('Ошибка обновления задачи:', error);
    }
}

async function startTask(id) {
    try {
        const response = await fetch(`/api/tasks/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'in_progress' })
        });
        
        if (response.ok) {
            await loadTasks();
            await loadStats();
        }
    } catch (error) {
        console.error('Ошибка обновления задачи:', error);
    }
}

async function deleteTask(id) {
    if (!confirm('Удалить эту задачу?')) return;
    
    try {
        const response = await fetch(`/api/tasks/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            await loadTasks();
            await loadStats();
        }
    } catch (error) {
        console.error('Ошибка удаления задачи:', error);
    }
}

// Фильтры
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        loadTasks();
    });
});

// Инициализация
loadStats();
loadTasks();

// Темная тема
function toggleTheme() {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    document.querySelector('.theme-toggle').textContent = isDark ? '☀️' : '🌙';
}

// Загрузка темы из localStorage
if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark');
    document.querySelector('.theme-toggle').textContent = '☀️';
}

// Поиск
async function searchTasks() {
    const query = document.getElementById('searchInput').value;
    if (!query) {
        loadTasks();
        return;
    }
    
    try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const tasks = await response.json();
        renderTasks(tasks);
    } catch (error) {
        console.error('Ошибка поиска:', error);
    }
}

// Экспорт
async function exportTasks() {
    try {
        const response = await fetch('/api/export');
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `tasks-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        window.URL.revokeObjectURL(url);
    } catch (error) {
        console.error('Ошибка экспорта:', error);
        alert('Ошибка при экспорте задач');
    }
}

// Импорт
async function importTasks(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    try {
        const text = await file.text();
        const tasks = JSON.parse(text);
        
        const response = await fetch('/api/import', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(tasks)
        });
        
        const result = await response.json();
        if (result.success) {
            alert(`Импортировано задач: ${result.imported}`);
            await loadTasks();
            await loadStats();
        }
    } catch (error) {
        console.error('Ошибка импорта:', error);
        alert('Ошибка при импорте задач');
    }
}

// Вспомогательная функция для рендеринга
function renderTasks(tasks) {
    const taskList = document.getElementById('taskList');
    
    if (tasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <h3>📭 Нет задач</h3>
                <p>Добавьте первую задачу выше</p>
            </div>
        `;
        return;
    }
    
    const priorityEmoji = {
        low: '🟢',
        medium: '🟡',
        high: '🔴'
    };
    const statusEmoji = {
        todo: '⏳',
        in_progress: '🔄',
        done: '✅'
    };
    const statusText = {
        todo: 'В ожидании',
        in_progress: 'В работе',
        done: 'Выполнено'
    };
    
    taskList.innerHTML = tasks.map(task => `
        <div class="task-card priority-${task.priority} status-${task.status}">
            <div class="task-header">
                <div class="task-title">${statusEmoji[task.status]} ${task.title}</div>
            </div>
            ${task.description ? `<p>${task.description}</p>` : ''}
            <div class="task-meta">
                <span>${priorityEmoji[task.priority]} ${task.priority}</span>
                <span>📁 ${task.category}</span>
                <span>${statusText[task.status]}</span>
                ${task.due_date ? `<span>📅 ${task.due_date}</span>` : ''}
            </div>
            <div class="task-actions">
                ${task.status !== 'done' ? `
                    ${task.status === 'todo' ? `
                        <button class="btn-start" onclick="startTask(${task.id})">🔄 Начать</button>
                    ` : ''}
                    <button class="btn-done" onclick="completeTask(${task.id})">✅ Выполнено</button>
                ` : ''}
                <button class="btn-delete" onclick="deleteTask(${task.id})">🗑️ Удалить</button>
            </div>
        </div>
    `).join('');
}

// Автообновление каждые 30 секунд
setInterval(() => {
    if (!document.getElementById('searchInput').value) {
        loadStats();
        loadTasks();
    }
}, 30000);
