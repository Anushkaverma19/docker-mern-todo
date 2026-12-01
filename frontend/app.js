/* ══════════════════════════════════════════════
   TodoFlow — Frontend JavaScript
   Auto-switches between Local Docker & Render
   ══════════════════════════════════════════════ */

const isLocal =
  window.location.hostname === 'localhost' ||
  window.location.hostname === '127.0.0.1';

const API = isLocal
  ? 'http://localhost:5000/api'
  : 'https://docker-mern-todo.onrender.com/api';

// ── State ────────────────────────────────────────
let todos       = [];
let activeFilter = 'all';
let editingId    = null;

// ── DOM Refs ─────────────────────────────────────
const todoInput    = document.getElementById('todoInput');
const addBtn       = document.getElementById('addBtn');
const todoList     = document.getElementById('todoList');
const loadingState = document.getElementById('loadingState');
const emptyState   = document.getElementById('emptyState');
const statTotal    = document.getElementById('statTotal');
const statDone     = document.getElementById('statDone');
const statPending  = document.getElementById('statPending');
const apiStatus    = document.getElementById('apiStatus');
const statusLabel  = apiStatus.querySelector('.status-label');
const clearBtn     = document.getElementById('clearBtn');
const toastContainer = document.getElementById('toastContainer');

// ── API Helpers ───────────────────────────────────
async function apiFetch(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `HTTP ${res.status}`);
  }
  return res.json();
}

// ── Toast ─────────────────────────────────────────
function showToast(msg, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'toastOut 0.3s forwards';
    setTimeout(() => toast.remove(), 300);
  }, 2800);
}

// ── API Status Check ──────────────────────────────
async function checkApiStatus() {
  try {
    await apiFetch('/health');
    apiStatus.classList.remove('offline');
    apiStatus.classList.add('online');
    statusLabel.textContent = 'API online';
  } catch {
    apiStatus.classList.remove('online');
    apiStatus.classList.add('offline');
    statusLabel.textContent = 'API offline';
  }
}

// ── Fetch Todos ───────────────────────────────────
async function fetchTodos() {
  loadingState.classList.remove('hidden');
  emptyState.classList.add('hidden');
  clearRenderedTodos();
  try {
    const data = await apiFetch('/todos');
    todos = data.data;
    render();
  } catch (e) {
    showToast('Could not load todos — is the backend running?', 'error');
    loadingState.classList.add('hidden');
  }
}

// ── Stats ─────────────────────────────────────────
function updateStats() {
  const done    = todos.filter(t => t.completed).length;
  const pending = todos.length - done;
  animateCount(statTotal,   todos.length);
  animateCount(statDone,    done);
  animateCount(statPending, pending);
}

function animateCount(el, target) {
  const current = parseInt(el.textContent) || 0;
  if (current === target) return;
  const step = target > current ? 1 : -1;
  let val = current;
  const interval = setInterval(() => {
    val += step;
    el.textContent = val;
    if (val === target) clearInterval(interval);
  }, 30);
}

// ── Render ────────────────────────────────────────
function clearRenderedTodos() {
  // Remove todo items (not loading/empty states)
  Array.from(todoList.children).forEach(child => {
    if (!child.id) child.remove();
  });
}

function render() {
  loadingState.classList.add('hidden');
  clearRenderedTodos();
  updateStats();

  const filtered = todos.filter(t => {
    if (activeFilter === 'pending')   return !t.completed;
    if (activeFilter === 'completed') return  t.completed;
    return true;
  });

  if (filtered.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  }
  emptyState.classList.add('hidden');

  filtered.forEach(todo => {
    const item = buildTodoEl(todo);
    todoList.appendChild(item);
  });
}

// ── Build Todo Element ────────────────────────────
function buildTodoEl(todo) {
  const div = document.createElement('div');
  div.className = `todo-item${todo.completed ? ' completed' : ''}`;
  div.dataset.id = todo.id;

  const date = new Date(todo.createdAt).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' });

  div.innerHTML = `
    <button class="todo-check${todo.completed ? ' checked' : ''}" title="Toggle complete" aria-label="Toggle"></button>
    <div class="todo-text-wrap">
      <span class="todo-text">${escHtml(todo.text)}</span>
      <span class="todo-date">${date}</span>
    </div>
    <div class="todo-actions">
      <button class="action-btn edit-btn" title="Edit">✏️</button>
      <button class="action-btn danger delete-btn" title="Delete">🗑</button>
    </div>
  `;

  div.querySelector('.todo-check').addEventListener('click', () => toggleTodo(todo.id, !todo.completed));
  div.querySelector('.edit-btn').addEventListener('click',   () => startEdit(todo.id, div));
  div.querySelector('.delete-btn').addEventListener('click', () => deleteTodo(todo.id, div));

  return div;
}

function escHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ── Add Todo ──────────────────────────────────────
async function addTodo() {
  const text = todoInput.value.trim();
  if (!text) { todoInput.focus(); return; }

  addBtn.disabled = true;
  try {
    const data = await apiFetch('/todos', { method: 'POST', body: JSON.stringify({ text }) });
    todos.unshift(data.data);
    todoInput.value = '';
    render();
    showToast('Task added! ✦');
  } catch (e) {
    showToast(e.message, 'error');
  } finally {
    addBtn.disabled = false;
    todoInput.focus();
  }
}

// ── Toggle ────────────────────────────────────────
async function toggleTodo(id, completed) {
  try {
    const data = await apiFetch(`/todos/${id}`, { method: 'PUT', body: JSON.stringify({ completed }) });
    const idx = todos.findIndex(t => t.id === id);
    if (idx > -1) todos[idx] = data.data;
    render();
    showToast(completed ? 'Marked as done ✓' : 'Marked as pending');
  } catch (e) {
    showToast(e.message, 'error');
  }
}

// ── Edit ──────────────────────────────────────────
function startEdit(id, div) {
  if (editingId !== null) cancelEdit();
  editingId = id;

  const textEl  = div.querySelector('.todo-text');
  const dateEl  = div.querySelector('.todo-date');
  const wrap    = div.querySelector('.todo-text-wrap');
  const actions = div.querySelector('.todo-actions');
  const origText = todos.find(t => t.id === id).text;

  textEl.classList.add('hidden');
  dateEl.classList.add('hidden');

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'todo-edit-input';
  input.value = origText;
  input.id = `edit-${id}`;
  wrap.appendChild(input);
  input.focus();
  input.select();

  actions.innerHTML = `
    <button class="action-btn save" title="Save">💾</button>
    <button class="action-btn danger" title="Cancel">✕</button>
  `;
  actions.children[0].addEventListener('click', () => saveEdit(id, div, input));
  actions.children[1].addEventListener('click', () => { editingId = null; render(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') saveEdit(id, div, input);
    if (e.key === 'Escape') { editingId = null; render(); }
  });
}

function cancelEdit() { editingId = null; }

async function saveEdit(id, div, input) {
  const text = input.value.trim();
  if (!text) return;
  try {
    const data = await apiFetch(`/todos/${id}`, { method: 'PUT', body: JSON.stringify({ text }) });
    const idx = todos.findIndex(t => t.id === id);
    if (idx > -1) todos[idx] = data.data;
    editingId = null;
    render();
    showToast('Task updated ✦');
  } catch (e) {
    showToast(e.message, 'error');
  }
}

// ── Delete ────────────────────────────────────────
async function deleteTodo(id, div) {
  div.classList.add('removing');
  await new Promise(r => setTimeout(r, 300));
  try {
    await apiFetch(`/todos/${id}`, { method: 'DELETE' });
    todos = todos.filter(t => t.id !== id);
    render();
    showToast('Task deleted');
  } catch (e) {
    div.classList.remove('removing');
    showToast(e.message, 'error');
  }
}

// ── Clear Completed ───────────────────────────────
async function clearCompleted() {
  const hasCompleted = todos.some(t => t.completed);
  if (!hasCompleted) { showToast('No completed tasks to clear', 'error'); return; }
  try {
    await apiFetch('/todos/clear/completed', { method: 'DELETE' });
    todos = todos.filter(t => !t.completed);
    render();
    showToast('Cleared completed tasks 🗑');
  } catch (e) {
    showToast(e.message, 'error');
  }
}

// ── Filters ───────────────────────────────────────
document.querySelectorAll('.filter-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.dataset.filter;
    render();
  });
});

// ── Event Listeners ───────────────────────────────
addBtn.addEventListener('click', addTodo);
todoInput.addEventListener('keydown', e => { if (e.key === 'Enter') addTodo(); });
clearBtn.addEventListener('click', clearCompleted);

// ── Init ──────────────────────────────────────────
(async () => {
  await checkApiStatus();
  await fetchTodos();
  // Recheck status every 30s
  setInterval(checkApiStatus, 30_000);
})();
