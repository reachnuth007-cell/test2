/*
 * Saving data in the browser.
 *  - localStorage: theme, studied lessons, notes, document details (small text).
 *  - IndexedDB: uploaded files (can be large; localStorage cannot hold them).
 */
const Store = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem('studyhub.' + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  },
  /* Returns false if the browser refused to save (storage full or blocked). */
  set(key, value) {
    try { localStorage.setItem('studyhub.' + key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }
};

const FileStore = {
  open() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open('studyhub', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('files');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  },
  /* Run one operation and resolve only once the transaction has committed. */
  async run(mode, operation) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('files', mode);
      const req = operation(tx.objectStore('files'));
      tx.oncomplete = () => { db.close(); resolve(req.result); };
      tx.onabort = tx.onerror = () => { db.close(); reject(tx.error); };
    });
  },
  save(id, file) { return this.run('readwrite', s => s.put(file, id)); },
  load(id) { return this.run('readonly', s => s.get(id)); },
  remove(id) { return this.run('readwrite', s => s.delete(id)); }
};

/* Tiny DOM helper. Text is always inserted as text, never as HTML. */
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key === 'class') node.className = value;
    else node.setAttribute(key, value);
  }
  node.append(...children);
  return node;
}
const $ = selector => document.querySelector(selector);
