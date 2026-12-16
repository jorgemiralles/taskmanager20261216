# Task Manager: Technical Specification

Source: [`taskadmin.feature`](taskadmin.feature)

## 1. Scope

A single-page static web app to create, view, update and delete tasks.

- HTML, CSS and vanilla JavaScript only: no frameworks, libraries or build step.
- Data is stored in the browser with `localStorage`.
- Runs by opening `index.html` directly or from any static file server.

Out of scope: automated testing, backend, authentication, multi-device sync,
search, filtering and pagination.

## 2. File structure

```
index.html      markup
css/styles.css  styles
js/storage.js   localStorage access
js/app.js       UI rendering and event handling
```

Load `storage.js` then `app.js` as classic scripts with `defer`. ES modules are
not used because browsers block them on `file://`.

## 3. Data model

| Field         | Type   | Rules                                             |
|---------------|--------|---------------------------------------------------|
| `id`          | string | Generated on creation, unique, never changes      |
| `title`       | string | Required, trimmed, 1 to 100 characters            |
| `date`        | string | Required, `YYYY-MM-DD`                            |
| `description` | string | Optional, trimmed, up to 500 characters           |
| `status`      | string | `Pending` (default), `In Progress` or `Done`      |

Generate `id` with `Date.now().toString(36) + Math.random().toString(36).slice(2)`.
Titles need not be unique: the app identifies tasks by `id`.

## 4. Storage

Key: `taskmanager.tasks`. Value: a JSON array of tasks.

```json
[
  {
    "id": "m5x1a2k9q3",
    "title": "Prepare monthly report",
    "date": "2026-12-18",
    "description": "Summarize November's progress",
    "status": "Pending"
  }
]
```

`storage.js` exposes a global `TaskStore`:

| Function           | Behavior                                          |
|--------------------|---------------------------------------------------|
| `getAll()`         | Returns all tasks, or `[]` if none are stored     |
| `get(id)`          | Returns one task, or `null`                       |
| `create(data)`     | Adds a task with a new `id` and returns it        |
| `update(id, data)` | Replaces the fields of a task, keeping its `id`   |
| `remove(id)`       | Deletes a task                                    |

Error handling:

- If the stored value cannot be read or is not a JSON array, show an error and
  disable changes, so the existing data is not overwritten.
- If a write fails (quota exceeded or storage blocked), show an error and keep
  the form contents.

## 5. User interface

One page with three areas:

1. **Task form**, used for both create and edit: title, date (`<input type="date">`),
   description (`<textarea>`), status (`<select>`), a Save button and a Cancel
   button (edit mode only).
2. **Task list**, a table with title, date, status and View, Edit and Delete
   actions. Sorted by date, earliest first. Shows "No tasks yet" when empty.
3. **Task details**, a `<dialog>` showing all four fields, with a Close button.

## 6. Behavior

| Scenario | Flow |
|----------|------|
| Create | Fill in the form and Save. The task is stored, the list is redrawn and the form is reset. |
| View   | Select View. The details dialog opens with the task's title, date, description and status. |
| Update | Select Edit. The form is filled with the task. Save stores the changes and returns to create mode; Cancel discards them. |
| Delete | Select Delete and confirm with `window.confirm`. The task is removed and the list is redrawn. If it was being edited, the form is reset. |

Validation runs on submit. Invalid fields get a message next to them and nothing
is saved. A title containing only spaces counts as empty.

## 7. Presentation and accessibility

- Semantic HTML, a `<label>` for every control and full keyboard operation.
- Responsive single column; below 600px, table rows stack as cards.
- Status is shown as text, not by color alone.
- Render user input with `textContent`, never `innerHTML`.
- Target current versions of Chrome, Edge, Firefox and Safari.

## 8. Acceptance criteria

The four scenarios in `taskadmin.feature` work when performed by hand, and tasks
are still there after reloading the page.
