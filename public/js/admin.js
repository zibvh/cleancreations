document.addEventListener('DOMContentLoaded', () => {
  checkSession();

  document.getElementById('login-form').addEventListener('submit', handleLogin);
  document.getElementById('logout-btn').addEventListener('click', handleLogout);
  document.getElementById('content-form').addEventListener('submit', handleContentSave);
  document.getElementById('menu-add-form').addEventListener('submit', handleMenuAdd);
  document.getElementById('gallery-add-form').addEventListener('submit', handleGalleryAdd);

  document.querySelectorAll('.admin-tab').forEach((tab) => {
    tab.addEventListener('click', () => switchTab(tab.dataset.tab));
  });
});

async function checkSession() {
  const res = await fetch('/api/auth/me');
  if (res.ok) {
    showDashboard();
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const status = document.getElementById('login-status');
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed.');
    showDashboard();
  } catch (err) {
    status.className = 'form-status error';
    status.textContent = err.message;
  }
}

async function handleLogout() {
  await fetch('/api/auth/logout', { method: 'POST' });
  document.getElementById('admin-shell').style.display = 'none';
  document.getElementById('login-shell').style.display = 'block';
}

function showDashboard() {
  document.getElementById('login-shell').style.display = 'none';
  document.getElementById('admin-shell').style.display = 'block';
  loadContent();
  loadMenuAdmin();
  loadReservations();
  loadMessages();
}

function switchTab(tab) {
  document.querySelectorAll('.admin-tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === tab));
  document.querySelectorAll('.admin-panel').forEach((p) => p.classList.toggle('active', p.id === `panel-${tab}`));
}

/* ---------------- Site content ---------------- */
async function loadContent() {
  const res = await fetch('/api/content');
  const content = await res.json();
  const form = document.getElementById('content-form');
  ['restaurantName', 'tagline', 'heroImage', 'aboutTitle', 'aboutBody', 'aboutImage', 'address', 'phone', 'email'].forEach((field) => {
    if (form.elements[field]) form.elements[field].value = content[field] || '';
  });
  document.getElementById('c-hours').value = (content.hours || [])
    .map((h) => `${h.day} | ${h.time}`)
    .join('\n');
  window.__galleryCache = content.gallery || [];
  renderGalleryAdmin();
}

async function handleContentSave(e) {
  e.preventDefault();
  const status = document.getElementById('content-status');
  const form = e.target;

  const hours = document
    .getElementById('c-hours')
    .value.split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [day, time] = line.split('|').map((s) => s.trim());
      return { day, time: time || '' };
    });

  const payload = {
    restaurantName: form.restaurantName.value.trim(),
    tagline: form.tagline.value.trim(),
    heroImage: form.heroImage.value.trim(),
    aboutTitle: form.aboutTitle.value.trim(),
    aboutBody: form.aboutBody.value.trim(),
    aboutImage: form.aboutImage.value.trim(),
    address: form.address.value.trim(),
    phone: form.phone.value.trim(),
    email: form.email.value.trim(),
    hours,
  };

  try {
    const res = await fetch('/api/content', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Could not save.');
    status.className = 'form-status success';
    status.textContent = 'Saved. Changes are live on the site now.';
  } catch (err) {
    status.className = 'form-status error';
    status.textContent = err.message;
  }
}

/* ---------------- Menu ---------------- */
async function loadMenuAdmin() {
  const res = await fetch('/api/menu/all');
  if (!res.ok) return;
  const items = await res.json();
  const tbody = document.querySelector('#menu-table tbody');
  tbody.innerHTML = items
    .map(
      (item) => `
      <tr>
        <td>${escapeHtml(item.name)}</td>
        <td>${escapeHtml(item.category)}</td>
        <td>$${Number(item.price).toFixed(2)}</td>
        <td>${item.available ? 'Yes' : 'No'}</td>
        <td style="white-space:nowrap;">
          <button class="small-btn" data-toggle="${item._id}" data-available="${item.available}">${item.available ? 'Hide' : 'Show'}</button>
          <button class="small-btn danger" data-delete="${item._id}">Delete</button>
        </td>
      </tr>`
    )
    .join('');

  tbody.querySelectorAll('[data-toggle]').forEach((btn) =>
    btn.addEventListener('click', async () => {
      await fetch(`/api/menu/${btn.dataset.toggle}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ available: btn.dataset.available !== 'true' }),
      });
      loadMenuAdmin();
    })
  );
  tbody.querySelectorAll('[data-delete]').forEach((btn) =>
    btn.addEventListener('click', async () => {
      if (!confirm('Delete this menu item?')) return;
      await fetch(`/api/menu/${btn.dataset.delete}`, { method: 'DELETE' });
      loadMenuAdmin();
    })
  );
}

async function handleMenuAdd(e) {
  e.preventDefault();
  const form = e.target;
  const status = document.getElementById('menu-add-status');
  const payload = {
    name: form.name.value.trim(),
    description: form.description.value.trim(),
    price: parseFloat(form.price.value),
    category: form.category.value,
    tags: form.tags.value
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean),
  };
  try {
    const res = await fetch('/api/menu', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Could not add item.');
    status.className = 'form-status success';
    status.textContent = `Added "${payload.name}".`;
    form.reset();
    loadMenuAdmin();
  } catch (err) {
    status.className = 'form-status error';
    status.textContent = err.message;
  }
}

/* ---------------- Gallery ---------------- */
function renderGalleryAdmin() {
  const grid = document.getElementById('gallery-admin-grid');
  const gallery = window.__galleryCache || [];
  if (gallery.length === 0) {
    grid.innerHTML = '<p class="hint">No photos yet — add one above.</p>';
    return;
  }
  grid.innerHTML = gallery
    .map(
      (src, i) => `
      <div style="position:relative;">
        <img src="${src}" alt="Gallery photo">
        <button class="small-btn danger" data-remove-photo="${i}" style="position:absolute; top:6px; right:6px;">Remove</button>
      </div>`
    )
    .join('');
  grid.querySelectorAll('[data-remove-photo]').forEach((btn) =>
    btn.addEventListener('click', async () => {
      const idx = parseInt(btn.dataset.removePhoto, 10);
      window.__galleryCache.splice(idx, 1);
      await saveGallery();
    })
  );
}

async function handleGalleryAdd(e) {
  e.preventDefault();
  const form = e.target;
  const status = document.getElementById('gallery-add-status');
  const url = form.url.value.trim();
  if (!url) return;
  window.__galleryCache = window.__galleryCache || [];
  window.__galleryCache.push(url);
  form.reset();
  try {
    await saveGallery();
    status.className = 'form-status success';
    status.textContent = 'Photo added.';
  } catch (err) {
    status.className = 'form-status error';
    status.textContent = 'Could not add photo.';
  }
}

async function saveGallery() {
  await fetch('/api/content', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ gallery: window.__galleryCache }),
  });
  renderGalleryAdmin();
}

/* ---------------- Reservations ---------------- */
async function loadReservations() {
  const res = await fetch('/api/reservations');
  if (!res.ok) return;
  const reservations = await res.json();
  const tbody = document.querySelector('#reservations-table tbody');
  if (reservations.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7">No reservations yet.</td></tr>';
    return;
  }
  tbody.innerHTML = reservations
    .map(
      (r) => `
      <tr>
        <td>${escapeHtml(r.name)}</td>
        <td>${r.partySize}</td>
        <td>${r.date}</td>
        <td>${r.time}</td>
        <td>${escapeHtml(r.email)}<br>${escapeHtml(r.phone)}</td>
        <td>
          <select data-status="${r._id}">
            <option value="pending" ${r.status === 'pending' ? 'selected' : ''}>Pending</option>
            <option value="confirmed" ${r.status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
            <option value="cancelled" ${r.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
          </select>
        </td>
        <td><button class="small-btn danger" data-delete-res="${r._id}">Delete</button></td>
      </tr>`
    )
    .join('');

  tbody.querySelectorAll('[data-status]').forEach((sel) =>
    sel.addEventListener('change', async () => {
      await fetch(`/api/reservations/${sel.dataset.status}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: sel.value }),
      });
    })
  );
  tbody.querySelectorAll('[data-delete-res]').forEach((btn) =>
    btn.addEventListener('click', async () => {
      if (!confirm('Delete this reservation?')) return;
      await fetch(`/api/reservations/${btn.dataset.deleteRes}`, { method: 'DELETE' });
      loadReservations();
    })
  );
}

/* ---------------- Messages ---------------- */
async function loadMessages() {
  const res = await fetch('/api/messages');
  if (!res.ok) return;
  const messages = await res.json();
  const container = document.getElementById('messages-list');
  if (messages.length === 0) {
    container.innerHTML = '<p>No messages yet.</p>';
    return;
  }
  container.innerHTML = messages
    .map(
      (m) => `
      <div class="card" style="margin-bottom:1rem;">
        <div class="card-body">
          <div style="display:flex; justify-content:space-between; gap:1rem; flex-wrap:wrap;">
            <div>
              <strong>${escapeHtml(m.name)}</strong> — ${escapeHtml(m.email)}
              ${m.subject ? `<div class="hint">${escapeHtml(m.subject)}</div>` : ''}
            </div>
            <button class="small-btn danger" data-delete-msg="${m._id}">Delete</button>
          </div>
          <p style="margin-top:0.75rem;">${escapeHtml(m.message)}</p>
        </div>
      </div>`
    )
    .join('');

  container.querySelectorAll('[data-delete-msg]').forEach((btn) =>
    btn.addEventListener('click', async () => {
      await fetch(`/api/messages/${btn.dataset.deleteMsg}`, { method: 'DELETE' });
      loadMessages();
    })
  );
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str || '';
  return div.innerHTML;
}
