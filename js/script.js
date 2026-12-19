// ==========================================================================
// SORVETES PAKILA: script.js
// ==========================================================================

document.documentElement.classList.add('js-ready');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const siteHeader = document.getElementById('topo');

// ---------- STICKY HEADER STACKING ON SCROLL ----------
if (siteHeader) {
  let lastScrolled = false;
  const updateHeaderScroll = () => {
    const isScrolled = window.scrollY > 40;
    if (isScrolled !== lastScrolled) {
      lastScrolled = isScrolled;
      siteHeader.classList.toggle('is-scrolled', isScrolled);
    }
  };
  updateHeaderScroll();
  window.addEventListener('scroll', updateHeaderScroll, { passive: true });
}

// ---------- MOBILE MENU ----------
const menuToggle = document.getElementById('menuToggle');
const mobileDrawer = document.getElementById('mobileDrawer');

if (menuToggle && mobileDrawer) {
  const closeDrawer = () => {
    mobileDrawer.hidden = true;
    menuToggle.setAttribute('aria-expanded', 'false');
    if (siteHeader) siteHeader.classList.remove('is-menu-open');
  };

  menuToggle.addEventListener('click', () => {
    const willOpen = mobileDrawer.hidden;
    mobileDrawer.hidden = !willOpen;
    menuToggle.setAttribute('aria-expanded', String(willOpen));
    if (siteHeader) siteHeader.classList.toggle('is-menu-open', willOpen);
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

// ---------- HERO 3D POINTER TILT & PARALLAX ----------
const heroSection = document.getElementById('hero');
const heroEmblemTilt = document.getElementById('heroEmblemTilt');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

if (heroSection && heroEmblemTilt && finePointer && !reducedMotion) {
  let targetRx = 0;
  let targetRy = 0;
  let targetTx = 0;
  let targetTy = 0;
  let currentRx = 0;
  let currentRy = 0;
  let currentTx = 0;
  let currentTy = 0;
  let rafId = null;

  const animateTilt = () => {
    const ease = 0.1;
    currentRx += (targetRx - currentRx) * ease;
    currentRy += (targetRy - currentRy) * ease;
    currentTx += (targetTx - currentTx) * ease;
    currentTy += (targetTy - currentTy) * ease;

    heroEmblemTilt.style.transform =
      `translate3d(${currentTx.toFixed(2)}px, ${currentTy.toFixed(2)}px, 0) ` +
      `rotateX(${currentRx.toFixed(2)}deg) rotateY(${currentRy.toFixed(2)}deg)`;

    const settled =
      Math.abs(targetRx - currentRx) < 0.02 &&
      Math.abs(targetRy - currentRy) < 0.02 &&
      Math.abs(targetTx - currentTx) < 0.05 &&
      Math.abs(targetTy - currentTy) < 0.05;

    if (!settled) {
      rafId = window.requestAnimationFrame(animateTilt);
    } else {
      rafId = null;
    }
  };

  const scheduleTilt = () => {
    if (!rafId) {
      rafId = window.requestAnimationFrame(animateTilt);
    }
  };

  heroSection.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const rect = heroSection.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;

    targetRy = nx * 6.5;
    targetRx = -ny * 5;
    targetTx = nx * 10;
    targetTy = ny * 7;
    scheduleTilt();
  });

  heroSection.addEventListener('pointerleave', () => {
    targetRx = 0;
    targetRy = 0;
    targetTx = 0;
    targetTy = 0;
    scheduleTilt();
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

// ---------- WHATSAPP ORDER COMPOSER ----------
const orderForm = document.getElementById('orderForm');
const orderNameInput = document.getElementById('orderName');
const orderFlavorSelect = document.getElementById('orderFlavor');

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

// ---------- CHOREOGRAPHED SECTION REVEALS ----------
const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));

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
