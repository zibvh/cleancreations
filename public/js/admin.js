document.addEventListener('partials-ready', () => {
  checkAdminSession();

  document.getElementById('login-form').addEventListener('submit', handleLogin);
  document.getElementById('meal-add-form').addEventListener('submit', handleMealAdd);
  document.getElementById('blog-add-form').addEventListener('submit', handleBlogAdd);
  document.getElementById('plan-add-form').addEventListener('submit', handlePlanAdd);
  document.getElementById('add-size-row').addEventListener('click', () => addSizeRow());
  addSizeRow(); // start with one size row

  document.querySelectorAll('.admin-tab').forEach((tab) =>
    tab.addEventListener('click', () => {
      document.querySelectorAll('.admin-tab').forEach((t) => t.classList.toggle('active', t === tab));
      document.querySelectorAll('.admin-panel').forEach((p) => p.classList.toggle('active', p.id === `panel-${tab.dataset.tab}`));
    })
  );
});

function checkAdminSession() {
  if (window.__currentUser && window.__currentUser.role === 'admin') {
    showAdmin();
  } else if (window.__currentUser) {
    document.getElementById('login-shell').style.display = 'none';
    document.getElementById('not-admin-shell').style.display = 'block';
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const status = document.getElementById('login-status');
  try {
    const user = await fetchJSON('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: document.getElementById('login-email').value.trim(),
        password: document.getElementById('login-password').value,
      }),
    });
    window.__currentUser = user;
    if (user.role !== 'admin') {
      document.getElementById('login-shell').style.display = 'none';
      document.getElementById('not-admin-shell').style.display = 'block';
      return;
    }
    showAdmin();
  } catch (err) {
    status.className = 'form-status error';
    status.textContent = err.message;
  }
}

function showAdmin() {
  document.getElementById('login-shell').style.display = 'none';
  document.getElementById('not-admin-shell').style.display = 'none';
  document.getElementById('admin-shell').style.display = 'block';
  loadMeals();
  loadBlog();
  loadOrders();
  loadSubs();
  loadPlans();
}

/* ---------------- Meal sizes builder ---------------- */
function addSizeRow() {
  const wrap = document.getElementById('size-rows');
  const row = document.createElement('div');
  row.className = 'form-row-2';
  row.style.cssText = 'grid-template-columns: repeat(5,1fr); gap:0.5rem; align-items:end; margin-bottom:0.5rem;';
  row.innerHTML = `
    <div class="field-group" style="margin-bottom:0;"><label>Label</label><input class="size-label" placeholder="Regular" required></div>
    <div class="field-group" style="margin-bottom:0;"><label>Price ($)</label><input class="size-price" type="number" step="0.01" min="0" required></div>
    <div class="field-group" style="margin-bottom:0;"><label>Calories</label><input class="size-cal" type="number" min="0" required></div>
    <div class="field-group" style="margin-bottom:0;"><label>Protein/Carbs/Fat (g)</label>
      <div style="display:flex; gap:0.3rem;">
        <input class="size-protein" type="number" min="0" placeholder="P">
        <input class="size-carbs" type="number" min="0" placeholder="C">
        <input class="size-fat" type="number" min="0" placeholder="F">
      </div>
    </div>
    <button type="button" class="small-btn danger" data-remove-size>Remove</button>`;
  row.querySelector('[data-remove-size]').addEventListener('click', () => row.remove());
  wrap.appendChild(row);
}

function collectSizes() {
  return [...document.querySelectorAll('#size-rows > div')].map((row) => ({
    label: row.querySelector('.size-label').value.trim(),
    price: parseFloat(row.querySelector('.size-price').value),
    calories: parseInt(row.querySelector('.size-cal').value, 10),
    protein: parseFloat(row.querySelector('.size-protein').value) || 0,
    carbs: parseFloat(row.querySelector('.size-carbs').value) || 0,
    fat: parseFloat(row.querySelector('.size-fat').value) || 0,
  }));
}

function csvToArray(str) {
  return (str || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/* ---------------- Meals ---------------- */
async function handleMealAdd(e) {
  e.preventDefault();
  const form = e.target;
  const status = document.getElementById('meal-add-status');
  const sizes = collectSizes();

  if (sizes.length === 0 || sizes.some((s) => !s.label || isNaN(s.price) || isNaN(s.calories))) {
    status.className = 'form-status error';
    status.textContent = 'Please fill in at least one complete size (label, price, calories).';
    return;
  }

  const payload = {
    name: form.name.value.trim(),
    description: form.description.value.trim(),
    category: form.category.value,
    menuType: form.menuType.value,
    subscriptionEligible: form.subscriptionEligible.checked,
    images: csvToArray(form.images.value),
    allergens: csvToArray(form.allergens.value).map((a) => a.toLowerCase()),
    ingredients: csvToArray(form.ingredients.value),
    tags: csvToArray(form.tags.value).map((t) => t.toLowerCase()),
    sizes,
  };

  try {
    await fetchJSON('/api/meals', { method: 'POST', body: JSON.stringify(payload) });
    status.className = 'form-status success';
    status.textContent = `Added "${payload.name}".`;
    form.reset();
    document.getElementById('size-rows').innerHTML = '';
    addSizeRow();
    loadMeals();
  } catch (err) {
    status.className = 'form-status error';
    status.textContent = err.message;
  }
}

async function loadMeals() {
  try {
    const meals = await fetchJSON('/api/meals/all');
    const tbody = document.querySelector('#meals-table tbody');
    tbody.innerHTML = meals
      .map(
        (m) => `
      <tr>
        <td>${escapeHtml(m.name)}</td>
        <td>${escapeHtml(m.category)}</td>
        <td>${m.menuType}</td>
        <td>${m.available ? 'Yes' : 'No'}</td>
        <td style="white-space:nowrap;">
          <button class="small-btn" data-toggle-meal="${m._id}" data-available="${m.available}">${m.available ? 'Hide' : 'Show'}</button>
          <button class="small-btn danger" data-delete-meal="${m._id}">Delete</button>
        </td>
      </tr>`
      )
      .join('');

    tbody.querySelectorAll('[data-toggle-meal]').forEach((btn) =>
      btn.addEventListener('click', async () => {
        await fetchJSON(`/api/meals/${btn.dataset.toggleMeal}`, {
          method: 'PUT',
          body: JSON.stringify({ available: btn.dataset.available !== 'true' }),
        });
        loadMeals();
      })
    );
    tbody.querySelectorAll('[data-delete-meal]').forEach((btn) =>
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this meal?')) return;
        await fetchJSON(`/api/meals/${btn.dataset.deleteMeal}`, { method: 'DELETE' });
        loadMeals();
      })
    );
  } catch (err) {
    console.error(err);
  }
}

/* ---------------- Blog ---------------- */
async function handleBlogAdd(e) {
  e.preventDefault();
  const form = e.target;
  const status = document.getElementById('blog-add-status');
  try {
    await fetchJSON('/api/blog', {
      method: 'POST',
      body: JSON.stringify({
        title: form.title.value.trim(),
        excerpt: form.excerpt.value.trim(),
        coverImage: form.coverImage.value.trim(),
        body: form.body.value.trim(),
      }),
    });
    status.className = 'form-status success';
    status.textContent = 'Post published.';
    form.reset();
    loadBlog();
  } catch (err) {
    status.className = 'form-status error';
    status.textContent = err.message;
  }
}

async function loadBlog() {
  try {
    const posts = await fetchJSON('/api/blog/all');
    const tbody = document.querySelector('#blog-table tbody');
    tbody.innerHTML = posts
      .map(
        (p) => `
      <tr>
        <td>${escapeHtml(p.title)}</td>
        <td>${p.published ? 'Yes' : 'No'}</td>
        <td style="white-space:nowrap;">
          <button class="small-btn" data-toggle-post="${p._id}" data-published="${p.published}">${p.published ? 'Unpublish' : 'Publish'}</button>
          <button class="small-btn danger" data-delete-post="${p._id}">Delete</button>
        </td>
      </tr>`
      )
      .join('');

    tbody.querySelectorAll('[data-toggle-post]').forEach((btn) =>
      btn.addEventListener('click', async () => {
        await fetchJSON(`/api/blog/${btn.dataset.togglePost}`, {
          method: 'PUT',
          body: JSON.stringify({ published: btn.dataset.published !== 'true' }),
        });
        loadBlog();
      })
    );
    tbody.querySelectorAll('[data-delete-post]').forEach((btn) =>
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this post?')) return;
        await fetchJSON(`/api/blog/${btn.dataset.deletePost}`, { method: 'DELETE' });
        loadBlog();
      })
    );
  } catch (err) {
    console.error(err);
  }
}

/* ---------------- Orders ---------------- */
async function loadOrders() {
  try {
    const orders = await fetchJSON('/api/orders');
    const tbody = document.querySelector('#orders-table tbody');
    if (orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5">No orders yet.</td></tr>';
      return;
    }
    tbody.innerHTML = orders
      .map(
        (o) => `
      <tr>
        <td>${escapeHtml(o.user?.name || 'Unknown')}<br><span class="hint">${escapeHtml(o.user?.email || '')}</span></td>
        <td>${o.items.map((i) => `${i.quantity}× ${escapeHtml(i.name)}`).join('<br>')}</td>
        <td>${o.fulfillment}</td>
        <td>${money(o.total)}</td>
        <td>
          <select data-order-status="${o._id}">
            ${['received', 'preparing', 'ready', 'completed', 'cancelled']
              .map((s) => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s}</option>`)
              .join('')}
          </select>
        </td>
      </tr>`
      )
      .join('');

    tbody.querySelectorAll('[data-order-status]').forEach((sel) =>
      sel.addEventListener('change', async () => {
        await fetchJSON(`/api/orders/${sel.dataset.orderStatus}`, {
          method: 'PUT',
          body: JSON.stringify({ status: sel.value }),
        });
      })
    );
  } catch (err) {
    console.error(err);
  }
}

/* ---------------- Subscriptions ---------------- */
async function loadSubs() {
  try {
    const subs = await fetchJSON('/api/subscriptions');
    const tbody = document.querySelector('#subs-table tbody');
    if (subs.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4">No subscriptions yet.</td></tr>';
      return;
    }
    tbody.innerHTML = subs
      .map(
        (s) => `
      <tr>
        <td>${escapeHtml(s.user?.name || 'Unknown')}<br><span class="hint">${escapeHtml(s.user?.email || '')}</span></td>
        <td>${escapeHtml(s.planName)}</td>
        <td>${s.selectedMeals.map((m) => escapeHtml(m.name)).join(', ')}</td>
        <td><span class="status-pill ${s.status}">${s.status}</span></td>
      </tr>`
      )
      .join('');
  } catch (err) {
    console.error(err);
  }
}

/* ---------------- Plans ---------------- */
async function handlePlanAdd(e) {
  e.preventDefault();
  const form = e.target;
  const status = document.getElementById('plan-add-status');
  try {
    await fetchJSON('/api/plans', {
      method: 'POST',
      body: JSON.stringify({
        name: form.name.value.trim(),
        mealsPerWeek: parseInt(form.mealsPerWeek.value, 10),
        pricePerWeek: parseFloat(form.pricePerWeek.value),
        description: form.description.value.trim(),
      }),
    });
    status.className = 'form-status success';
    status.textContent = 'Plan added.';
    form.reset();
    loadPlans();
  } catch (err) {
    status.className = 'form-status error';
    status.textContent = err.message;
  }
}

async function loadPlans() {
  try {
    const plans = await fetchJSON('/api/plans/all');
    const tbody = document.querySelector('#plans-table tbody');
    tbody.innerHTML = plans
      .map(
        (p) => `
      <tr>
        <td>${escapeHtml(p.name)}</td>
        <td>${p.mealsPerWeek}</td>
        <td>${money(p.pricePerWeek)}</td>
        <td><button class="small-btn danger" data-delete-plan="${p._id}">Delete</button></td>
      </tr>`
      )
      .join('');
    tbody.querySelectorAll('[data-delete-plan]').forEach((btn) =>
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this plan?')) return;
        await fetchJSON(`/api/plans/${btn.dataset.deletePlan}`, { method: 'DELETE' });
        loadPlans();
      })
    );
  } catch (err) {
    console.error(err);
  }
}
