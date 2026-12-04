(() => {
  'use strict';

  const currentFile = location.pathname.split('/').pop() || 'index.html';
  // Keep links to sections that now live on their own pages working.
  if (currentFile === 'automation.html') {
    const followAutomationBookmark = () => {
      if (/^#portal(?:-(?:recruitment|training|reserve|assessment))?(?:-title)?$/.test(location.hash)) {
        location.replace('zup.html' + location.hash);
      } else if (location.hash === '#business-travel') {
        location.replace('travel.html');
      }
    };
    followAutomationBookmark();
    window.addEventListener('hashchange', followAutomationBookmark);
  }
  const isAutomationPage = ['kedo.html', 'zup.html', 'salary.html', 'dashboards.html', 'learning.html', 'travel.html'].includes(currentFile);
  document.querySelectorAll('.auto-nav a, .desktop-nav a, .mobile-nav a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentFile) {
      link.setAttribute('aria-current', 'page');
    } else if (isAutomationPage && href === 'automation.html' && link.closest('.mobile-nav, .desktop-nav')) {
      link.setAttribute('aria-current', 'true');
    }
  });

  // Presentation controls move between the page's actual content sections.
  const toggle = document.querySelector('.presentation-toggle');
  const sections = [...document.querySelectorAll('main > section, main [data-presentation-step]')];
  const controls = document.createElement('div');
  controls.className = 'presentation-controls';
  controls.hidden = true;
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'Управление показом');
  controls.innerHTML = '<button type="button" data-prev>Предыдущий</button><span aria-live="polite"></span><button type="button" data-next>Следующий</button><button type="button" data-exit>Выйти</button>';
  document.body.appendChild(controls);
  let activeSection = 0;
  let originalDetails = [];
  let presenting = false;

  function updateControls() {
    controls.querySelector('span').textContent = `Раздел ${activeSection + 1} из ${sections.length}`;
    controls.querySelector('[data-prev]').disabled = activeSection === 0;
    controls.querySelector('[data-next]').disabled = activeSection === sections.length - 1;
  }

  function moveSection(offset) {
    activeSection = Math.max(0, Math.min(sections.length - 1, activeSection + offset));
    sections[activeSection]?.scrollIntoView({ behavior: 'auto', block: 'start' });
    updateControls();
  }

  function setPresentation(enabled) {
    presenting = enabled;
    document.documentElement.classList.toggle('session-presentation', enabled);
    toggle?.setAttribute('aria-pressed', String(enabled));
    controls.hidden = !enabled;
    if (enabled) {
      originalDetails = [...document.querySelectorAll('details:not([data-manual-open])')].map(detail => [detail, detail.open]);
      originalDetails.forEach(([detail]) => { detail.open = true; });
      activeSection = Math.max(0, sections.findIndex((section, index) => {
        const nextSection = sections[index + 1];
        const bottom = nextSection && section.contains(nextSection)
          ? nextSection.getBoundingClientRect().top
          : section.getBoundingClientRect().bottom;
        return bottom > 120;
      }));
      updateControls();
    } else {
      originalDetails.forEach(([detail, open]) => { detail.open = open; });
      originalDetails = [];
      toggle?.focus();
    }
  }

  toggle?.addEventListener('click', () => setPresentation(!presenting));
  controls.querySelector('[data-prev]').addEventListener('click', () => moveSection(-1));
  controls.querySelector('[data-next]').addEventListener('click', () => moveSection(1));
  controls.querySelector('[data-exit]').addEventListener('click', () => setPresentation(false));
  document.addEventListener('keydown', event => {
    if (!presenting || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName) || event.target.isContentEditable || document.querySelector('dialog[open]')) return;
    if (event.key === 'Escape') setPresentation(false);
    if (event.key === 'PageDown' || event.key === 'PageUp') {
      event.preventDefault();
      moveSection(event.key === 'PageDown' ? 1 : -1);
    }
  });


  const viewer = document.getElementById('dashboard-viewer');
  if (!viewer || !viewer.showModal) return;

  const viewerTitle = viewer.querySelector('h2');
  const viewerImage = viewer.querySelector('img');
  const zoomButton = viewer.querySelector('.viewer-size');
  const scrollArea = viewer.querySelector('.viewer-scroll');
  const viewerHint = viewer.querySelector('.viewer-hint');
  let opener;

  function setViewerZoom(zoomed) {
    scrollArea.classList.toggle('is-zoomed', zoomed);
    zoomButton.setAttribute('aria-pressed', String(zoomed));
    zoomButton.textContent = zoomed ? 'По ширине' : 'Крупнее';
    viewerHint.hidden = !zoomed;
    scrollArea.scrollTo(0, 0);
  }

  document.querySelectorAll('[data-dashboard-screen]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      viewerTitle.textContent = link.dataset.dashboardScreen;
      viewerImage.alt = link.closest('figure').querySelector('img').alt;
      viewerImage.src = link.href;
      viewer.showModal();
      setViewerZoom(matchMedia('(max-width: 700px)').matches);
    });
  });

  zoomButton.addEventListener('click', () => setViewerZoom(zoomButton.getAttribute('aria-pressed') !== 'true'));
  viewer.addEventListener('close', () => opener?.focus({ preventScroll: true }));
})();
