const reduced = matchMedia('(prefers-reduced-motion: reduce)');
for (const gallery of document.querySelectorAll('.catalog-section[data-motion="on"]')) {
  const rail = gallery.querySelector('.rail');
  if (!rail) continue;
  let visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: .25 }).observe(rail);
  }
  setInterval(() => {
    if (!visible || document.hidden || reduced.matches || rail.contains(document.activeElement)) return;
    const end = rail.scrollWidth - rail.clientWidth;
    if (end <= 2) return;
    const cards = rail.querySelectorAll('.card');
    const step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : rail.clientWidth;
    rail.scrollTo({ left: rail.scrollLeft >= end - 2 ? 0 : rail.scrollLeft + step, behavior: 'smooth' });
  }, Number(gallery.dataset.interval) * 1000);
}


for (const frame of document.querySelectorAll('[data-map]')) {
  const load = frame.querySelector('[data-load-map]');
  load.hidden = false;
  load.addEventListener('click', () => {
    const map = document.createElement('iframe');
    map.title = frame.dataset.mapTitle;
    map.src = frame.dataset.map;
    map.referrerPolicy = 'no-referrer';
    frame.replaceChildren(map);
    map.focus();
  });
}

const disclosures = [...document.querySelectorAll('.nav-disclosure')];
for (const menu of disclosures) {
  menu.addEventListener('toggle', () => {
    if (menu.open) for (const other of disclosures) if (other !== menu) other.open = false;
  });
  menu.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    menu.querySelector('summary').focus();
  });
}
document.addEventListener('click', event => {
  for (const menu of disclosures) {
    if (!menu.contains(event.target) || event.target.closest('.nav-flyout a')) menu.open = false;
  }
});

const mobileMenu = document.querySelector('.mobile-menu');
if (mobileMenu) {
  mobileMenu.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !mobileMenu.open) return;
    mobileMenu.open = false;
    mobileMenu.querySelector('summary').focus();
  });
  mobileMenu.addEventListener('click', event => {
    if (event.target.closest('a')) mobileMenu.open = false;
  });
  document.addEventListener('click', event => {
    if (!mobileMenu.contains(event.target)) mobileMenu.open = false;
  });
}

for (const ticker of document.querySelectorAll('.shipping-ticker')) {
  ticker.dataset.motion = '';
  const copy = ticker.querySelector('.shipping-copy');
  let visible = false;
  let frame = 0;
  let previous = 0;
  let carry = 0;
  let manualUntil = 0;
  let pageOffset = window.scrollY;
  let scrollBoost = 0;
  let automaticPosition = ticker.scrollLeft;
  const activePointers = new Set();
  const defer = () => { manualUntil = performance.now() + 1000; };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = previous = carry = scrollBoost = 0;
  };
  const tick = now => {
    const elapsed = previous ? Math.min(now - previous, 50) : 0;
    previous = now;
    if (!activePointers.size && now > manualUntil && !ticker.matches(':focus-visible')) {
      const period = copy.offsetLeft - copy.previousElementSibling.offsetLeft;
      if (period > 0) {
        carry += elapsed * (.036 + scrollBoost);
        scrollBoost *= Math.exp(-elapsed / 180);
        const pixels = Math.floor(carry);
        carry -= pixels;
        if (pixels) {
          ticker.scrollLeft = (ticker.scrollLeft + pixels) % period;
          automaticPosition = ticker.scrollLeft;
        }
      }
    }
    frame = requestAnimationFrame(tick);
  };
  const sync = () => {
    if (!visible || reduced.matches || document.hidden) stop();
    else if (!frame) frame = requestAnimationFrame(tick);
  };
  ticker.addEventListener('pointerdown', event => {
    activePointers.add(event.pointerId);
    defer();
  });
  const release = event => {
    if (activePointers.delete(event.pointerId)) defer();
  };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  window.addEventListener('blur', () => activePointers.clear());
  ticker.addEventListener('wheel', defer, { passive: true });
  ticker.addEventListener('touchend', defer, { passive: true });
  ticker.addEventListener('scroll', () => {
    if (ticker.scrollLeft !== automaticPosition) defer();
  }, { passive: true });
  ticker.addEventListener('keydown', defer);
  window.addEventListener('scroll', () => {
    const distance = Math.abs(window.scrollY - pageOffset);
    pageOffset = window.scrollY;
    if (visible && !reduced.matches) scrollBoost = Math.min(.65, scrollBoost + distance / 360);
  }, { passive: true });
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(ticker);
  } else {
    visible = true;
    sync();
  }
}

for (const hero of document.querySelectorAll('[data-hero-carousel]')) {
  const slides = [...hero.querySelectorAll('.hero-slide')];
  if (slides.length < 2) continue;
  let current = 0;
  let loading = false;

  const prepare = index => {
    const photo = slides[index].querySelector('img');
    if (photo.dataset.src) {
      photo.src = photo.dataset.src;
      delete photo.dataset.src;
    }
    return photo;
  };
  if (!reduced.matches) prepare(1);
  setInterval(async () => {
    if (document.hidden || reduced.matches || loading) return;
    loading = true;
    try {
      for (let offset = 1; offset < slides.length; offset++) {
        const next = (current + offset) % slides.length;
        try { await prepare(next).decode(); } catch { continue; }
        slides[current].classList.remove('is-current');
        slides[next].classList.add('is-current');
        current = next;
        prepare((current + 1) % slides.length);
        break;
      }
    } finally {
      loading = false;
    }
  }, 3800);
}

if ('IntersectionObserver' in window && !reduced.matches) {
  const reveal = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('photo-arrived');
      observer.unobserve(entry.target);
    }
  }, { threshold: .15 });
  document.querySelectorAll('.editorial-photo, .detail-photo, .shipping-photo, .product-detail-photo')
    .forEach(photo => reveal.observe(photo));
}
