#!/usr/bin/env node

const { api } = require('./database');

const args = process.argv.slice(2);
const command = args[0];

function printTask(task) {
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
  
  console.log(`\n${statusEmoji[task.status]} [${task.id}] ${task.title}`);
  if (task.description) console.log(`   ${task.description}`);
  console.log(`   ${priorityEmoji[task.priority]} ${task.priority} | 📁 ${task.category}`);
  if (task.due_date) console.log(`   📅 ${task.due_date}`);
}

function printStats(stats) {
  console.log('\n📊 Статистика задач:');
  console.log(`   Всего: ${stats.total}`);
  console.log(`   ✅ Выполнено: ${stats.completed}`);
  console.log(`   ⏳ В ожидании: ${stats.pending}`);
  console.log(`   🔄 В работе: ${stats.inProgress}`);
  
  if (stats.byCategory.length > 0) {
    console.log('\n📁 По категориям:');
    stats.byCategory.forEach(cat => {
      console.log(`   ${cat.category}: ${cat.count}`);
    });
  }
  
  if (stats.byPriority.length > 0) {
    console.log('\n🎯 По приоритету (активные):');
    stats.byPriority.forEach(pri => {
      const emoji = { low: '🟢', medium: '🟡', high: '🔴' }[pri.priority];
      console.log(`   ${emoji} ${pri.priority}: ${pri.count}`);
    });
  }
}

switch (command) {
  case 'add':
  case 'a': {
    const title = args.slice(1).join(' ');
    if (!title) {
      console.error('❌ Укажите название задачи');
      process.exit(1);
    }
    const id = api.createTask({ title });
    const task = api.getTask(id);
    console.log('✅ Задача создана:');
    printTask(task);
    break;
  }

  case 'list':
  case 'ls':
  case 'l': {
    const filter = {};
    if (args[1]) filter.status = args[1];
    const tasks = api.getTasks(filter);
    if (tasks.length === 0) {
      console.log('📭 Нет задач');
    } else {
      console.log(`\n📋 Задачи (${tasks.length}):`);
      tasks.forEach(printTask);
    }
    break;
  }

  case 'done':
  case 'd': {
    const id = parseInt(args[1]);
    if (!id) {
      console.error('❌ Укажите ID задачи');
      process.exit(1);
    }
    const success = api.updateTask(id, { status: 'done' });
    if (success) {
      console.log('✅ Задача выполнена!');
      printTask(api.getTask(id));
    } else {
      console.error('❌ Задача не найдена');
      process.exit(1);
    }
    break;
  }

  case 'start':
  case 's': {
    const id = parseInt(args[1]);
    if (!id) {
      console.error('❌ Укажите ID задачи');
      process.exit(1);
    }
    const success = api.updateTask(id, { status: 'in_progress' });
    if (success) {
      console.log('🔄 Задача в работе!');
      printTask(api.getTask(id));
    } else {
      console.error('❌ Задача не найдена');
      process.exit(1);
    }
    break;
  }

  case 'delete':
  case 'del':
  case 'rm': {
    const id = parseInt(args[1]);
    if (!id) {
      console.error('❌ Укажите ID задачи');
      process.exit(1);
    }
    const success = api.deleteTask(id);
    if (success) {
      console.log('🗑️  Задача удалена');
    } else {
      console.error('❌ Задача не найдена');
      process.exit(1);
    }
    break;
  }

  case 'stats': {
    const stats = api.getStats();
    printStats(stats);
    break;
  }

  case 'help':
  case 'h':
  default: {
    console.log(`
📋 Task Manager CLI

Команды:
  add <название>        Добавить задачу
  list [status]         Показать задачи (todo/in_progress/done)
  done <id>            Отметить выполненной
  start <id>           Начать работу
  delete <id>          Удалить задачу
  stats                Статистика

Короткие команды:
  a, ls, d, s, rm

Примеры:
  task add Купить молоко
  task list todo
  task done 1
  task stats
`);
    break;
  }
}
