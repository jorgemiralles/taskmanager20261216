'use strict';

const form = document.getElementById('task-form');
const formFields = document.getElementById('form-fields');
const formHeading = document.getElementById('form-heading');
const cancelButton = document.getElementById('cancel-button');
const appError = document.getElementById('app-error');
const emptyMessage = document.getElementById('empty-message');
const table = document.getElementById('task-table');
const rows = document.getElementById('task-rows');
const dialog = document.getElementById('task-dialog');

// id of the task being edited, or null when creating
let editingId = null;

function showError(message) {
  appError.textContent = message;
  appError.hidden = false;
}

function clearErrors() {
  appError.hidden = true;
  for (const name of ['title', 'date']) {
    form.elements[name].removeAttribute('aria-invalid');
    document.getElementById(`${name}-error`).textContent = '';
  }
}

function resetForm() {
  editingId = null;
  form.reset();
  clearErrors();
  formHeading.textContent = 'New task';
  cancelButton.hidden = true;
}

function readForm() {
  return {
    title: form.elements.title.value.trim(),
    date: form.elements.date.value,
    description: form.elements.description.value.trim(),
    status: form.elements.status.value,
  };
}

function validate(data) {
  const errors = {};
  if (!data.title) errors.title = 'Enter a title.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) errors.date = 'Enter a valid date.';

  for (const [name, message] of Object.entries(errors)) {
    form.elements[name].setAttribute('aria-invalid', 'true');
    document.getElementById(`${name}-error`).textContent = message;
  }

  const [first] = Object.keys(errors);
  if (first) form.elements[first].focus();
  return !first;
}

function createCell(label, text) {
  const cell = document.createElement('td');
  cell.dataset.label = label;
  cell.textContent = text;
  return cell;
}

function createButton(action, task) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = action;
  button.dataset.action = action;
  button.dataset.id = task.id;
  button.setAttribute('aria-label', `${action} ${task.title}`);
  return button;
}

function render() {
  let tasks;
  try {
    tasks = TaskStore.getAll();
  } catch {
    formFields.disabled = true;
    table.hidden = true;
    emptyMessage.hidden = true;
    showError('Saved tasks could not be read. Changes are disabled so the stored data is not overwritten.');
    return;
  }

  tasks.sort((a, b) => String(a.date).localeCompare(String(b.date)));

  rows.replaceChildren(...tasks.map((task) => {
    const actions = createCell('Actions', '');
    actions.append(...['View', 'Edit', 'Delete'].map((action) => createButton(action, task)));

    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.dataset.status = task.status;
    badge.textContent = task.status;
    const status = createCell('Status', '');
    status.append(badge);

    const row = document.createElement('tr');
    row.append(
      createCell('Title', task.title),
      createCell('Date', task.date),
      status,
      actions,
    );
    return row;
  }));

  table.hidden = tasks.length === 0;
  emptyMessage.hidden = tasks.length > 0;
}

function viewTask(task) {
  for (const field of ['title', 'date', 'description', 'status']) {
    document.getElementById(`detail-${field}`).textContent = task[field];
  }
  dialog.showModal();
}

function editTask(task) {
  resetForm();
  editingId = task.id;
  for (const field of ['title', 'date', 'description', 'status']) {
    form.elements[field].value = task[field];
  }
  formHeading.textContent = 'Edit task';
  cancelButton.hidden = false;
  form.elements.title.focus();
}

function deleteTask(task) {
  if (!window.confirm(`Delete the task "${task.title}"?`)) return;

  try {
    TaskStore.remove(task.id);
  } catch {
    showError('The task could not be deleted.');
    return;
  }

  if (editingId === task.id) resetForm();
  render();
  form.elements.title.focus();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  clearErrors();

  const data = readForm();
  if (!validate(data)) return;

  try {
    if (editingId === null) {
      TaskStore.create(data);
    } else {
      TaskStore.update(editingId, data);
    }
  } catch {
    showError('The task could not be saved.');
    return;
  }

  resetForm();
  render();
});

cancelButton.addEventListener('click', resetForm);

rows.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  let task;
  try {
    task = TaskStore.get(button.dataset.id);
  } catch {
    render();
    return;
  }
  // The task may have been deleted in another tab.
  if (!task) {
    render();
    return;
  }

  const actions = { View: viewTask, Edit: editTask, Delete: deleteTask };
  actions[button.dataset.action](task);
});

render();
