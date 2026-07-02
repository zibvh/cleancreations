document.addEventListener('partials-ready', renderCart);

function renderCart() {
  const items = Cart.get();
  const linesEl = document.getElementById('cart-lines');
  const summaryEl = document.getElementById('cart-summary');

  if (items.length === 0) {
    linesEl.innerHTML = `<div class="empty-state"><p>Your cart is empty.</p><a href="/menu" class="btn">Browse the Menu</a></div>`;
    summaryEl.innerHTML = '';
    return;
  }

  linesEl.innerHTML = items
    .map(
      (item, i) => `
      <div class="cart-line">
        <img src="${item.image || '/images/meal-placeholder.jpg'}" alt="${escapeHtml(item.name)}">
        <div class="cart-line-info">
          <div style="font-weight:700;">${escapeHtml(item.name)}</div>
          <div class="hint">${escapeHtml(item.sizeLabel)} · ${money(item.unitPrice)} each</div>
          <div class="qty-stepper" style="margin-top:0.4rem;">
            <button type="button" data-decrease="${i}">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-increase="${i}">+</button>
          </div>
        </div>
        <div style="text-align:right;">
          <div style="font-weight:700;">${money(item.unitPrice * item.quantity)}</div>
          <button class="small-btn danger" data-remove="${i}" style="margin-top:0.5rem;">Remove</button>
        </div>
      </div>`
    )
    .join('');

  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  summaryEl.innerHTML = `
    <div class="cart-summary-row total"><span>Total</span><span>${money(subtotal)}</span></div>
    <a href="/checkout" class="btn" style="width:100%; text-align:center; margin-top:var(--space-2);">Checkout</a>
  `;

  linesEl.querySelectorAll('[data-increase]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const i = parseInt(btn.dataset.increase, 10);
      const items = Cart.get();
      Cart.updateQty(i, items[i].quantity + 1);
      renderCart();
    })
  );
  linesEl.querySelectorAll('[data-decrease]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const i = parseInt(btn.dataset.decrease, 10);
      const items = Cart.get();
      Cart.updateQty(i, items[i].quantity - 1);
      renderCart();
    })
  );
  linesEl.querySelectorAll('[data-remove]').forEach((btn) =>
    btn.addEventListener('click', () => {
      Cart.remove(parseInt(btn.dataset.remove, 10));
      renderCart();
    })
  );
}
