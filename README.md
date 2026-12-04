# Study Hub

A study dashboard in plain HTML, CSS and JavaScript. No build step, no dependencies.

## File structure

    study-hub/
    ├── .vscode/            VS Code settings, run configurations, recommended extension
    ├── index.html          page layout: lessons, reader, documents, dialogs
    ├── css/styles.css      colours (top of file), layout, dark mode, mobile
    ├── js/
    │   ├── data.js         YOUR CONTENT: lessons, sample documents, subject colours
    │   ├── storage.js      localStorage, IndexedDB and a small DOM helper
    │   ├── lessons.js      lesson hub, progress, reader, notes
    │   ├── documents.js    library, filters, add, preview, delete
    │   └── app.js          theme toggle and page routing
    ├── files/              documents shipped with the site
    └── README.md

## Open in VS Code

1. Unzip `study-hub.zip`.
2. In VS Code choose **File > Open Folder** and pick the `study-hub` folder (the one containing `index.html`).
3. Install the recommended **Live Server** extension when prompted (or search for it in Extensions).
4. Click **Go Live** in the bottom bar. The site opens at http://127.0.0.1:5500 and reloads when you save.

Without the extension: press **F5** and run "Study Hub in Chrome" or "Study Hub in Edge".
Choose one method and keep to it, because each keeps its own saved notes.

## Run it without VS Code

Unzip, then double-click `index.html`. Or serve it locally (recommended):

    cd study-hub
    python3 -m http.server 8000      # then open http://localhost:8000

## Deploy it

Upload the folder as it is to any static host:

- **Netlify:** drag the folder onto https://app.netlify.com/drop
- **GitHub Pages:** push the folder contents to a repository, then Settings > Pages > Deploy from a branch
- **Vercel / Cloudflare Pages:** import the repository; no build command

Anything in `files/` becomes public once deployed.

## Add content

- **Lesson:** copy a block in `LESSONS` in `js/data.js` and give it a new `id`. Add a colour in `SUBJECT_COLORS` for a new subject.
- **Document, just for you:** use "Add document" in the site (upload or link).
- **Document, for everyone who visits:** put the file in `files/` and add an entry to `SAMPLE_DOCS`. Its `id` must start with `s-`.

## Where your data lives

Notes, progress, theme and added documents stay in **this browser only**.

- They do not sync between devices.
- Clearing site data deletes them, so keep your original files.
- Opening the site from a different address (double-click vs localhost vs deployed) starts with separate data.
- A deleted sample document stays hidden. To restore samples, remove `studyhub.hiddenSamples` in the browser's developer tools.

## Previews

| Type | Behaviour |
|---|---|
| PDF | Shown in the window. Some phone browsers cannot; use "Open in new tab". |
| Images, .txt, .md, .csv | Shown in the window (Markdown as plain text) |
| Google Drive / Docs / Slides / Sheets links | Embedded preview; the file's sharing settings must allow you to view it |
| Uploaded .pptx, .docx and others | Download only |
| Other web links | Open in a new tab |

A web page cannot open a path such as `C:\notes.pdf` for security reasons. Upload the file instead.

Fonts load from Google Fonts; offline, system fonts are used.
