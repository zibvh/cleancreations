document.addEventListener('partials-ready', () => {
  if (!window.__currentUser) {
    document.getElementById('login-required').style.display = 'block';
    return;
  }
  document.getElementById('account-wrap').style.display = 'block';
  loadOrders();
  loadSubscriptions();
  fillProfile();

  document.querySelectorAll('.account-tab').forEach((tab) =>
    tab.addEventListener('click', () => {
      document.querySelectorAll('.account-tab').forEach((t) => t.classList.toggle('active', t === tab));
      document.querySelectorAll('.account-panel').forEach((p) => p.classList.toggle('active', p.id === `panel-${tab.dataset.tab}`));
    })
  );

  document.getElementById('profile-form').addEventListener('submit', saveProfile);
});

async function loadOrders() {
  const el = document.getElementById('orders-list');
  try {
    const orders = await fetchJSON('/api/orders/mine');
    if (orders.length === 0) {
      el.innerHTML = `<div class="empty-state"><p>No orders yet.</p><a href="/menu" class="btn">Browse the Menu</a></div>`;
      return;
    }
    el.innerHTML = orders
      .map(
        (o) => `
      <div class="card" style="margin-bottom:1rem;"><div class="card-body">
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:0.5rem;">
          <div><strong>${new Date(o.createdAt).toLocaleDateString()}</strong> · ${o.fulfillment}</div>
          <span class="status-pill ${o.status}">${o.status}</span>
        </div>
        <div style="margin-top:0.5rem;">
          ${o.items.map((i) => `<div class="hint">${i.quantity} × ${escapeHtml(i.name)} (${escapeHtml(i.sizeLabel)})</div>`).join('')}
        </div>
        <div style="font-weight:700; margin-top:0.5rem;">${money(o.total)}</div>
      </div></div>`
      )
      .join('');
  } catch (err) {
    el.innerHTML = '<p>Could not load your orders.</p>';
  }
}

async function loadSubscriptions() {
  const el = document.getElementById('subs-list');
  try {
    const subs = await fetchJSON('/api/subscriptions/mine');
    if (subs.length === 0) {
      el.innerHTML = `<div class="empty-state"><p>No active subscriptions.</p></div>`;
      return;
    }
    el.innerHTML = subs
      .map(
        (s) => `
      <div class="card" style="margin-bottom:1rem;"><div class="card-body">
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:0.5rem;">
          <strong>${escapeHtml(s.planName)}</strong>
          <span class="status-pill ${s.status}">${s.status}</span>
        </div>
        <div class="hint" style="margin:0.4rem 0;">${money(s.pricePerWeek)} / week · started ${new Date(s.startDate).toLocaleDateString()}</div>
        <div>${s.selectedMeals.map((m) => `<div class="hint">${escapeHtml(m.name)} (${escapeHtml(m.sizeLabel)})</div>`).join('')}</div>
        <div style="margin-top:0.75rem; display:flex; gap:0.5rem;">
          ${
            s.status === 'active'
              ? `<button class="small-btn" data-sub-action="paused" data-sub-id="${s._id}">Pause</button>`
              : s.status === 'paused'
              ? `<button class="small-btn" data-sub-action="active" data-sub-id="${s._id}">Resume</button>`
              : ''
          }
          ${
            s.status !== 'cancelled'
              ? `<button class="small-btn danger" data-sub-action="cancelled" data-sub-id="${s._id}">Cancel</button>`
              : ''
          }
        </div>
      </div></div>`
      )
      .join('');

    el.querySelectorAll('[data-sub-action]').forEach((btn) =>
      btn.addEventListener('click', async () => {
        await fetchJSON(`/api/subscriptions/mine/${btn.dataset.subId}`, {
          method: 'PUT',
          body: JSON.stringify({ status: btn.dataset.subAction }),
        });
        loadSubscriptions();
      })
    );
  } catch (err) {
    el.innerHTML = '<p>Could not load your subscriptions.</p>';
  }
}

function fillProfile() {
  const u = window.__currentUser;
  document.getElementById('p-name').value = u.name || '';
  document.getElementById('p-phone').value = u.phone || '';
  document.getElementById('p-line1').value = u.address?.line1 || '';
  document.getElementById('p-city').value = u.address?.city || '';
  document.getElementById('p-state').value = u.address?.state || '';
  document.getElementById('p-zip').value = u.address?.zip || '';
}

async function saveProfile(e) {
  e.preventDefault();
  const status = document.getElementById('profile-status');
  try {
    await fetchJSON('/api/auth/me', {
      method: 'PUT',
      body: JSON.stringify({
        name: document.getElementById('p-name').value.trim(),
        phone: document.getElementById('p-phone').value.trim(),
        address: {
          line1: document.getElementById('p-line1').value.trim(),
          city: document.getElementById('p-city').value.trim(),
          state: document.getElementById('p-state').value.trim(),
          zip: document.getElementById('p-zip').value.trim(),
        },
      }),
    });
    status.className = 'form-status success';
    status.textContent = 'Profile saved.';
  } catch (err) {
    status.className = 'form-status error';
    status.textContent = err.message;
  }
}
