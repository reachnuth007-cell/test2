/* Documents library: list, search, filter, add, preview, delete. */
const Documents = (() => {
  const TYPES = ['PDF', 'Slides', 'Notes', 'Link', 'Image', 'Other'];
  let objectUrl = null;     // temporary URL for an uploaded file being previewed
  let previewRequest = 0;   // ignores a slow load if the dialog moved on

  /* Your documents plus the samples you have not deleted. */
  const allDocs = () => {
    const hidden = Store.get('hiddenSamples', []);
    return [...Store.get('docs', []), ...SAMPLE_DOCS.filter(d => !hidden.includes(d.id))];
  };

  const extension = name => (name.split(/[?#]/)[0].match(/\.([a-z0-9]+)$/i) || [])[1]?.toLowerCase() || '';

  /* Allow web links and relative paths only. Blocks javascript:, data: and similar. */
  function safeUrl(value) {
    const url = value.trim();
    if (/^https?:\/\//i.test(url)) return url;
    if (/^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith('//') || url.includes('\\')) return null;
    return url;
  }

  /* Turn Google Drive / Docs share links into their embeddable preview form. */
  function embedUrl(url) {
    const m = url.match(/^https:\/\/(drive\.google\.com\/file|docs\.google\.com\/(?:document|presentation|spreadsheets))\/d\/([\w-]+)/);
    return m ? `https://${m[1]}/d/${m[2]}/preview` : null;
  }

  function fillSelect(select, values, allLabel) {
    const previous = select.value;
    const options = values.map(v => el('option', { value: v }, v));
    if (allLabel) options.unshift(el('option', { value: '' }, allLabel));
    select.replaceChildren(...options);
    if (values.includes(previous)) select.value = previous;
  }

  function render() {
    const docs = allDocs();
    const subjects = [...new Set([...docs.map(d => d.subject), ...LESSONS.map(l => l.subject)])].sort();
    fillSelect($('#doc-subject-filter'), subjects, 'All subjects');
    $('#subject-options').replaceChildren(...subjects.map(s => el('option', { value: s })));

    const query = $('#doc-search').value.trim().toLowerCase();
    const subject = $('#doc-subject-filter').value;
    const type = $('#doc-type-filter').value;
    const shown = docs.filter(d =>
      (!subject || d.subject === subject) && (!type || d.type === type) &&
      `${d.title} ${d.description} ${d.subject}`.toLowerCase().includes(query));

    $('#doc-list').replaceChildren(...shown.map(d =>
      el('li', { class: 'doc-row' },
        el('span', { class: 'doc-type' }, d.type),
        el('div', { class: 'doc-info' },
          el('h2', {}, d.title),
          el('p', {}, d.description ? `${d.subject}. ${d.description}` : d.subject)),
        el('div', { class: 'doc-actions' },
          el('button', { type: 'button', class: 'btn', onclick: () => preview(d) }, 'Preview'),
          d.fileName
            ? el('button', { type: 'button', class: 'btn', onclick: () => download(d) }, 'Download')
            : el('a', { class: 'btn', href: d.url, target: '_blank', rel: 'noopener' }, 'Open'),
          el('button', { type: 'button', class: 'btn quiet danger', onclick: () => remove(d) }, 'Delete'))
      )));
    $('#doc-empty').hidden = shown.length > 0;
  }

  async function loadUpload(doc) {
    try {
      const file = await FileStore.load(doc.id);
      if (file) return file;
    } catch (e) { /* fall through to the message below */ }
    alert('This file is no longer in browser storage. Delete the entry and add the file again.');
    return null;
  }

  async function download(doc) {
    const file = await loadUpload(doc);
    if (!file) return;
    // Generic MIME type forces a download, so an uploaded HTML file never runs here.
    const url = URL.createObjectURL(new Blob([file], { type: 'application/octet-stream' }));
    el('a', { href: url, download: doc.fileName }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function remove(doc) {
    if (!confirm(`Delete “${doc.title}”?` + (doc.fileName ? ' The stored copy of the file is removed too.' : ''))) return;
    if (doc.id.startsWith('s-')) {
      Store.set('hiddenSamples', [...Store.get('hiddenSamples', []), doc.id]);
    } else {
      Store.set('docs', Store.get('docs', []).filter(d => d.id !== doc.id));
      if (doc.fileName) await FileStore.remove(doc.id).catch(() => {});
    }
    render();
  }

  async function preview(doc) {
    const request = ++previewRequest;
    const body = $('#preview-body');
    const open = $('#preview-open');
    $('#preview-title').textContent = doc.title;
    body.replaceChildren(el('p', {}, 'Loading…'));
    open.hidden = true;
    $('#preview-dialog').showModal();

    const message = text => el('p', {}, text);
    const frame = src => el('iframe', { src, title: doc.title });
    const showOpen = href => { open.href = href; open.hidden = false; };
    const ext = extension(doc.fileName || doc.url);
    const isImage = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext);
    const isText = ['txt', 'md', 'csv'].includes(ext);
    let content;

    if (doc.fileName) {
      const file = await loadUpload(doc);
      if (request !== previewRequest) return;
      if (!file) { $('#preview-dialog').close(); return; }
      // Only PDF, images and plain text are shown. Everything else is download-only.
      if (ext === 'pdf') {
        objectUrl = URL.createObjectURL(new Blob([file], { type: 'application/pdf' }));
        content = frame(objectUrl); showOpen(objectUrl);
      } else if (isImage) {
        const type = ext === 'svg' ? 'image/svg+xml' : file.type;
        objectUrl = URL.createObjectURL(new Blob([file], { type }));
        content = el('img', { src: objectUrl, alt: doc.title });
      } else if (isText) {
        content = el('pre', {}, await file.text());
        if (request !== previewRequest) return;
      } else {
        content = message('Browsers cannot preview this file type. Close this window and choose Download.');
      }
    } else {
      showOpen(doc.url);
      const isWeb = /^https?:/i.test(doc.url);
      if (embedUrl(doc.url)) content = frame(embedUrl(doc.url));
      else if (isImage) content = el('img', { src: doc.url, alt: doc.title });
      else if (ext === 'pdf' || (!isWeb && isText)) content = frame(doc.url);
      else content = message('This link can’t be previewed here. Choose “Open in new tab”.');
    }
    body.replaceChildren(content);
  }

  async function save(event) {
    event.preventDefault();
    const error = $('#form-error');
    const fail = text => { error.textContent = text; error.hidden = false; };
    const title = $('#f-title').value.trim();
    const subject = $('#f-subject').value.trim();
    const file = $('#f-file').files[0];
    const link = $('#f-url').value.trim();

    if (!title || !subject) return fail('Add a title and a subject.');
    if (!file === !link) return fail('Choose a file or enter a link (one, not both).');
    if (link && !safeUrl(link)) return fail('Use an https:// link or a path such as files/notes.pdf. To add a file from your computer, upload it.');

    const doc = {
      id: 'u-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      title, subject, type: $('#f-type').value, description: $('#f-desc').value.trim()
    };
    const button = event.submitter;
    button.disabled = true;   // prevents saving twice on a double click
    try {
      if (file) { doc.fileName = file.name; await FileStore.save(doc.id, file); }
      else doc.url = safeUrl(link);
      if (!Store.set('docs', [doc, ...Store.get('docs', [])])) {
        if (file) await FileStore.remove(doc.id);
        return fail('Browser storage is full or blocked, so the document was not saved.');
      }
      $('#add-dialog').close();
      render();
    } catch (e) {
      fail('The file could not be stored. It may be too large; try a cloud link instead.');
    } finally {
      button.disabled = false;
    }
  }

  function init() {
    fillSelect($('#doc-type-filter'), TYPES, 'All types');
    fillSelect($('#f-type'), TYPES);
    $('#doc-search').addEventListener('input', render);
    $('#doc-subject-filter').addEventListener('change', render);
    $('#doc-type-filter').addEventListener('change', render);
    $('#add-doc').addEventListener('click', () => {
      $('#add-form').reset(); $('#form-error').hidden = true; $('#add-dialog').showModal();
    });
    $('#add-form').addEventListener('submit', save);
    // Pick a sensible type from the chosen file.
    $('#f-file').addEventListener('change', event => {
      const ext = extension(event.target.files[0]?.name || '');
      const guess = { pdf: 'PDF', ppt: 'Slides', pptx: 'Slides', key: 'Slides', txt: 'Notes', md: 'Notes', docx: 'Notes', png: 'Image', jpg: 'Image', jpeg: 'Image' }[ext];
      $('#f-type').value = guess || 'Other';
    });
    $('#preview-dialog').addEventListener('close', () => {
      previewRequest++;
      $('#preview-body').replaceChildren();
      if (objectUrl) { const old = objectUrl; objectUrl = null; setTimeout(() => URL.revokeObjectURL(old), 60000); }
    });
  }

  return { init, render };
})();
