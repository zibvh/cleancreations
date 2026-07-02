let plans = [];
let eligibleMeals = [];
let selectedPlan = null;
let selectedMeals = []; // array of { mealId, name, sizeLabel }

document.addEventListener('partials-ready', async () => {
  try {
    plans = await fetchJSON('/api/plans');
    renderPlans();
  } catch {
    document.getElementById('plans-grid').innerHTML = '<p>Could not load plans right now.</p>';
  }

  document.getElementById('confirm-sub-btn').addEventListener('click', handleSubscribe);
});

function renderPlans() {
  const grid = document.getElementById('plans-grid');
  if (plans.length === 0) {
    grid.innerHTML = '<p>No plans available right now.</p>';
    return;
  }
  const featuredIndex = Math.floor(plans.length / 2);
  grid.innerHTML = plans
    .map(
      (p, i) => `
    <div class="plan-card ${i === featuredIndex ? 'featured' : ''}">
      ${i === featuredIndex ? '<span class="tag-stamp mustard">Most popular</span>' : ''}
      <h3>${escapeHtml(p.name)}</h3>
      <div class="plan-price">$${p.pricePerWeek}<span>/week</span></div>
      <p class="hint">${escapeHtml(p.description || '')}</p>
      <button class="btn" style="width:100%;" data-plan-id="${p._id}">Choose Plan</button>
    </div>`
    )
    .join('');

  grid.querySelectorAll('[data-plan-id]').forEach((btn) =>
    btn.addEventListener('click', () => selectPlan(btn.dataset.planId))
  );
}

async function selectPlan(planId) {
  selectedPlan = plans.find((p) => p._id === planId);
  selectedMeals = [];

  if (eligibleMeals.length === 0) {
    try {
      const meals = await fetchJSON('/api/meals');
      eligibleMeals = meals.filter((m) => m.subscriptionEligible);
    } catch {
      eligibleMeals = [];
    }
  }

  document.getElementById('build-section').style.display = 'block';
  document.getElementById('build-heading').textContent = `Choose ${selectedPlan.mealsPerWeek} meals for "${selectedPlan.name}"`;
  updateBuildHint();
  renderSubscriptionMeals();
  document.getElementById('build-section').scrollIntoView({ behavior: 'smooth' });
}

function updateBuildHint() {
  document.getElementById('build-hint').textContent = `Selected ${selectedMeals.length} of ${selectedPlan.mealsPerWeek}.`;
}

function renderSubscriptionMeals() {
  const grid = document.getElementById('subscription-meal-grid');
  grid.innerHTML = eligibleMeals
    .map((m) => {
      const count = selectedMeals.filter((s) => s.mealId === m._id).length;
      return `
      <div class="meal-card" data-meal-select="${m._id}" style="cursor:pointer; ${count > 0 ? 'outline:2px solid var(--olive);' : ''}">
        <img src="${m.images?.[0] || '/images/meal-placeholder.jpg'}" alt="${escapeHtml(m.name)}">
        <div class="meal-card-body">
          <div class="meal-card-name">${escapeHtml(m.name)}</div>
          <p class="meal-card-desc">${escapeHtml(m.description || '')}</p>
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="allergen-badge ${(m.allergens || []).length === 0 ? 'none' : ''}">${(m.allergens || []).length} allergen${(m.allergens || []).length === 1 ? '' : 's'}</span>
            ${count > 0 ? `<span class="tag-stamp">${count}×</span>` : ''}
          </div>
        </div>
      </div>`;
    })
    .join('');

  grid.querySelectorAll('[data-meal-select]').forEach((card) =>
    card.addEventListener('click', () => {
      const mealId = card.dataset.mealSelect;
      const meal = eligibleMeals.find((m) => m._id === mealId);
      if (selectedMeals.length >= selectedPlan.mealsPerWeek) {
        const idxToRemove = selectedMeals.findIndex((s) => s.mealId === mealId);
        if (idxToRemove === -1) {
          document.getElementById('sub-status').className = 'form-status error';
          document.getElementById('sub-status').textContent = `You've selected all ${selectedPlan.mealsPerWeek} meals. Click a selected meal to remove it.`;
          return;
        }
      }
      const existingIdx = selectedMeals.findIndex((s) => s.mealId === mealId);
      if (existingIdx > -1 && selectedMeals.length >= selectedPlan.mealsPerWeek) {
        selectedMeals.splice(existingIdx, 1);
      } else {
        selectedMeals.push({ mealId: meal._id, name: meal.name, sizeLabel: meal.sizes[0].label });
      }
      updateBuildHint();
      renderSubscriptionMeals();
    })
  );
}

async function handleSubscribe() {
  const status = document.getElementById('sub-status');
  if (!window.__currentUser) {
    window.location.href = `/login?redirect=/subscriptions`;
    return;
  }
  if (!selectedPlan) return;
  if (selectedMeals.length !== selectedPlan.mealsPerWeek) {
    status.className = 'form-status error';
    status.textContent = `Please select exactly ${selectedPlan.mealsPerWeek} meals.`;
    return;
  }
  const address = document.getElementById('sub-address').value.trim();
  if (!address) {
    status.className = 'form-status error';
    status.textContent = 'Please enter a delivery address.';
    return;
  }

  try {
    await fetchJSON('/api/subscriptions', {
      method: 'POST',
      body: JSON.stringify({
        planId: selectedPlan._id,
        selectedMeals,
        deliveryAddress: address,
      }),
    });
    status.className = 'form-status success';
    status.textContent = 'Subscription started! View it anytime from your account page.';
  } catch (err) {
    status.className = 'form-status error';
    status.textContent = err.message;
  }
}
