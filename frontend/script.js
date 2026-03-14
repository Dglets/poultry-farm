// ===== API BASE URL =====
// Set window.API_BASE in a config script, or falls back to relative path (local dev)
const API_BASE = window.API_BASE || '';

// ===== API HELPER =====
const api = {
  async get(url) {
    const r = await fetch(API_BASE + url);
    if (!r.ok) throw new Error((await r.json()).error || 'Request failed');
    return r.json();
  },
  async post(url, data) {
    const r = await fetch(API_BASE + url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!r.ok) throw new Error((await r.json()).error || 'Request failed');
    return r.json();
  },
  async del(url) {
    const r = await fetch(API_BASE + url, { method: 'DELETE' });
    if (!r.ok) throw new Error((await r.json()).error || 'Request failed');
    return r.json();
  },
  async put(url, data = {}) {
    const r = await fetch(API_BASE + url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!r.ok) throw new Error((await r.json()).error || 'Request failed');
    return r.json();
  }
};

// ===== TOAST =====
function toast(msg, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.textContent = msg;
  container.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

// ===== FORMAT HELPERS =====
function fmt(n) {
  return Number(n || 0).toLocaleString('en-NG', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function fmtMoney(n) {
  return '₦' + fmt(n);
}

function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

// ===== ACTIVE NAV =====
function setActiveNav() {
  const page = location.pathname.split('/').pop() || 'dashboard.html';
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.getAttribute('href') === page);
  });
}

// ===== MODAL HELPERS =====
function openModal(id) {
  document.getElementById(id).classList.add('open');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

// ===== TABS =====
function initTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const group = btn.closest('[data-tabs]') || btn.parentElement.parentElement;
      const target = btn.dataset.tab;
      group.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      group.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      const panel = group.querySelector(`[data-panel="${target}"]`);
      if (panel) panel.classList.add('active');
    });
  });
}

// ===== CONFIRM DELETE =====
async function confirmDelete(msg, onConfirm) {
  if (confirm(msg)) await onConfirm();
}

// ===== BATCH SELECT POPULATE =====
async function populateBatchSelect(selectId, filter = 'all') {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  try {
    const url = filter === 'active' ? '/api/batches/active' : '/api/batches';
    const batches = await api.get(url);
    sel.innerHTML = '<option value="">-- Select Batch --</option>' +
      batches.map(b => `<option value="${b.id}">${b.name} (${b.status})</option>`).join('');
  } catch (e) {
    console.error(e);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  setActiveNav();
  initTabs();
});
