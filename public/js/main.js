/* Shared across every page: mobile nav, cart badge, and auth-aware header. */

const Cart = {
  KEY: 'cc_cart',
  get() {
    try {
      return JSON.parse(localStorage.getItem(this.KEY)) || [];
    } catch {
      return [];
    }
  },
  save(items) {
    localStorage.setItem(this.KEY, JSON.stringify(items));
    updateCartBadge();
  },
  add(line) {
    const items = this.get();
    const existing = items.find((i) => i.mealId === line.mealId && i.sizeLabel === line.sizeLabel);
    if (existing) {
      existing.quantity += line.quantity;
    } else {
      items.push(line);
    }
    this.save(items);
  },
  updateQty(index, quantity) {
    const items = this.get();
    if (!items[index]) return;
    if (quantity <= 0) {
      items.splice(index, 1);
    } else {
      items[index].quantity = quantity;
    }
    this.save(items);
  },
  remove(index) {
    const items = this.get();
    items.splice(index, 1);
    this.save(items);
  },
  clear() {
    this.save([]);
  },
  count() {
    return this.get().reduce((sum, i) => sum + i.quantity, 0);
  },
};

async function fetchJSON(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}

function updateCartBadge() {
  document.querySelectorAll('[data-cart-count]').forEach((el) => {
    const count = Cart.count();
    el.textContent = count;
    el.style.display = count > 0 ? 'inline-flex' : 'none';
  });
}

async function refreshAuthNav() {
  const loggedOutEls = document.querySelectorAll('[data-auth="out"]');
  const loggedInEls = document.querySelectorAll('[data-auth="in"]');
  try {
    const user = await fetchJSON('/api/auth/me');
    loggedOutEls.forEach((el) => (el.style.display = 'none'));
    loggedInEls.forEach((el) => (el.style.display = ''));
    document.querySelectorAll('[data-user-name]').forEach((el) => (el.textContent = user.name.split(' ')[0]));
    document.querySelectorAll('[data-admin-only]').forEach((el) => {
      el.style.display = user.role === 'admin' ? '' : 'none';
    });
    window.__currentUser = user;
  } catch {
    loggedOutEls.forEach((el) => (el.style.display = ''));
    loggedInEls.forEach((el) => (el.style.display = 'none'));
    window.__currentUser = null;
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  await injectPartials();

  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', links.classList.contains('open'));
    });
    links.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => links.classList.remove('open')));
  }

  const currentPage = document.body.dataset.page;
  if (currentPage) {
    document.querySelectorAll(`[data-nav="${currentPage}"]`).forEach((el) => el.classList.add('active'));
  }

  document.querySelectorAll('[data-logout]').forEach((btn) =>
    btn.addEventListener('click', async () => {
      await fetchJSON('/api/auth/logout', { method: 'POST' });
      window.location.href = '/';
    })
  );

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  updateCartBadge();
  await refreshAuthNav();
  document.dispatchEvent(new Event('partials-ready'));
});

async function injectPartials() {
  const headerSlot = document.getElementById('header-slot');
  const footerSlot = document.getElementById('footer-slot');
  const tasks = [];
  if (headerSlot) {
    tasks.push(
      fetch('/partials/header.html')
        .then((r) => r.text())
        .then((html) => (headerSlot.outerHTML = html))
    );
  }
  if (footerSlot) {
    tasks.push(
      fetch('/partials/footer.html')
        .then((r) => r.text())
        .then((html) => (footerSlot.outerHTML = html))
    );
  }
  await Promise.all(tasks);
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str || '';
  return div.innerHTML;
}

function money(n) {
  return `$${Number(n).toFixed(2)}`;
}

function mealCardHTML(m) {
  const price = m.sizes[0].price.toFixed(2);
  const allergenCount = (m.allergens || []).length;
  return `
    <a class="meal-card" href="/meal?slug=${m.slug}">
      <img src="${m.images?.[0] || '/images/meal-placeholder.jpg'}" alt="${escapeHtml(m.name)}">
      <div class="meal-card-body">
        <div class="meal-card-top">
          <div class="meal-card-name">${escapeHtml(m.name)}</div>
          <div class="meal-card-price">$${price}</div>
        </div>
        <p class="meal-card-desc">${escapeHtml(m.description || '')}</p>
        <span class="allergen-badge ${allergenCount === 0 ? 'none' : ''}">${
    allergenCount === 0 ? 'No allergens listed' : allergenCount + ' allergen' + (allergenCount > 1 ? 's' : '')
  }</span>
      </div>
    </a>`;
}

function blogCardHTML(p) {
  const date = new Date(p.publishedAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
  return `
    <a class="card blog-card" href="/post?slug=${p.slug}">
      <img src="${p.coverImage || '/images/blog-placeholder.jpg'}" alt="${escapeHtml(p.title)}">
      <div class="card-body">
        <div class="blog-meta">${date}</div>
        <h3 style="margin:0 0 0.4rem;">${escapeHtml(p.title)}</h3>
        <p style="margin:0; color:rgba(28,27,23,0.7); font-size:0.9rem;">${escapeHtml(p.excerpt || '')}</p>
      </div>
    </a>`;
}
