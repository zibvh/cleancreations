let fulfillmentType = 'delivery';

document.addEventListener('partials-ready', () => {
  const items = Cart.get();

  if (!window.__currentUser) {
    document.getElementById('login-required').style.display = 'block';
    return;
  }
  if (items.length === 0) {
    window.location.href = '/cart';
    return;
  }

  document.getElementById('checkout-form-wrap').style.display = 'block';
  renderSummary(items);

  const addr = window.__currentUser.address;
  if (addr && addr.line1) {
    document.getElementById('deliveryAddress').value = [addr.line1, addr.city, addr.state, addr.zip]
      .filter(Boolean)
      .join(', ');
  }

  document.getElementById('fulfillment-toggle').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    document.querySelectorAll('#fulfillment-toggle button').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    fulfillmentType = btn.dataset.fulfillment;
    document.getElementById('delivery-address-group').style.display = fulfillmentType === 'delivery' ? 'block' : 'none';
  });

  document.getElementById('checkout-form').addEventListener('submit', handleSubmit);
});

function renderSummary(items) {
  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  document.getElementById('order-summary').innerHTML = `
    <div class="card"><div class="card-body">
      ${items
        .map(
          (i) => `
        <div class="cart-summary-row"><span>${i.quantity} × ${escapeHtml(i.name)} (${escapeHtml(i.sizeLabel)})</span><span>${money(i.unitPrice * i.quantity)}</span></div>`
        )
        .join('')}
      <div class="cart-summary-row total"><span>Total</span><span>${money(subtotal)}</span></div>
    </div></div>`;
}

async function handleSubmit(e) {
  e.preventDefault();
  const status = document.getElementById('checkout-status');
  const btn = document.getElementById('place-order-btn');
  const items = Cart.get();
  const deliveryAddress = document.getElementById('deliveryAddress').value.trim();
  const notes = document.getElementById('notes').value.trim();

  if (fulfillmentType === 'delivery' && !deliveryAddress) {
    status.className = 'form-status error';
    status.textContent = 'Please enter a delivery address.';
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Placing order…';

  try {
    const payload = {
      items: items.map((i) => ({ mealId: i.mealId, sizeLabel: i.sizeLabel, quantity: i.quantity })),
      fulfillment: fulfillmentType,
      deliveryAddress,
      notes,
    };
    await fetchJSON('/api/orders', { method: 'POST', body: JSON.stringify(payload) });
    Cart.clear();
    status.className = 'form-status success';
    status.textContent = 'Order placed! You can track it from your account page.';
    document.getElementById('checkout-form').style.display = 'none';
    document.getElementById('order-summary').insertAdjacentHTML(
      'afterend',
      '<a href="/account" class="btn" style="width:100%; text-align:center;">View My Orders</a>'
    );
  } catch (err) {
    status.className = 'form-status error';
    status.textContent = err.message;
    btn.disabled = false;
    btn.textContent = 'Place Order';
  }
}
