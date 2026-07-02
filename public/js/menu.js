let currentMenuType = 'online';

document.addEventListener('partials-ready', () => {
  loadMenu();
  document.getElementById('menu-type-toggle').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    document.querySelectorAll('#menu-type-toggle button').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentMenuType = btn.dataset.type;
    loadMenu();
  });
});

async function loadMenu() {
  const container = document.getElementById('menu-container');
  container.innerHTML = '<p>Loading menu…</p>';
  try {
    const meals = await fetchJSON(`/api/meals?menuType=${currentMenuType}`);
    if (meals.length === 0) {
      container.innerHTML = '<p>No meals available on this menu right now.</p>';
      return;
    }
    const order = ['Breakfast', 'Bowls', 'Mains', 'Sides', 'Drinks', 'Desserts', 'Snacks'];
    const categories = [...new Set(meals.map((m) => m.category))].sort(
      (a, b) => order.indexOf(a) - order.indexOf(b)
    );
    container.innerHTML = categories
      .map(
        (cat) => `
        <div class="menu-category">
          <div class="menu-category-title"><h2>${cat}</h2></div>
          <div class="meal-grid">
            ${meals.filter((m) => m.category === cat).map(mealCardHTML).join('')}
          </div>
        </div>`
      )
      .join('');
  } catch (err) {
    container.innerHTML = '<p>Could not load the menu right now.</p>';
  }
}
