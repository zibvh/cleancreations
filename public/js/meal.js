let currentMeal = null;
let selectedSizeIndex = 0;
let quantity = 1;

document.addEventListener('partials-ready', async () => {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug');
  if (!slug) {
    document.getElementById('meal-content').innerHTML = '<p>Meal not found.</p>';
    return;
  }
  try {
    currentMeal = await fetchJSON(`/api/meals/${slug}`);
    document.title = `${currentMeal.name} — Clean Creations`;
    render();
  } catch (err) {
    document.getElementById('meal-content').innerHTML = `<p>${escapeHtml(err.message)}</p>`;
  }
});

function render() {
  const m = currentMeal;
  const images = m.images && m.images.length ? m.images : ['/images/meal-placeholder.jpg'];
  const allergenCount = (m.allergens || []).length;

  document.getElementById('meal-content').innerHTML = `
    <div class="grid grid-2">
      <div>
        <div class="meal-gallery-main"><img id="main-image" src="${images[0]}" alt="${escapeHtml(m.name)}"></div>
        ${
          images.length > 1
            ? `<div class="meal-gallery-thumbs">${images
                .map((src, i) => `<img src="${src}" data-thumb="${i}" class="${i === 0 ? 'active' : ''}">`)
                .join('')}</div>`
            : ''
        }
      </div>
      <div>
        <span class="eyebrow">${escapeHtml(m.category)}</span>
        <h1 style="margin-bottom:0.4rem;">${escapeHtml(m.name)}</h1>
        <p>${escapeHtml(m.description || '')}</p>

        <div class="allergen-badge ${allergenCount === 0 ? 'none' : ''}" style="margin-bottom:1rem;">
          ${allergenCount === 0 ? 'No allergens listed' : allergenCount + ' allergen' + (allergenCount > 1 ? 's' : '') + ': ' + m.allergens.join(', ')}
        </div>

        <h3 style="margin-bottom:0.5rem;">Choose a size</h3>
        <div class="size-options" id="size-options">
          ${m.sizes
            .map(
              (s, i) => `
            <div class="size-option ${i === 0 ? 'selected' : ''}" data-size-index="${i}">
              <div class="label">${escapeHtml(s.label)}</div>
              <div class="price">$${s.price.toFixed(2)}</div>
              <div class="cal">${s.calories} cal</div>
            </div>`
            )
            .join('')}
        </div>

        <div id="macro-section"></div>

        <div style="display:flex; align-items:center; gap:1rem; margin: var(--space-3) 0;">
          <div class="qty-stepper">
            <button type="button" id="qty-minus">−</button>
            <span id="qty-value">1</span>
            <button type="button" id="qty-plus">+</button>
          </div>
          <button class="btn" id="add-to-cart-btn" style="flex:1;">Add to Cart — <span id="line-total">$${m.sizes[0].price.toFixed(2)}</span></button>
        </div>
        <p class="form-status" id="cart-status"></p>

        ${
          m.ingredients && m.ingredients.length
            ? `<h3>Ingredients</h3><ul class="ingredient-list">${m.ingredients
                .map((i) => `<li>${escapeHtml(i)}</li>`)
                .join('')}</ul>`
            : ''
        }
      </div>
    </div>`;

  renderMacros();
  wireEvents(images);
}

function renderMacros() {
  const size = currentMeal.sizes[selectedSizeIndex];
  document.getElementById('macro-section').innerHTML = `
    <div class="macro-grid">
      <div class="macro-box"><div class="value">${size.calories}</div><div class="label">Calories</div></div>
      <div class="macro-box"><div class="value">${size.protein}g</div><div class="label">Protein</div></div>
      <div class="macro-box"><div class="value">${size.carbs}g</div><div class="label">Carbs</div></div>
      <div class="macro-box"><div class="value">${size.fat}g</div><div class="label">Fat</div></div>
    </div>`;
}

function wireEvents(images) {
  document.querySelectorAll('[data-thumb]').forEach((thumb) =>
    thumb.addEventListener('click', () => {
      document.getElementById('main-image').src = images[thumb.dataset.thumb];
      document.querySelectorAll('[data-thumb]').forEach((t) => t.classList.remove('active'));
      thumb.classList.add('active');
    })
  );

  document.querySelectorAll('[data-size-index]').forEach((opt) =>
    opt.addEventListener('click', () => {
      selectedSizeIndex = parseInt(opt.dataset.sizeIndex, 10);
      document.querySelectorAll('[data-size-index]').forEach((o) => o.classList.remove('selected'));
      opt.classList.add('selected');
      renderMacros();
      updateLineTotal();
    })
  );

  document.getElementById('qty-minus').addEventListener('click', () => {
    quantity = Math.max(1, quantity - 1);
    document.getElementById('qty-value').textContent = quantity;
    updateLineTotal();
  });
  document.getElementById('qty-plus').addEventListener('click', () => {
    quantity += 1;
    document.getElementById('qty-value').textContent = quantity;
    updateLineTotal();
  });

  document.getElementById('add-to-cart-btn').addEventListener('click', () => {
    const size = currentMeal.sizes[selectedSizeIndex];
    Cart.add({
      mealId: currentMeal._id,
      slug: currentMeal.slug,
      name: currentMeal.name,
      image: currentMeal.images?.[0] || '',
      sizeLabel: size.label,
      unitPrice: size.price,
      quantity,
    });
    const status = document.getElementById('cart-status');
    status.className = 'form-status success';
    status.textContent = `Added ${quantity} × ${currentMeal.name} (${size.label}) to your cart.`;
  });
}

function updateLineTotal() {
  const size = currentMeal.sizes[selectedSizeIndex];
  document.getElementById('line-total').textContent = money(size.price * quantity);
}
