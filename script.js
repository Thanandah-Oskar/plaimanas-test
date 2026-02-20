// UTILITIES
function qs(sel, root = document) {
  return root.querySelector(sel);
}

function qsa(sel, root = document) {
  return Array.from(root.querySelectorAll(sel));
}

// DESKTOP: EDITORIAL MEGA MENU
const header = document.getElementById('siteHeader');
const editorialLink = qs('.nav-link--editorial');
const mega = document.getElementById('editorialMenu');
const inner = document.getElementById('editorialInner');
const overlay = document.getElementById('overlay');

const MENU_GAP = 6;
const CLOSE_DELAY = 120;
let closeTimer = null;

function cancelClose() {
  if (closeTimer) {
    clearTimeout(closeTimer);
    closeTimer = null;
  }
}

function setAnchorVars() {
  if (!header || !editorialLink) return;
  const r = editorialLink.getBoundingClientRect();
  header.style.setProperty('--ed-left', `${Math.round(r.left)}px`);
  header.style.setProperty('--ed-top', `${Math.round(r.top)}px`);
  header.style.setProperty('--ed-bottom', `${Math.round(r.bottom)}px`);
}

function positionMenuByVars() {
  if (!header || !inner) return;
  const bottom = parseInt(getComputedStyle(header).getPropertyValue('--ed-bottom'), 10) || 52;
  const left = parseInt(getComputedStyle(header).getPropertyValue('--ed-left'), 10) || 0;
  inner.style.top = `${bottom + MENU_GAP}px`;
  inner.style.left = `${left}px`;
}

function openEditorial() {
  if (!header || !editorialLink || !inner) return;
  cancelClose();
  setAnchorVars();
  header.classList.add('is-editorial-open');
  editorialLink.setAttribute('aria-expanded', 'true');
  positionMenuByVars();
}

function closeEditorial() {
  if (!header || !editorialLink) return;
  header.classList.remove('is-editorial-open');
  editorialLink.setAttribute('aria-expanded', 'false');
}

function scheduleClose() {
  cancelClose();
  closeTimer = setTimeout(closeEditorial, CLOSE_DELAY);
}

if (header && editorialLink && mega && inner) {
  editorialLink.addEventListener('mouseenter', openEditorial);
  editorialLink.addEventListener('focus', openEditorial);

  editorialLink.addEventListener('mouseleave', scheduleClose);
  inner.addEventListener('mouseenter', openEditorial);
  inner.addEventListener('mouseleave', scheduleClose);

  overlay?.addEventListener('click', closeEditorial);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeEditorial();
  });

  const repositionIfOpen = () => {
    if (header.classList.contains('is-editorial-open')) {
      setAnchorVars();
      positionMenuByVars();
    }
  };

  window.addEventListener('resize', repositionIfOpen);
  window.addEventListener('scroll', repositionIfOpen, { passive: true });
}

// CURRENCY DROPDOWN
const currency = document.getElementById('currency');
const currencyBtn = document.getElementById('currencyBtn');

(function () {
  if (!currency || !currencyBtn) return;

  const canHover = window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  let closeTimer = null;

  const open = () => {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    currency.classList.add('is-open');
    currencyBtn.setAttribute('aria-expanded', 'true');
  };

  const close = () => {
    currency.classList.remove('is-open');
    currencyBtn.setAttribute('aria-expanded', 'false');
  };

  if (canHover) {
    currency.addEventListener('mouseenter', open);
    currency.addEventListener('mouseleave', () => {
      closeTimer = setTimeout(close, 120);
    });

    currencyBtn.addEventListener('focus', open);
    currencyBtn.addEventListener('blur', () => setTimeout(close, 0));
  } else {
    currencyBtn.addEventListener('click', (e) => {
      e.preventDefault();
      currency.classList.toggle('is-open');
      currencyBtn.setAttribute('aria-expanded', currency.classList.contains('is-open') ? 'true' : 'false');
    });
  }

  document.addEventListener('click', (e) => {
    if (!currency.contains(e.target)) close();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });
})();

// MOBILE MENU
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');
const mobileMenuClose = document.getElementById('mobileMenuClose');

function openMobileMenu() {
  document.body.classList.add('is-menu-open');
  burger?.setAttribute('aria-expanded', 'true');
  mobileMenu?.setAttribute('aria-hidden', 'false');
}

function closeMobileMenu() {
  document.body.classList.remove('is-menu-open');
  burger?.setAttribute('aria-expanded', 'false');
  mobileMenu?.setAttribute('aria-hidden', 'true');
}

burger?.addEventListener('click', () => {
  const isOpen = document.body.classList.contains('is-menu-open');
  if (isOpen) closeMobileMenu();
  else openMobileMenu();
});

mobileMenuClose?.addEventListener('click', closeMobileMenu);

qsa('.mobile-menu-link', mobileMenu).forEach((el) => {
  el.addEventListener('click', (e) => {
    if (el.classList.contains('mobile-menu-link-btn')) return;
    closeMobileMenu();
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeMobileMenu();
  }
});

const mobileEditorialBtn = document.getElementById('mobileEditorialBtn');
const mobileEditorialSub = document.getElementById('mobileEditorialSub');

mobileEditorialBtn?.addEventListener('click', () => {
  const isOpen = mobileEditorialSub?.classList.toggle('is-open');
  mobileEditorialBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  mobileEditorialSub?.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
});

// FAQ
const faqTabs = qsa('.faq-tab');
const faqItems = qsa('.faq-item');

function setFaqTab(tabKey) {
  faqTabs.forEach((btn) => {
    const active = btn.dataset.tab === tabKey;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });

  faqItems.forEach((item) => {
    const show = item.dataset.tab === tabKey;
    item.style.display = show ? '' : 'none';
    item.classList.toggle('is-open', false);
    const b = qs('.faq-item-btn', item);
    if (b) b.setAttribute('aria-expanded', 'false');
    const icon = qs('.faq-item-icon', item);
    if (icon) icon.textContent = '⌄';
  });

  const firstVisible = faqItems.find((it) => it.style.display !== 'none');
  if (firstVisible) openFaqItem(firstVisible);
}

function openFaqItem(item) {
  faqItems.forEach((other) => {
    if (other !== item) {
      other.classList.remove('is-open');
      const b = qs('.faq-item-btn', other);
      b?.setAttribute('aria-expanded', 'false');
      const icon = qs('.faq-item-icon', other);
      if (icon) icon.textContent = '⌄';
    }
  });

  item.classList.add('is-open');
  const btn = qs('.faq-item-btn', item);
  btn?.setAttribute('aria-expanded', 'true');
  const icon = qs('.faq-item-icon', item);
  if (icon) icon.textContent = '⌃';
}

faqTabs.forEach((btn) => {
  btn.addEventListener('click', () => setFaqTab(btn.dataset.tab));
});

qsa('.faq-item-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    if (!item) return;

    const isOpen = item.classList.contains('is-open');
    if (isOpen) {
      item.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      const icon = qs('.faq-item-icon', item);
      if (icon) icon.textContent = '⌄';
    } else {
      openFaqItem(item);
    }
  });
});

if (faqTabs.length) setFaqTab('returns');

// COLLECTION HOVER
(function () {
  const canHover = window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (!canHover) return;

  const videoCards = qsa('.c-card[data-swap="video"]');
  videoCards.forEach((card) => {
    const v = qs('.c-card-media-wrap-hover video', card);
    if (!v) return;

    card.addEventListener('mouseenter', () => {
      v.currentTime = 0;
      v.play?.().catch(() => { });
    });
    card.addEventListener('mouseleave', () => {
      v.pause?.();
      v.currentTime = 0;
    });
  });
})();

// HERO TITLE AUTO-FIT
(function () {
  const title = document.querySelector('.hero-title');
  if (!title) return;

  const mq = window.matchMedia('(max-width: 820px)');
  const BASE_VW = 17.2;
  const MIN_PX = 44;

  function px(n) {
    return Math.max(n, MIN_PX);
  }

  function fit() {
    if (!mq.matches) return;

    const vwPx = (window.innerWidth * BASE_VW) / 100;
    title.style.fontSize = px(vwPx) + 'px';

    const available = title.clientWidth;
    const needed = title.scrollWidth;

    if (needed > available && available > 0) {
      const ratio = available / needed;
      const current = parseFloat(getComputedStyle(title).fontSize);
      title.style.fontSize = px(current * ratio) + 'px';
    }
  }

  window.addEventListener('resize', fit, { passive: true });
  window.addEventListener('orientationchange', fit);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fit).catch(fit);
  } else {
    window.addEventListener('load', fit);
  }
  fit();
})();

// STICKY TITLES
(() => {
  const cards = Array.from(document.querySelectorAll('.c-card.is-sticky-title'));
  if (!cards.length) return;

  const heroTitle = document.querySelector('.hero-title');
  const GAP = 12;

  function getPlaimanasTextBottomY() {
    if (!heroTitle) return -Infinity;

    const cs = getComputedStyle(heroTitle);
    const padTop = parseFloat(cs.paddingTop) || 0;
    const fontSize = parseFloat(cs.fontSize) || 0;

    const lh = cs.lineHeight;
    let lineHeightPx = fontSize;

    if (lh !== 'normal') {
      const n = parseFloat(lh);
      if (!Number.isNaN(n)) {
        lineHeightPx = lh.includes('px') ? n : (n * fontSize);
      }
    } else {
      lineHeightPx = 1.2 * fontSize;
    }

    return padTop + lineHeightPx;
  }

  function bind(card) {
    const box = card.querySelector('.c-card-media-wrap');
    const label = card.querySelector('.c-card-center');
    if (!box || !label) return;

    function update() {
      const rect = box.getBoundingClientRect();
      const labelH = label.offsetHeight || 0;

      let targetCenterY = window.innerHeight / 2;

      const plaimanasBottom = getPlaimanasTextBottomY();
      const blockLine = plaimanasBottom + GAP + (labelH / 2);
      if (blockLine > targetCenterY) targetCenterY = blockLine;

      const mediaCenterY = rect.top + (rect.height / 2);
      const minCenterY = mediaCenterY;
      const maxCenterY = rect.bottom - (labelH / 2);

      targetCenterY = Math.max(minCenterY, Math.min(targetCenterY, maxCenterY));

      const topInBox = targetCenterY - rect.top - (labelH / 2);
      label.style.top = `${topInBox}px`;
      label.style.transform = 'none';
      label.style.left = '0';
      label.style.right = '0';
    }

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  cards.forEach(bind);
})();