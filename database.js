const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'tasks.json');

// Инициализация базы данных
let db = {
  tasks: [],
  nextId: 1,
  categories: [
    { name: 'work', color: '#ef4444' },
    { name: 'personal', color: '#10b981' },
    { name: 'learning', color: '#8b5cf6' },
    { name: 'health', color: '#f59e0b' },
    { name: 'general', color: '#3b82f6' }
  ]
};

// Загрузка из файла
function loadDB() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf8');
      db = JSON.parse(data);
    }
  } catch (error) {
    console.error('Ошибка загрузки БД:', error);
  }
}

// Сохранение в файл
function saveDB() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  } catch (error) {
    console.error('Ошибка сохранения БД:', error);
  }
}

// API функции
const api = {
  // Задачи
  getTasks: (filter = {}) => {
    let tasks = [...db.tasks];

    if (filter.status) {
      tasks = tasks.filter(t => t.status === filter.status);
    }
    if (filter.category) {
      tasks = tasks.filter(t => t.category === filter.category);
    }
    if (filter.priority) {
      tasks = tasks.filter(t => t.priority === filter.priority);
    }

    return tasks.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  getTask: (id) => {
    return db.tasks.find(t => t.id === parseInt(id));
  },

  createTask: (task) => {
    const newTask = {
      id: db.nextId++,
      title: task.title,
      description: task.description || null,
      category: task.category || 'general',
      priority: task.priority || 'medium',
      status: 'todo',
      due_date: task.due_date || null,
      created_at: new Date().toISOString(),
      completed_at: null
    };
    db.tasks.push(newTask);
    saveDB();
    return newTask.id;
  },

  updateTask: (id, updates) => {
    const task = db.tasks.find(t => t.id === parseInt(id));
    if (!task) return false;

    if (updates.title !== undefined) task.title = updates.title;
    if (updates.description !== undefined) task.description = updates.description;
    if (updates.category !== undefined) task.category = updates.category;
    if (updates.priority !== undefined) task.priority = updates.priority;
    if (updates.due_date !== undefined) task.due_date = updates.due_date;
    
    if (updates.status !== undefined) {
      task.status = updates.status;
      if (updates.status === 'done') {
        task.completed_at = new Date().toISOString();
      }
    }

    saveDB();
    return true;
  },

  deleteTask: (id) => {
    const index = db.tasks.findIndex(t => t.id === parseInt(id));
    if (index === -1) return false;
    db.tasks.splice(index, 1);
    saveDB();
    return true;
  },

  // Статистика
  getStats: () => {
    const total = db.tasks.length;
    const completed = db.tasks.filter(t => t.status === 'done').length;
    const pending = db.tasks.filter(t => t.status === 'todo').length;
    const inProgress = db.tasks.filter(t => t.status === 'in_progress').length;

    const byCategory = {};
    db.tasks.forEach(t => {
      byCategory[t.category] = (byCategory[t.category] || 0) + 1;
    });

    const byPriority = {};
    db.tasks.filter(t => t.status !== 'done').forEach(t => {
      byPriority[t.priority] = (byPriority[t.priority] || 0) + 1;
    });

    return {
      total,
      completed,
      pending,
      inProgress,
      byCategory: Object.entries(byCategory).map(([category, count]) => ({ category, count })),
      byPriority: Object.entries(byPriority).map(([priority, count]) => ({ priority, count }))
    };
  },

  // Категории
  getCategories: () => {
    return db.categories;
  }
};

// Загрузка при старте
loadDB();

module.exports = { api };
