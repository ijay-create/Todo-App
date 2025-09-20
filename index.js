// Simple Todo app with localStorage persistence
const lsKey = 'patch_todos_v1';

let todos = JSON.parse(localStorage.getItem(lsKey) || '[]');

const $ = s => document.querySelector(s);
const $all = s => document.querySelectorAll(s);

const todoInput = $('#todo-input');
const addBtn = $('#add-btn');
const todoList = $('#todo-list');
const countSpan = $('#count');
const clearBtn = $('#clear-completed');
const filterBtns = [...$all('.filter-btn')];
let activeFilter = 'all';

const save = () => {
  localStorage.setItem(lsKey, JSON.stringify(todos));
  render();
};

const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

const addTodo = (text) => {
  const t = {
    id: uid(),
    text: text.trim(),
    createdAt: new Date().toISOString(),
    done: false
  };
  todos.unshift(t);
  save();
};

const toggleTodo = (id) => {
  todos = todos.map(t => t.id === id ? { ...t, done: !t.done } : t);
  save();
};

const removeTodo = (id) => {
  todos = todos.filter(t => t.id !== id);
  save();
};

const clearCompleted = () => {
  todos = todos.filter(t => !t.done);
  save();
};

const editTodo = (id, newText) => {
  todos = todos.map(t => t.id === id ? { ...t, text: newText } : t);
  save();
};

const formatDate = (iso) => {
  const d = new Date(iso);
  return d.toLocaleString();
};

const setFilter = (f) => {
  activeFilter = f;
  filterBtns.forEach(b =>
    b.classList.toggle('active', b.dataset.filter === f)
  );
  render();
};

const filteredTodos = () => {
  if (activeFilter === 'active') return todos.filter(t => !t.done);
  if (activeFilter === 'completed') return todos.filter(t => t.done);
  return todos;
};

const render = () => {
  todoList.innerHTML = '';
  const list = filteredTodos();
  if (list.length === 0) {
    todoList.innerHTML = `<li style="opacity:.6;padding:12px;border-radius:8px;background:transparent;color:var(--muted)">No todos yet — add one above</li>`;
  } else {
    list.forEach(t => {
      const li = document.createElement('li');
      li.className = 'todo-item' + (t.done ? ' completed' : '');
      li.innerHTML = `
        <div class="checkbox" data-id="${t.id}" title="Toggle"></div>
        <div class="text">
          <span class="label">${escapeHtml(t.text)}</span>
          <div class="timestamp">${formatDate(t.createdAt)}</div>
        </div>
        <div class="actions">
          <button class="icon-btn edit" data-id="${t.id}" title="Edit">✏️</button>
          <button class="icon-btn delete" data-id="${t.id}" title="Delete">🗑️</button>
        </div>
      `;
      todoList.appendChild(li);
    });
  }

  const activeCount = todos.filter(t => !t.done).length;
  countSpan.textContent = `${activeCount} item${activeCount === 1 ? '' : 's'}`;
};

const escapeHtml = (str) =>
  String(str).replace(/[&<>"']/g, s => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;',
    '"': '&quot;', "'": '&#39;'
  })[s]);

// events
addBtn.addEventListener('click', () => {
  const val = todoInput.value;
  if (!val.trim()) return;
  addTodo(val);
  todoInput.value = '';
  todoInput.focus();
});

todoInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addBtn.click();
});

todoList.addEventListener('click', (e) => {
  const target = e.target;
  if (target.classList.contains('checkbox')) {
    toggleTodo(target.dataset.id);
  } else if (target.classList.contains('delete')) {
    if (confirm('Delete this todo?')) removeTodo(target.dataset.id);
  } else if (target.classList.contains('edit')) {
    const todo = todos.find(t => t.id === target.dataset.id);
    if (!todo) return;
    const newText = prompt('Edit todo', todo.text);
    if (newText !== null) {
      if (!newText.trim()) {
        alert('Todo cannot be empty.');
      } else editTodo(todo.id, newText);
    }
  }
});

clearBtn.addEventListener('click', () => {
  if (confirm('Remove all completed todos?')) clearCompleted();
});

filterBtns.forEach(b => {
  b.addEventListener('click', () => setFilter(b.dataset.filter));
});

// initial render
render();
