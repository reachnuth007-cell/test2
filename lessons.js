/* Lesson hub (cards, filters, progress) and the reader view with notes. */
const Lessons = (() => {
  let subject = '';          // '' means all subjects
  let currentId = null;      // lesson open in the reader

  const studied = () => Store.get('studied', {});

  function toggleStudied(id) {
    const all = studied();
    if (all[id]) delete all[id]; else all[id] = true;
    if (!Store.set('studied', all)) alert('Your browser blocked saving, so progress was not stored.');
  }

  function studiedButton(lesson, after) {
    const done = !!studied()[lesson.id];
    return el('button', {
      type: 'button', class: 'btn', 'aria-pressed': String(done), 'data-id': lesson.id,
      onclick: () => { toggleStudied(lesson.id); after(); }
    }, done ? 'Studied' : 'Mark as studied');
  }

  /* All the text of a lesson, so search also finds words inside it. */
  const searchText = l => [l.title, l.subject, l.summary, ...l.concepts, ...l.takeaways,
    ...l.sections.flatMap(s => [s.heading, ...s.text])].join(' ').toLowerCase();

  const color = l => SUBJECT_COLORS[l.subject] || '#4a5670';

  function renderHub() {
    const query = $('#lesson-search').value.trim().toLowerCase();
    const shown = LESSONS.filter(l => (!subject || l.subject === subject) && searchText(l).includes(query));

    $('#lesson-grid').replaceChildren(...shown.map(l =>
      el('article', { class: 'lesson-card' + (studied()[l.id] ? ' studied' : ''), style: `--tab:${color(l)}` },
        el('span', { class: 'tab' }, l.subject),
        el('h2', {}, el('a', { class: 'lesson-link', href: '#/lesson/' + l.id }, l.title)),
        el('p', {}, l.summary),
        el('ul', { class: 'concepts' }, ...l.concepts.map(c => el('li', {}, c))),
        studiedButton(l, () => { renderHub(); $(`#lesson-grid [data-id="${l.id}"]`)?.focus(); })
      )));
    $('#lesson-empty').hidden = shown.length > 0;

    const done = LESSONS.filter(l => studied()[l.id]).length;
    $('#progress-text').textContent = `${done} of ${LESSONS.length} lessons studied`;
    $('#progress-fill').style.width = (LESSONS.length ? done / LESSONS.length * 100 : 0) + '%';
  }

  function renderFilters() {
    const names = ['', ...new Set(LESSONS.map(l => l.subject))];
    $('#subject-filters').replaceChildren(...names.map(name =>
      el('button', {
        type: 'button', 'aria-pressed': String(name === subject),
        onclick: () => {
          subject = name;
          [...$('#subject-filters').children].forEach((b, i) => b.setAttribute('aria-pressed', String(names[i] === name)));
          renderHub();
        }
      }, name || 'All subjects')));
  }

  /* Returns false when the lesson id does not exist. */
  function openReader(id) {
    const lesson = LESSONS.find(l => l.id === id);
    if (!lesson) return false;
    currentId = id;

    const toggleSlot = el('div');
    const drawToggle = () => {
      toggleSlot.replaceChildren(studiedButton(lesson, () => { drawToggle(); toggleSlot.firstChild.focus(); }));
    };
    drawToggle();

    $('#reader-article').replaceChildren(
      el('p', { class: 'hint' }, lesson.subject),
      el('h1', {}, lesson.title),
      el('p', {}, lesson.summary),
      toggleSlot,
      ...lesson.sections.map(s => el('section', {}, el('h2', {}, s.heading), ...s.text.map(t => el('p', {}, t)))),
      el('div', { class: 'takeaways' }, el('h2', {}, 'Key takeaways'),
        el('ul', {}, ...lesson.takeaways.map(t => el('li', {}, t))))
    );
    $('#notes').value = Store.get('notes.' + id, '');
    $('#notes-status').textContent = 'Notes save automatically in this browser.';
    document.title = lesson.title + ' · Study Hub';
    return true;
  }

  function init() {
    renderFilters();
    $('#lesson-search').addEventListener('input', renderHub);
    // Save on every keystroke so nothing is lost if the tab is closed.
    $('#notes').addEventListener('input', event => {
      const ok = Store.set('notes.' + currentId, event.target.value);
      $('#notes-status').textContent = ok ? 'Saved' : 'Not saved: browser storage is full or blocked. Copy your notes elsewhere.';
    });
  }

  return { init, renderHub, openReader };
})();
