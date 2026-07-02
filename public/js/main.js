// Runs on every page: wires up the mobile nav, and fills in any element
// tagged with data-field="..." using the live content from /api/content.
// This is what lets the owner edit text in /admin and see it reflected everywhere.

document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      links.classList.toggle('open');
      const expanded = links.classList.contains('open');
      toggle.setAttribute('aria-expanded', expanded);
    });
    links.querySelectorAll('a').forEach((a) =>
      a.addEventListener('click', () => links.classList.remove('open'))
    );
  }

  loadSiteContent();
});

async function loadSiteContent() {
  try {
    const res = await fetch('/api/content');
    if (!res.ok) return;
    const content = await res.json();
    window.__siteContent = content;

    document.querySelectorAll('[data-field]').forEach((el) => {
      const field = el.getAttribute('data-field');
      const value = getNestedValue(content, field);
      if (value === undefined || value === null || value === '') return;

      if (el.tagName === 'IMG') {
        el.src = value;
      } else if (el.hasAttribute('data-attr-href')) {
        el.href = value;
      } else {
        el.textContent = value;
      }
    });

    // Hours list (rendered on About + Contact + footer)
    document.querySelectorAll('[data-hours-list]').forEach((list) => {
      if (!content.hours || content.hours.length === 0) return;
      list.innerHTML = content.hours
        .map((h) => `<li><span>${escapeHtml(h.day)}</span><span>${escapeHtml(h.time)}</span></li>`)
        .join('');
    });

    // Gallery thumbnails, used on the homepage teaser
    document.querySelectorAll('[data-gallery-preview]').forEach((container) => {
      if (!content.gallery || content.gallery.length === 0) return;
      const count = parseInt(container.getAttribute('data-gallery-preview'), 10) || 6;
      container.innerHTML = content.gallery
        .slice(0, count)
        .map((src) => `<img src="${src}" alt="Photo from Clean Creations" loading="lazy">`)
        .join('');
    });

    document.title = document.title.replace('Clean Creations', content.restaurantName || 'Clean Creations');
  } catch (err) {
    console.error('Could not load site content', err);
  }
}

function getNestedValue(obj, path) {
  return path.split('.').reduce((acc, key) => (acc ? acc[key] : undefined), obj);
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
