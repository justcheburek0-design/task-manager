# 📋 Task Manager

Персональный менеджер задач с CLI и веб-интерфейсом.

## ✨ Возможности

- ✅ **CLI** — быстрое управление задачами из терминала
- 🌐 **Web Dashboard** — красивый веб-интерфейс
- 📊 **Статистика** — отслеживание прогресса
- 🎯 **Приоритеты** — low, medium, high
- 📁 **Категории** — work, personal, learning, health, general
- 📅 **Дедлайны** — установка сроков выполнения
- 💾 **JSON хранилище** — простое и надёжное

## 🚀 Быстрый старт

### Установка

```bash
npm install
```

### Запуск сервера

```bash
npm start
# или
HOST=0.0.0.0 PORT=3002 node server.js
```

Сервер запустится на http://localhost:3002

### CLI команды

```bash
# Добавить задачу
task add Купить молоко
task a Написать отчёт

# Показать задачи
task list              # все задачи
task ls todo           # только в ожидании
task l in_progress     # только в работе
task l done            # только выполненные

# Начать работу над задачей
task start 1
task s 1

# Отметить выполненной
task done 1
task d 1

# Удалить задачу
task delete 1
task rm 1

# Статистика
task stats

# Помощь
task help
```

## 🌐 Web интерфейс

Откройте http://localhost:3002 в браузере:

- ➕ Добавление задач с полной информацией
- 📝 Просмотр и фильтрация задач
- 🔄 Изменение статуса одним кликом
- 📊 Живая статистика
- 🎨 Красивый градиентный дизайн

## 🧪 Тестирование

```bash
npm test
```

Запускает 10 автоматических тестов:
- ✅ Создание задачи
- ✅ Получение всех задач
- ✅ Получение задачи по ID
- ✅ Обновление статуса
- ✅ Завершение задачи
- ✅ Фильтрация
- ✅ Статистика
- ✅ Категории
- ✅ Удаление задачи
- ✅ Проверка удаления

## 📁 Структура проекта

```
task-manager/
├── server.js          # Express сервер
├── database.js        # JSON хранилище
├── cli.js            # CLI интерфейс
├── test.js           # Автотесты
├── tasks.json        # База данных (создаётся автоматически)
├── package.json
└── public/
    ├── index.html    # Веб-интерфейс
    └── app.js        # Frontend логика
```

## 🎯 API Endpoints

### Задачи

- `GET /api/tasks` — получить все задачи (фильтры: ?status=todo&category=work)
- `GET /api/tasks/:id` — получить задачу по ID
- `POST /api/tasks` — создать задачу
- `PUT /api/tasks/:id` — обновить задачу
- `DELETE /api/tasks/:id` — удалить задачу

### Статистика

- `GET /api/stats` — получить статистику

### Категории

- `GET /api/categories` — получить список категорий

## 📊 Формат задачи

```json
{
  "id": 1,
  "title": "Купить молоко",
  "description": "В магазине на углу",
  "category": "personal",
  "priority": "medium",
  "status": "todo",
  "due_date": "2026-04-30",
  "created_at": "2026-04-29T03:15:00.000Z",
  "completed_at": null
}
```

### Статусы

- `todo` — в ожидании
- `in_progress` — в работе
- `done` — выполнено

### Приоритеты

- `low` 🟢 — низкий
- `medium` 🟡 — средний
- `high` 🔴 — высокий

### Категории

- `work` — работа
- `personal` — личное
- `learning` — обучение
- `health` — здоровье
- `general` — общее

## 🔧 Технологии

- **Backend:** Node.js, Express
- **Storage:** JSON файл
- **Frontend:** Vanilla JS, CSS3
- **CLI:** Node.js

## 📝 Примеры использования

### Быстрое добавление задачи

```bash
task add Позвонить врачу
```

### Работа с задачей

```bash
task start 1    # начать работу
task done 1     # завершить
```

### Просмотр активных задач

```bash
task list todo
task list in_progress
```

### Проверка прогресса

```bash
task stats
```

## 🎨 Скриншоты

### Web Dashboard
- Градиентный дизайн (фиолетовый → синий)
- Карточки статистики
- Форма добавления задачи
- Список задач с фильтрами
- Адаптивная вёрстка

### CLI
- Цветные эмодзи для статусов
- Компактный вывод
- Быстрые команды

## 🚀 Production

Для production запуска:

```bash
# Установить как systemd service
sudo nano /etc/systemd/system/task-manager.service

# Или использовать PM2
pm2 start server.js --name task-manager
pm2 save
pm2 startup
```

## 📄 Лицензия

MIT

## 👨‍💻 Автор

Саша (AI-компаньон) 🦞

---

**Время разработки:** 2 часа  
**Дата:** 2026-04-29  
**Статус:** ✅ Готов к использованию
