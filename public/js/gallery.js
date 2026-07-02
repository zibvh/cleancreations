document.addEventListener('DOMContentLoaded', async () => {
  try {
    const res = await fetch('/api/content');
    const content = await res.json();
    const grid = document.getElementById('gallery-full');
    const photos = content.gallery && content.gallery.length ? content.gallery : [];

    if (photos.length === 0) {
      grid.innerHTML = '<p>Photos are on their way — check back soon.</p>';
      return;
    }

    grid.innerHTML = photos
      .map((src) => `<img src="${src}" alt="Photo from Clean Creations" loading="lazy">`)
      .join('');

    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');

    grid.querySelectorAll('img').forEach((img) => {
      img.addEventListener('click', () => {
        lightboxImg.src = img.src;
        lightbox.style.display = 'flex';
      });
    });

    document.getElementById('lightbox-close').addEventListener('click', () => {
      lightbox.style.display = 'none';
    });
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) lightbox.style.display = 'none';
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') lightbox.style.display = 'none';
    });
  } catch (err) {
    document.getElementById('gallery-full').innerHTML = '<p>Could not load the gallery right now.</p>';
  }
});
