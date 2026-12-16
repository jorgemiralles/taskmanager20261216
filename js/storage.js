'use strict';

// All functions throw if localStorage cannot be read or written.
const TaskStore = (() => {
  const KEY = 'taskmanager.tasks';

  function getAll() {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return [];

    const tasks = JSON.parse(raw);
    if (!Array.isArray(tasks) || !tasks.every((task) => task && typeof task.id === 'string')) {
      throw new Error('Stored tasks are not valid');
    }
    return tasks;
  }

  function save(tasks) {
    localStorage.setItem(KEY, JSON.stringify(tasks));
  }

  function get(id) {
    return getAll().find((task) => task.id === id) || null;
  }

  function create(data) {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2);
    const task = { ...data, id };
    save([...getAll(), task]);
    return task;
  }

  function update(id, data) {
    const tasks = getAll();
    const index = tasks.findIndex((task) => task.id === id);
    if (index === -1) throw new Error('Task not found');

    tasks[index] = { ...data, id };
    save(tasks);
    return tasks[index];
  }

  function remove(id) {
    save(getAll().filter((task) => task.id !== id));
  }

  return { getAll, get, create, update, remove };
})();
