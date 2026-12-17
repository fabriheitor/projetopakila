// ==========================================================================
// SORVETES PAKILA: script.js
// ==========================================================================

document.documentElement.classList.add('js-ready');

// ---------- MOBILE MENU ----------
const menuToggle = document.getElementById('menuToggle');
const mobileDrawer = document.getElementById('mobileDrawer');

if (menuToggle && mobileDrawer) {
  const closeDrawer = () => {
    mobileDrawer.hidden = true;
    menuToggle.setAttribute('aria-expanded', 'false');
  };

  menuToggle.addEventListener('click', () => {
    const willOpen = mobileDrawer.hidden;
    mobileDrawer.hidden = !willOpen;
    menuToggle.setAttribute('aria-expanded', String(willOpen));
  });

  mobileDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeDrawer);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !mobileDrawer.hidden) {
      closeDrawer();
      menuToggle.focus();
    }
  });
}

// ---------- HERO ARC FLAVOR SELECTOR (LIVE THING #1) ----------
const heroSection = document.getElementById('hero');
const arcTrack = document.getElementById('arcTrack');
const arcItems = arcTrack ? Array.from(arcTrack.querySelectorAll('.arc-item')) : [];
const arcNameEl = document.getElementById('arcItemName');
const arcFactEl = document.getElementById('arcItemFact');
const orderFlavorSelect = document.getElementById('orderFlavor');

let activeArcIndex = 1;

function activateArcItem(index, shouldScroll = false) {
  if (!arcItems.length) return;
  const clamped = Math.max(0, Math.min(arcItems.length - 1, index));
  activeArcIndex = clamped;

  arcItems.forEach((item, idx) => {
    const selected = idx === clamped;
    item.classList.toggle('is-active', selected);
    item.setAttribute('aria-selected', String(selected));
  });

  const current = arcItems[clamped];
  const bg = current.dataset.bg;
  const name = current.dataset.name;
  const fact = current.dataset.fact;

  if (heroSection && bg) {
    heroSection.style.setProperty('--hero-bg', bg);
  }
  if (arcNameEl && name) {
    arcNameEl.textContent = name;
  }
  if (arcFactEl && fact) {
    arcFactEl.textContent = fact;
  }

  // Sync chosen flavor into the WhatsApp order bar
  if (orderFlavorSelect && name) {
    const match = Array.from(orderFlavorSelect.options).find((opt) =>
      opt.value.toLowerCase().includes(name.toLowerCase())
    );
    if (match) {
      orderFlavorSelect.value = match.value;
    }
  }

  if (shouldScroll && arcTrack) {
    const targetLeft =
      current.offsetLeft - arcTrack.clientWidth / 2 + current.clientWidth / 2;
    arcTrack.scrollTo({ left: targetLeft, behavior: 'smooth' });
  }
}

if (arcTrack && arcItems.length) {
  arcItems.forEach((item, idx) => {
    item.addEventListener('click', () => {
      activateArcItem(idx, true);
    });
  });

  arcTrack.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      activateArcItem(activeArcIndex + 1, true);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      activateArcItem(activeArcIndex - 1, true);
    }
  });

  let scrollTimer = null;
  arcTrack.addEventListener(
    'scroll',
    () => {
      if (scrollTimer) window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        const trackCenter = arcTrack.scrollLeft + arcTrack.clientWidth / 2;
        let closestIdx = 0;
        let minDist = Infinity;

        arcItems.forEach((item, idx) => {
          const itemCenter = item.offsetLeft + item.clientWidth / 2;
          const dist = Math.abs(itemCenter - trackCenter);
          if (dist < minDist) {
            minDist = dist;
            closestIdx = idx;
          }
        });

        if (closestIdx !== activeArcIndex) {
          activateArcItem(closestIdx, false);
        }
      }, 60);
    },
    { passive: true }
  );

  // Center initial active item (Morango at index 1) cleanly on load
  window.requestAnimationFrame(() => {
    const initial = arcItems[activeArcIndex] || arcItems[0];
    if (initial) {
      const targetLeft =
        initial.offsetLeft - arcTrack.clientWidth / 2 + initial.clientWidth / 2;
      arcTrack.scrollLeft = Math.max(0, targetLeft);
    }
  });
}

// ---------- POINTER DRAG FOR HORIZONTAL ROWS ----------
function enableDragScroll(container) {
  if (!container) return;
  let isDown = false;
  let startX = 0;
  let scrollStart = 0;

  container.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') return;
    isDown = true;
    startX = event.clientX;
    scrollStart = container.scrollLeft;
  });

  container.addEventListener('pointermove', (event) => {
    if (!isDown) return;
    const dx = event.clientX - startX;
    container.scrollLeft = scrollStart - dx;
  });

  const stop = () => {
    isDown = false;
  };
  container.addEventListener('pointerup', stop);
  container.addEventListener('pointercancel', stop);
  container.addEventListener('pointerleave', stop);
}

enableDragScroll(document.getElementById('dragRow'));

// ---------- WHATSAPP ORDER COMPOSER (LIVE THING #2) ----------
const orderForm = document.getElementById('orderForm');
const orderNameInput = document.getElementById('orderName');

if (orderForm && orderNameInput && orderFlavorSelect) {
  orderForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const nome = orderNameInput.value.trim();
    const sabor = orderFlavorSelect.value;
    const greeting = nome
      ? `Olá! Sou ${nome}, vi o site da Sorvetes Pakila e gostaria de pedir: ${sabor}.`
      : `Olá! Vi o site da Sorvetes Pakila e gostaria de pedir: ${sabor}.`;

    const whatsappUrl = `https://wa.me/5522998160949?text=${encodeURIComponent(greeting)}`;
    window.open(whatsappUrl, '_blank', 'noopener');
  });
}

// ---------- LIVE STORE HOURS STATUS (VARRE-SAI / BRT) ----------
const storeStatusEl = document.getElementById('storeStatus');
if (storeStatusEl) {
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);

    const weekday = parts.find((p) => p.type === 'weekday')?.value || '';
    const hour = Number(parts.find((p) => p.type === 'hour')?.value || 0);
    const isSunday = weekday.toLowerCase().startsWith('dom');
    const isOpen = !isSunday && hour >= 9 && hour < 18;

    storeStatusEl.textContent = isOpen
      ? 'Aberta agora, até 18h'
      : 'Segunda a sábado, 9h–18h';
  } catch {
    storeStatusEl.textContent = 'Segunda a sábado, 9h–18h';
  }
}

// ---------- CHOREOGRAPHED SECTION REVEALS ----------
const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (reducedMotion || !('IntersectionObserver' in window)) {
  revealEls.forEach((el) => el.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const siblings = Array.from(
          el.parentElement ? el.parentElement.querySelectorAll(':scope > [data-reveal]') : []
        );
        const idx = Math.max(0, siblings.indexOf(el));
        el.style.transitionDelay = `${Math.min(idx * 70, 350)}ms`;
        el.classList.add('is-visible');
        revealObserver.unobserve(el);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
  );

  revealEls.forEach((el) => revealObserver.observe(el));
}
