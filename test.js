#!/usr/bin/env node

const http = require('http');

const BASE_URL = 'http://localhost:3002';
let testsPassed = 0;
let testsFailed = 0;

function request(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      method,
      headers: data ? { 'Content-Type': 'application/json' } : {}
    };

    const req = http.request(url, options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const json = body ? JSON.parse(body) : null;
          resolve({ status: res.statusCode, data: json });
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function test(name, fn) {
  try {
    await fn();
    console.log(`✅ ${name}`);
    testsPassed++;
  } catch (error) {
    console.error(`❌ ${name}: ${error.message}`);
    testsFailed++;
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function runTests() {
  console.log('🧪 Запуск тестов Task Manager...\n');

  let taskId;

  // Тест 1: Создание задачи
  await test('Создание задачи', async () => {
    const res = await request('POST', '/api/tasks', {
      title: 'Тестовая задача',
      description: 'Описание',
      category: 'work',
      priority: 'high'
    });
    assert(res.status === 201, `Ожидался статус 201, получен ${res.status}`);
    assert(res.data.title === 'Тестовая задача', 'Неверное название');
    assert(res.data.status === 'todo', 'Неверный статус');
    taskId = res.data.id;
  });

  // Тест 2: Получение всех задач
  await test('Получение всех задач', async () => {
    const res = await request('GET', '/api/tasks');
    assert(res.status === 200, `Ожидался статус 200, получен ${res.status}`);
    assert(Array.isArray(res.data), 'Ответ должен быть массивом');
    assert(res.data.length > 0, 'Должна быть хотя бы одна задача');
  });

  // Тест 3: Получение задачи по ID
  await test('Получение задачи по ID', async () => {
    const res = await request('GET', `/api/tasks/${taskId}`);
    assert(res.status === 200, `Ожидался статус 200, получен ${res.status}`);
    assert(res.data.id === taskId, 'Неверный ID');
  });

  // Тест 4: Обновление статуса на "в работе"
  await test('Обновление статуса на "в работе"', async () => {
    const res = await request('PUT', `/api/tasks/${taskId}`, {
      status: 'in_progress'
    });
    assert(res.status === 200, `Ожидался статус 200, получен ${res.status}`);
    assert(res.data.status === 'in_progress', 'Статус не обновился');
  });

  // Тест 5: Завершение задачи
  await test('Завершение задачи', async () => {
    const res = await request('PUT', `/api/tasks/${taskId}`, {
      status: 'done'
    });
    assert(res.status === 200, `Ожидался статус 200, получен ${res.status}`);
    assert(res.data.status === 'done', 'Статус не обновился');
    assert(res.data.completed_at !== null, 'Не установлено время завершения');
  });

  // Тест 6: Фильтрация по статусу
  await test('Фильтрация по статусу', async () => {
    const res = await request('GET', '/api/tasks?status=done');
    assert(res.status === 200, `Ожидался статус 200, получен ${res.status}`);
    assert(res.data.every(t => t.status === 'done'), 'Не все задачи со статусом done');
  });

  // Тест 7: Статистика
  await test('Получение статистики', async () => {
    const res = await request('GET', '/api/stats');
    assert(res.status === 200, `Ожидался статус 200, получен ${res.status}`);
    assert(typeof res.data.total === 'number', 'Неверный формат статистики');
    assert(res.data.completed >= 1, 'Должна быть хотя бы одна выполненная задача');
  });

  // Тест 8: Категории
  await test('Получение категорий', async () => {
    const res = await request('GET', '/api/categories');
    assert(res.status === 200, `Ожидался статус 200, получен ${res.status}`);
    assert(Array.isArray(res.data), 'Ответ должен быть массивом');
    assert(res.data.length > 0, 'Должны быть категории');
  });

  // Тест 9: Удаление задачи
  await test('Удаление задачи', async () => {
    const res = await request('DELETE', `/api/tasks/${taskId}`);
    assert(res.status === 200, `Ожидался статус 200, получен ${res.status}`);
    assert(res.data.success === true, 'Задача не удалена');
  });

  // Тест 10: Проверка удаления
  await test('Проверка удаления задачи', async () => {
    const res = await request('GET', `/api/tasks/${taskId}`);
    assert(res.status === 404, `Ожидался статус 404, получен ${res.status}`);
  });

  // Итоги
  console.log(`\n📊 Результаты:`);
  console.log(`   ✅ Пройдено: ${testsPassed}`);
  console.log(`   ❌ Провалено: ${testsFailed}`);
  console.log(`   📈 Успешность: ${Math.round(testsPassed / (testsPassed + testsFailed) * 100)}%`);

  process.exit(testsFailed > 0 ? 1 : 0);
}

runTests().catch(error => {
  console.error('💥 Критическая ошибка:', error);
  process.exit(1);
});
