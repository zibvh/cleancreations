let allItems = [];
let activeFilter = 'all';

document.addEventListener('DOMContentLoaded', () => {
  loadMenu();
  document.getElementById('filters').addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.dataset.filter;
    renderMenu();
  });
});

async function loadMenu() {
  try {
    const res = await fetch('/api/menu');
    allItems = await res.json();
    renderMenu();
  } catch (err) {
    document.getElementById('menu-container').innerHTML =
      '<p>We could not load the menu right now. Please try again shortly.</p>';
  }
}

function renderMenu() {
  const container = document.getElementById('menu-container');
  const filtered =
    activeFilter === 'all' ? allItems : allItems.filter((i) => (i.tags || []).includes(activeFilter));

  if (filtered.length === 0) {
    container.innerHTML = '<p>No dishes match that filter right now.</p>';
    return;
  }

  const categories = [...new Set(filtered.map((i) => i.category))];
  const order = ['Starters', 'Bowls', 'Mains', 'Sides', 'Drinks', 'Desserts'];
  categories.sort((a, b) => order.indexOf(a) - order.indexOf(b));

  container.innerHTML = categories
    .map((cat) => {
      const items = filtered.filter((i) => i.category === cat);
      return `
        <div class="menu-category">
          <div class="menu-category-title"><h2>${cat}</h2></div>
          ${items.map(renderItem).join('')}
        </div>`;
    })
    .join('');
}

function renderItem(item) {
  const tagClass = (t) => (t === 'chef-pick' ? 'mustard' : t === 'gluten-free' ? 'rust' : '');
  const tags = (item.tags || [])
    .map((t) => `<span class="tag-stamp ${tagClass(t)}">${t.replace('-', ' ')}</span>`)
    .join('');
  return `
    <div class="menu-item">
      <div class="menu-item-info">
        <div class="menu-item-name">${escapeHtml(item.name)}</div>
        <div class="menu-item-desc">${escapeHtml(item.description || '')}</div>
        ${tags ? `<div class="menu-tags">${tags}</div>` : ''}
      </div>
      <div class="menu-item-price">$${Number(item.price).toFixed(2)}</div>
    </div>`;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
