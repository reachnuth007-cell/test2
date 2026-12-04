/* Start-up: theme toggle, dialog close buttons and hash-based routing. */
(() => {
  const themeButton = $('#theme-toggle');
  const labelTheme = () => {
    themeButton.textContent = document.documentElement.dataset.theme === 'dark' ? 'Light mode' : 'Dark mode';
  };
  themeButton.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    // Stored as a plain string because the script in <head> reads it directly.
    try { localStorage.setItem('studyhub.theme', next); } catch (e) {}
    labelTheme();
  });
  labelTheme();

  document.querySelectorAll('[data-close]').forEach(button =>
    button.addEventListener('click', () => button.closest('dialog').close()));

  /* Routes: #/lessons, #/lesson/<id>, #/documents */
  function route() {
    const [, page, id] = location.hash.split('/');
    let view = page === 'documents' ? 'documents' : 'lessons';
    document.title = (view === 'documents' ? 'Documents' : 'Lessons') + ' · Study Hub';
    if (page === 'lesson' && Lessons.openReader(id)) view = 'reader';

    for (const name of ['lessons', 'reader', 'documents']) $('#view-' + name).hidden = name !== view;
    document.querySelectorAll('[data-nav]').forEach(link => {
      if (link.dataset.nav === (view === 'documents' ? 'documents' : 'lessons')) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    if (view === 'lessons') Lessons.renderHub();
    if (view === 'documents') Documents.render();
    document.querySelectorAll('dialog[open]').forEach(d => d.close());
    window.scrollTo(0, 0);
  }

  // The skip link targets #main; move focus without triggering the router.
  $('.skip').addEventListener('click', event => { event.preventDefault(); $('#main').focus(); });

  Lessons.init();
  Documents.init();
  window.addEventListener('hashchange', route);
  route();
})();
