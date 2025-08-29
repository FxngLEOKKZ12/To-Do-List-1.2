// --- Minimal Note App by Copilot ---

// --- Core ---
const LS_KEY = 'minimalnote.notes';

let notes = loadNotes();
let editingIdx = null;
let searchText = '';

// --- DOM ---
const pinnedEl = document.getElementById('pinned-notes');
const allEl = document.getElementById('all-notes');
const addBtn = document.getElementById('add-note');
const modalBg = document.getElementById('modal-bg');
const modal = document.getElementById('modal');
const titleInput = document.getElementById('note-title');
const contentInput = document.getElementById('note-content');
const saveBtn = document.getElementById('save-note');
const cancelBtn = document.getElementById('cancel-note');
const searchInput = document.getElementById('search');
const themeToggle = document.getElementById('theme-toggle');
const htmlRoot = document.documentElement;

// --- Render ---
function renderNotes() {
  const filtered = notes.filter(
    n =>
      n.title.toLowerCase().includes(searchText) ||
      n.content.toLowerCase().includes(searchText)
  );
  // Pinned
  pinnedEl.innerHTML = '';
  filtered
    .map((n, i) => ({ ...n, idx: i }))
    .filter(n => n.pinned)
    .forEach(note => pinnedEl.appendChild(noteCard(note)));
  // All
  allEl.innerHTML = '';
  filtered
    .map((n, i) => ({ ...n, idx: i }))
    .filter(n => !n.pinned)
    .forEach(note => allEl.appendChild(noteCard(note)));
}

// --- Note Card ---
function noteCard(note) {
  const card = document.createElement('div');
  card.className = 'note-card';
  if (note.pinned) card.style.borderColor = 'var(--accent)';
  // Actions
  const actions = document.createElement('div');
  actions.className = 'note-actions';
  // Pin/Unpin
  const pinBtn = document.createElement('button');
  pinBtn.title = note.pinned ? 'Unpin' : 'Pin';
  pinBtn.innerHTML = note.pinned ? '📌' : '📍';
  pinBtn.onclick = e => {
    notes[note.idx].pinned = !note.pinned;
    saveNotes();
    renderNotes();
  };
  actions.appendChild(pinBtn);
  // Edit
  const editBtn = document.createElement('button');
  editBtn.title = 'Edit';
  editBtn.innerHTML = '✏️';
  editBtn.onclick = () => openModal(note.idx);
  actions.appendChild(editBtn);
  // Delete
  const delBtn = document.createElement('button');
  delBtn.title = 'Delete';
  delBtn.innerHTML = '🗑️';
  delBtn.onclick = () => {
    if (confirm('ลบโน้ตนี้จริงหรือไม่?')) {
      notes.splice(note.idx, 1);
      saveNotes();
      renderNotes();
    }
  };
  actions.appendChild(delBtn);

  card.appendChild(actions);
  // Title
  const tit = document.createElement('div');
  tit.className = 'note-title';
  tit.textContent = note.title || '(ไม่มีหัวข้อ)';
  card.appendChild(tit);
  // Content
  const ct = document.createElement('div');
  ct.className = 'note-content';
  ct.textContent =
    note.content.length > 0
      ? note.content.length > 160
        ? note.content.slice(0, 160) + '...'
        : note.content
      : '(ไม่มีรายละเอียด)';
  card.appendChild(ct);
  // Meta
  const meta = document.createElement('div');
  meta.className = 'note-meta';
  meta.innerHTML =
    `<span>${formatDate(note.updated || note.created)}</span>` +
    (note.pinned ? `<span>📌</span>` : '');
  card.appendChild(meta);

  return card;
}

// --- Modal ---
function openModal(idx = null) {
  editingIdx = idx;
  if (idx != null) {
    titleInput.value = notes[idx].title;
    contentInput.value = notes[idx].content;
  } else {
    titleInput.value = '';
    contentInput.value = '';
  }
  modalBg.classList.remove('hidden');
  titleInput.focus();
}
function closeModal() {
  editingIdx = null;
  modalBg.classList.add('hidden');
  titleInput.value = '';
  contentInput.value = '';
}
saveBtn.onclick = () => {
  const title = titleInput.value.trim();
  const content = contentInput.value.trim();
  if (!title && !content) return;
  if (editingIdx != null) {
    notes[editingIdx].title = title;
    notes[editingIdx].content = content;
    notes[editingIdx].updated = Date.now();
  } else {
    notes.unshift({
      title,
      content,
      created: Date.now(),
      updated: Date.now(),
      pinned: false,
    });
  }
  saveNotes();
  renderNotes();
  closeModal();
};
cancelBtn.onclick = closeModal;
modalBg.onclick = e => {
  if (e.target === modalBg) closeModal();
};

// --- Add Note ---
addBtn.onclick = () => openModal();

// --- Search ---
searchInput.oninput = e => {
  searchText = searchInput.value.trim().toLowerCase();
  renderNotes();
};

// --- Theme (Dark/Light) ---
function isDark() {
  return (
    localStorage.getItem('minimalnote.theme') === 'dark' ||
    (window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches)
  );
}
function setTheme(dark) {
  htmlRoot.setAttribute('data-theme', dark ? 'dark' : 'light');
  themeToggle.textContent = dark ? '☀️' : '🌙';
  localStorage.setItem('minimalnote.theme', dark ? 'dark' : 'light');
}
themeToggle.onclick = () => {
  setTheme(!(htmlRoot.getAttribute('data-theme') === 'dark'));
};
// Init theme
setTheme(isDark());

// --- Storage ---
function saveNotes() {
  localStorage.setItem(LS_KEY, JSON.stringify(notes));
}
function loadNotes() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) || '[]');
  } catch {
    return [];
  }
}

// --- Date Format ---
function formatDate(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  return (
    ('0' + d.getDate()).slice(-2) +
    '/' +
    ('0' + (d.getMonth() + 1)).slice(-2) +
    '/' +
    d.getFullYear().toString().slice(-2) +
    ' ' +
    ('0' + d.getHours()).slice(-2) +
    ':' +
    ('0' + d.getMinutes()).slice(-2)
  );
}

// --- Keyboard shortcuts ---
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
  if (e.key === 'n' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    openModal();
  }
});

// --- PWA register service worker ---
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () =>
    navigator.serviceWorker.register('service-worker.js')
  );
}

// --- Initial Render ---
renderNotes();