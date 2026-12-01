(() => {
  const state = document.documentElement.dataset;
  const button = document.querySelector('.theme-toggle');
  const system = matchMedia('(prefers-color-scheme: dark)');
  const localFile = location.protocol === 'file:';

  function applyTheme() {
    state.theme = state.preference || (system.matches ? 'dark' : 'light');
    const dark = state.theme === 'dark';
    button.hidden = false;
    button.setAttribute('aria-pressed', String(dark));
    button.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    document.querySelector('meta[name="theme-color"]').content = dark ? '#191b1d' : '#ffffff';
    if (localFile && state.preference) {
      const link = document.querySelector('a[href^="outside-work.html"], a[href^="index.html"]');
      const page = link.getAttribute('href').split('?')[0];
      link.setAttribute('href', page + '?theme=' + state.theme);
    }
  }

  button.addEventListener('click', () => {
    state.preference = state.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('portfolio-theme', state.preference); } catch {}
    if (localFile && location.search) {
      const url = new URL(location.href);
      url.searchParams.set('theme', state.preference);
      try { history.replaceState(null, '', url); } catch {}
    }
    applyTheme();
  });
  system.addEventListener('change', applyTheme);
  applyTheme();

  const dialog = document.querySelector('#lightbox');
  if (!dialog || !dialog.showModal) return;
  const image = dialog.querySelector('img');
  document.querySelector('main').addEventListener('click', event => {
    const link = event.target.closest('a.thumb');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const project = link.closest('article').querySelector('h3 a');
    const source = dialog.querySelector('figcaption a');
    const thumbnail = link.querySelector('img');
    const initial = thumbnail.complete && thumbnail.naturalWidth ? thumbnail.currentSrc : link.href;
    image.src = initial;
    image.alt = thumbnail.alt;
    dialog.querySelector('figcaption span').textContent = image.alt;
    source.href = project.href;
    const kind = project.pathname.split('/')[3];
    source.textContent = { issues: 'View issue', pull: 'View pull request' }[kind] || 'View repository';
    dialog.showModal();
    if (initial !== link.href) {
      const full = new Image();
      full.src = link.href;
      full.decode().then(() => {
        if (dialog.open && image.src === initial) image.src = full.src;
      }).catch(() => {}); // Keep the thumbnail visible if the full image is unavailable.
    }
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target.closest('.close')) dialog.close();
  });
  dialog.addEventListener('close', () => image.removeAttribute('src'));
})();
