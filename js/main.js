document.addEventListener('DOMContentLoaded', () => {
  const loader = document.querySelector('.loader');

  function hideLoader() {
    if (!loader || loader.classList.contains('hidden')) return;
    loader.classList.add('hidden');
    setTimeout(() => { loader.style.display = 'none'; }, 850);
  }

  window.addEventListener('load', hideLoader, { once: true });
  setTimeout(hideLoader, 2600);

  const header = document.querySelector('.header');

  function updateHeader() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 50);
  }

  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  const menuToggle = document.getElementById('menuToggle');
  const nav = document.getElementById('nav');

  function closeMenu() {
    if (!menuToggle || !nav) return;
    menuToggle.classList.remove('active');
    nav.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      const opened = !nav.classList.contains('active');
      nav.classList.toggle('active', opened);
      menuToggle.classList.toggle('active', opened);
      menuToggle.setAttribute('aria-expanded', String(opened));
      document.body.classList.toggle('menu-open', opened);
    });

    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeMenu();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 650) closeMenu();
    });
  }

  // Interactive coffee selection
  const choices = document.querySelectorAll('.menu-choice');
  const image = document.getElementById('productImage');
  const fields = {
    name: document.getElementById('productName'),
    description: document.getElementById('productDescription'),
    price: document.getElementById('productPrice'),
    volume: document.getElementById('productVolume'),
    index: document.getElementById('productIndex'),
    label: document.getElementById('productLabel')
  };

  choices.forEach(choice => {
    choice.addEventListener('click', () => {
      choices.forEach(item => {
        item.classList.remove('active');
        item.setAttribute('aria-pressed', 'false');
      });

      choice.classList.add('active');
      choice.setAttribute('aria-pressed', 'true');

      fields.name.textContent = choice.dataset.name;
      fields.description.textContent = choice.dataset.description;
      fields.price.textContent = choice.dataset.price;
      fields.volume.textContent = choice.dataset.volume;
      fields.index.textContent = choice.dataset.index + ' / SIGNATURE';
      fields.label.textContent = choice.dataset.label;

      image.classList.add('changing');
      const nextImage = new Image();

      nextImage.onload = () => {
        image.src = nextImage.src;
        image.alt = choice.dataset.alt;
        requestAnimationFrame(() => image.classList.remove('changing'));
      };

      nextImage.onerror = () => image.classList.remove('changing');
      nextImage.src = choice.dataset.image;
    });
  });

  // Reveal sections on scroll
  const revealItems = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });

    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('visible'));
  }

  // Footer year
  const year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
});
