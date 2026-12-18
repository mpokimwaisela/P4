/* P4 website | Vincenzo Di Perna */
const languageSwitch = document.querySelector('.language-switch');
const menuButton = document.querySelector('[data-menu]');
const navigation = document.getElementById('site-nav');
menuButton?.addEventListener('click', () => {
  const expanded = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(expanded));
  navigation.classList.toggle('is-open', expanded);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && languageSwitch?.open) {
    languageSwitch.open = false;
    languageSwitch.querySelector('summary').focus();
  }
  if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
    navigation.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.focus();
  }
});
navigation?.addEventListener('click', (event) => {
  if (!event.target.closest('a')) return;
  navigation.classList.remove('is-open');
  menuButton?.setAttribute('aria-expanded', 'false');
});
document.addEventListener('click', (event) => {
  if (!event.target.closest('.language-switch')) languageSwitch?.removeAttribute('open');
  if (event.target.closest('.site-header')) return;
  navigation?.classList.remove('is-open');
  menuButton?.setAttribute('aria-expanded', 'false');
});
const paperForm = document.querySelector('[data-paper-filters]');
if (paperForm) {
  const list = document.querySelector('.publications');
  const counter = document.querySelector('[data-paper-count]');
  const {q, year, wp, sort, hasCode} = paperForm.elements;
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[-‐‑–]/g, '');
  const papers = [...list.querySelectorAll('[data-paper-year]')].map(element => ({
    element,
    year: element.dataset.paperYear,
    area: element.dataset.paperWp,
    title: element.querySelector('h3').textContent,
    text: normalize([...element.querySelectorAll('.paper-year,h3,.authors,.citation-venue,.paper-summary p')]
      .map(node => node.textContent).join(' ') + ' ' + element.dataset.paperYear)
  }));
  const collator = new Intl.Collator(document.documentElement.lang, {sensitivity:'base'});
  let currentSort;
  function filterPapers() {
    if (sort.value !== currentSort) {
      const ordered = [...papers].sort((a,b) => {
        if (sort.value === 'title') return collator.compare(a.title,b.title);
        return sort.value === 'oldest' ? a.year - b.year : b.year - a.year;
      });
      list.append(...ordered.map(paper => paper.element));
      currentSort = sort.value;
    }
    const terms = normalize(q.value).trim().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const paper of papers) {
      const match = (year.value === 'all' || paper.year === year.value)
        && (wp.value === 'all' || paper.area.includes(wp.value))
        && (!hasCode.checked || paper.element.dataset.code === 'true')
        && terms.every(term => paper.text.includes(term));
      paper.element.hidden = !match;
      if (match) count++;
    }
    counter.textContent = '(' + count + ')';
    document.querySelector('[data-paper-empty]').hidden = count !== 0;
    paperForm.querySelector('.filter-reset').hidden = !q.value && !hasCode.checked
      && year.value === 'all' && wp.value === 'all' && sort.value === 'newest';
  }
  filterPapers();
  window.addEventListener('pageshow', filterPapers);
  paperForm.addEventListener('input', filterPapers);
  paperForm.addEventListener('change', filterPapers);
  paperForm.addEventListener('submit', event => event.preventDefault());
  paperForm.addEventListener('reset', () => requestAnimationFrame(() => {
    filterPapers();
    q.focus();
  }));
}

const topLink = document.querySelector('[data-scroll-top]');
function updateScroll() {
  if (!topLink) return;
  topLink.classList.toggle('visible', window.scrollY > 400);
}
window.addEventListener('scroll', updateScroll, { passive: true });
updateScroll();

// All content remains readable when scripting or motion is unavailable.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px 40px 0px', threshold: 0.08 });
  for (const element of document.querySelectorAll('[data-reveal]')) {
    if (element.getBoundingClientRect().top < window.innerHeight) continue;
    element.classList.add('reveal-ready');
    observer.observe(element);
  }
}
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  for (const element of document.querySelectorAll('[data-tilt]')) {
    let frame;
    element.addEventListener('pointermove', (event) => {
      if (reducedMotion.matches) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = element.getBoundingClientRect();
        const x = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
        const y = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
        element.style.setProperty('--tilt-x', (-y * 2.5).toFixed(2) + 'deg');
        element.style.setProperty('--tilt-y', (x * 3).toFixed(2) + 'deg');
      });
    });
    element.addEventListener('pointerleave', () => {
      cancelAnimationFrame(frame);
      element.style.removeProperty('--tilt-x');
      element.style.removeProperty('--tilt-y');
    });
  }
}
for (const button of document.querySelectorAll('[data-copy-email]')) {
  button.addEventListener('click', async () => {
    const status = button.parentElement.querySelector('[data-copy-status]');
    try {
      await navigator.clipboard.writeText(button.dataset.copyEmail);
      status.textContent = button.dataset.success;
      clearTimeout(button.copyTimer);
      button.copyTimer = setTimeout(() => { status.textContent = ''; }, 3000);
    } catch {
      status.textContent = button.dataset.failure;
      clearTimeout(button.copyTimer);
      button.copyTimer = setTimeout(() => { status.textContent = ''; }, 3000);
    }
  });
}

if (document.querySelector('.research-map')) {
  const desktop = matchMedia('(min-width:901px)');
  function groupPublications() {
    for (const panel of document.querySelectorAll('.package-study details')) {
      if (desktop.matches) panel.setAttribute('name', 'work-package-papers');
      else panel.removeAttribute('name');
    }
  }
  groupPublications();
  desktop.addEventListener('change', groupPublications);
  function followProjectAnchor() {
    const target = document.getElementById(location.hash.slice(1));
    for (const link of document.querySelectorAll('.language-switch a')) {
      link.hash = target?.closest('.programme') ? location.hash : '';
    }
  }
  window.addEventListener('hashchange', followProjectAnchor);
  followProjectAnchor();
}

const figureDialog = document.querySelector('.paper-record dialog');
if (figureDialog?.showModal) {
  for (const link of document.querySelectorAll('.record-figure .figure-zoom')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
      event.preventDefault();
      const image = figureDialog.querySelector('img');
      figureDialog.querySelector('a').href = link.href;
      image.src = link.href;
      image.alt = link.querySelector('img').alt;
      figureDialog.showModal();
    });
  }
  figureDialog.addEventListener('click', event => {
    if (event.target === figureDialog) figureDialog.close();
  });
}
