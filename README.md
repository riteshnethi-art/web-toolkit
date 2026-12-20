# Web Toolkit

Drop-in building blocks for websites — OCR, search and more. Each tool is a
self-contained folder of plain ES modules plus one shared CSS file. No
framework, no bundler, no backend, no build step.

**Live demo:** open `index.html` (or deploy the folder anywhere static).

## Tools

| Tool | Folder | Needs a key? | What it does |
| --- | --- | --- | --- |
| OCR | `ocr/` | No | Image → text with Tesseract.js, fully on-device, 30+ languages |
| Search | `search/` | No | In-browser full-text search with MiniSearch, drop-in search box |
| Chatbot | *planned* | OpenRouter key | Streaming AI chat (being folded in from the DeepSeek build) |

## Quick start

```bash
git clone https://github.com/riteshnethi-art/web-toolkit.git
cd web-toolkit
npx serve .          # or: python -m http.server 8000
```

Then open the URL it prints. No install step is required — the demos load
their libraries (Tesseract.js, MiniSearch) from a CDN on first use.

## Using a tool in your project

Copy the tool's folder next to your page and import the module. That's it.

### OCR

```html
<input type="file" id="image" accept="image/*">
<pre id="out"></pre>

<script type="module">
  import { recognize } from './ocr/ocr.js'

  const file = document.getElementById('image').files[0]
  const { text, confidence } = await recognize(file, {
    lang: 'eng', // any Tesseract code, or a combo like 'eng+hin'
    onProgress: (m) => console.log(m.status, m.progress)
  })
  document.getElementById('out').textContent = text
</script>
```

Exports: `recognize(source, options)`, `recognizeAll(sources, options)`,
`warmUp(lang)`, `terminate(lang?)`, `LANGUAGES`.

- Sources: `File`, `Blob`, data URL, `HTMLImageElement`, `HTMLCanvasElement`.
- One worker per language is cached and reused; calls for the same language
  queue up instead of colliding.
- First run downloads the language model (a few MB); the browser caches it.
- **Auto-upscale:** small images are scaled to `targetWidth` (default 1600px)
  before recognition. On a 746px test page this lifted confidence from 66% to
  91% and recovered the headline Tesseract missed. Disable with `upscale: false`.
- `psm` (default `'3'`, automatic page segmentation) is passed through to
  Tesseract if you need a different layout mode (`'6'` for a single text block).

### Search

```html
<div id="search"></div>

<script type="module">
  import { mountSearch } from './search/search.js'

  mountSearch(document.getElementById('search'), {
    documents: [
      { id: 1, title: 'Hello world', body: '…', tags: ['demo'], url: '/hello' }
    ],
    placeholder: 'Search…',
    onSelect: (result) => console.log(result)
  })
</script>
```

Exports: `createSearchEngine`, `mountSearch`, `highlight`, `snippet`,
`escapeHtml`.

- Index any array of `{ id, title, body, tags, url }` objects.
- `mountSearch` renders the input, live results, highlighted snippets and
  keyboard navigation (↑ ↓ Enter Esc).
- Need to index a whole static site? Swap in
  [Pagefind](https://pagefind.app/) — same UX, build-time indexing.

## Deploying

Everything is static, so any host works:

- **GitHub Pages** — Settings → Pages → deploy from branch, folder `/ (root)`.
- **Netlify / Cloudflare Pages / Vercel** — point at the repo, no build command.
- **Local** — `npx serve .`

> Note: OCR downloads its language model from a CDN, so it needs network
> access on first use. Search works fully offline once the page is loaded.

## Project layout

```
web-toolkit/
├── index.html          landing page
├── assets/toolkit.css  shared design system
├── ocr/
│   ├── ocr.js          reusable module
│   └── index.html      demo (drop, paste, batch, copy, download)
└── search/
    ├── search.js       reusable module + UI component
    ├── data.js         sample corpus
    └── index.html      demo
```

## Roadmap

- [ ] Fold the DeepSeek/OpenRouter chatbot into `chat/` with the fixed proxy
- [ ] Optional Pagefind adapter for site-wide search
- [ ] Shareable config presets (`toolkit.config.js`)

## License

MIT — see [LICENSE](./LICENSE).
