// Sample corpus for the search demo.
// Swap this out for your own documents: any array of
// { id, title, body, tags, url } objects works.

export const documents = [
  {
    id: 'html',
    title: 'HTML basics',
    tags: ['html', 'markup', 'web'],
    body: 'HTML describes the structure of a page with elements such as headings, paragraphs, lists, links and images. Elements nest inside each other to form a tree, and attributes like href and src configure each element. Semantic tags such as header, main, nav and footer make pages easier to read for assistive technology and search engines.',
    url: 'https://developer.mozilla.org/en-US/docs/Web/HTML'
  },
  {
    id: 'css',
    title: 'CSS layout and design',
    tags: ['css', 'design', 'layout'],
    body: 'CSS controls presentation: colours, spacing, typography and layout. Flexbox distributes items along one axis, while grid arranges them in rows and columns. Custom properties, media queries and clamp() make responsive design straightforward without a framework.',
    url: 'https://developer.mozilla.org/en-US/docs/Web/CSS'
  },
  {
    id: 'javascript',
    title: 'JavaScript fundamentals',
    tags: ['javascript', 'programming'],
    body: 'JavaScript runs in every browser and powers interactive pages. Modern syntax includes let and const, arrow functions, template literals, destructuring and modules. Prefer immutable data: build new objects with the spread operator instead of mutating existing ones.',
    url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript'
  },
  {
    id: 'dom',
    title: 'Working with the DOM',
    tags: ['javascript', 'dom', 'browser'],
    body: 'The Document Object Model is a live tree of the page. querySelector and querySelectorAll find elements, addEventListener subscribes to events, and textContent sets text safely. Avoid building HTML strings from untrusted input because that invites cross-site scripting.',
    url: 'https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model'
  },
  {
    id: 'fetch',
    title: 'Fetching data with fetch()',
    tags: ['javascript', 'http', 'api'],
    body: 'The fetch API makes HTTP requests and returns a promise for a Response. Check response.ok before parsing JSON, and pass an AbortController signal to cancel slow requests. Streaming responses can be read chunk by chunk with response.body.getReader().',
    url: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API'
  },
  {
    id: 'async',
    title: 'Async and await',
    tags: ['javascript', 'async', 'promises'],
    body: 'Async functions always return a promise and let you write asynchronous code in a linear style. Wrap awaits in try/catch to handle failures, and run independent tasks together with Promise.all. Never leave a rejected promise unhandled — it hides bugs.',
    url: 'https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Asynchronous'
  },
  {
    id: 'git',
    title: 'Git version control',
    tags: ['git', 'version control', 'workflow'],
    body: 'Git records snapshots of a project so you can travel back in time. Commit early and often with clear messages, work on feature branches, and review diffs before pushing. git status, git diff and git log are the three commands you will use most.',
    url: 'https://git-scm.com/doc'
  },
  {
    id: 'github-pages',
    title: 'Deploying with GitHub Pages',
    tags: ['deploy', 'github', 'static'],
    body: 'GitHub Pages serves static files straight from a repository branch or from GitHub Actions. Enable it in Settings → Pages, pick the branch and folder, and the site goes live at username.github.io/repo. No build step is required for plain HTML, CSS and JavaScript.',
    url: 'https://docs.github.com/en/pages'
  },
  {
    id: 'ocr',
    title: 'Optical character recognition (OCR)',
    tags: ['ocr', 'images', 'text'],
    body: 'OCR converts images of text into machine-readable characters. Engines detect text regions, segment lines and words, then classify glyphs. Accuracy depends on image resolution, contrast, skew and language; 300 DPI scans usually recognise far better than phone photos.',
    url: 'https://en.wikipedia.org/wiki/Optical_character_recognition'
  },
  {
    id: 'tesseract',
    title: 'Tesseract.js in the browser',
    tags: ['ocr', 'tesseract', 'wasm'],
    body: 'Tesseract.js compiles the Tesseract OCR engine to WebAssembly and runs it in a web worker. createWorker loads a language model such as eng or hin, then worker.recognize accepts a File, Blob, URL or canvas. Everything runs locally, so images never leave the device.',
    url: 'https://tesseract.projectnaptha.com/'
  },
  {
    id: 'minisearch',
    title: 'Client-side search with MiniSearch',
    tags: ['search', 'index', 'javascript'],
    body: 'MiniSearch builds an in-memory full-text index in JavaScript. Configure fields to index, store fields to retrieve, then call addAll with your documents. Queries support prefix matching, fuzzy tolerance and field boosting — ideal for documentation, notes and small catalogues.',
    url: 'https://lucaong.github.io/minisearch/'
  },
  {
    id: 'pagefind',
    title: 'Pagefind for static sites',
    tags: ['search', 'static', 'build'],
    body: 'Pagefind indexes a built static site and ships a tiny search bundle that loads index fragments on demand. It is a good choice when you need to search hundreds of pages without maintaining a server, and it works on GitHub Pages, Netlify and Cloudflare Pages.',
    url: 'https://pagefind.app/'
  },
  {
    id: 'chatbot',
    title: 'Building an AI chatbot',
    tags: ['ai', 'chat', 'llm'],
    body: 'A chat interface streams tokens from a language model and renders Markdown as it arrives. Keep API keys on a server proxy, never in the browser. Persist conversations locally, cap the history you resend, and sanitize model output before injecting it into the page.',
    url: 'https://openrouter.ai/docs'
  },
  {
    id: 'openrouter',
    title: 'OpenRouter API',
    tags: ['ai', 'api', 'models'],
    body: 'OpenRouter exposes many language models behind one OpenAI-compatible endpoint. Send a POST to /api/v1/chat/completions with a model id and stream true to receive server-sent events. Free model variants are available, making it a cheap way to prototype.',
    url: 'https://openrouter.ai/docs'
  },
  {
    id: 'markdown',
    title: 'Markdown rendering',
    tags: ['markdown', 'html', 'content'],
    body: 'Markdown turns plain text into HTML using simple conventions: hashes for headings, asterisks for emphasis, backticks for code. Libraries such as marked parse it quickly. Always sanitize the resulting HTML because Markdown permits raw HTML by default.',
    url: 'https://commonmark.org/help/'
  },
  {
    id: 'xss',
    title: 'Cross-site scripting (XSS)',
    tags: ['security', 'xss', 'html'],
    body: 'XSS happens when untrusted data reaches the DOM as HTML or JavaScript. Prefer textContent over innerHTML, escape interpolated values, and sanitize rich HTML with DOMPurify. A strict Content-Security-Policy adds a second layer of defence.',
    url: 'https://owasp.org/www-community/attacks/xss/'
  },
  {
    id: 'dompurify',
    title: 'Sanitizing HTML with DOMPurify',
    tags: ['security', 'html', 'sanitize'],
    body: 'DOMPurify removes dangerous markup and attributes from HTML strings. Call DOMPurify.sanitize(html) before assigning to innerHTML, especially for model output or user comments. It is fast, maintained, and works in every modern browser.',
    url: 'https://github.com/cure53/DOMPurify'
  },
  {
    id: 'express',
    title: 'Express server basics',
    tags: ['node', 'express', 'server'],
    body: 'Express is a minimal Node.js web framework. express.json parses request bodies, express.static serves files, and routes map paths to handlers. For APIs, validate inputs, add rate limiting, and keep secrets in environment variables loaded with dotenv.',
    url: 'https://expressjs.com/'
  },
  {
    id: 'sse',
    title: 'Server-sent events (SSE)',
    tags: ['streaming', 'http', 'events'],
    body: 'SSE streams text events from server to browser over a long-lived HTTP response. Each event is a line starting with data: followed by a blank line. It is the standard way AI chat apps stream tokens, and the browser can consume it with fetch plus a ReadableStream reader.',
    url: 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events'
  },
  {
    id: 'localstorage',
    title: 'localStorage and persistence',
    tags: ['browser', 'storage', 'javascript'],
    body: 'localStorage stores strings per origin with no expiry. JSON.stringify before saving and JSON.parse after loading, and always guard the parse in try/catch. It suits settings and small chat histories; larger data belongs in IndexedDB.',
    url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage'
  },
  {
    id: 'pwa',
    title: 'Progressive web apps',
    tags: ['pwa', 'offline', 'manifest'],
    body: 'A PWA adds a web app manifest and a service worker so a site can install to the home screen and work offline. Cache static assets on install, serve them from cache on fetch, and update the cache version on each release.',
    url: 'https://web.dev/explore/progressive-web-apps'
  },
  {
    id: 'accessibility',
    title: 'Accessibility essentials',
    tags: ['a11y', 'html', 'ux'],
    body: 'Use semantic elements, label every input, keep focus styles visible, and make interactive elements reachable by keyboard. Colour contrast should meet WCAG AA. aria-live regions announce dynamic updates such as search results and OCR progress.',
    url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility'
  },
  {
    id: 'performance',
    title: 'Web performance',
    tags: ['performance', 'loading', 'images'],
    body: 'Ship less JavaScript, compress images, and defer non-critical scripts. Measure with Lighthouse and the Performance panel. Lazy-load heavy libraries such as OCR engines only when the user opens the relevant tool.',
    url: 'https://web.dev/learn/performance'
  },
  {
    id: 'toolkit',
    title: 'About this toolkit',
    tags: ['toolkit', 'overview', 'reuse'],
    body: 'Web Toolkit is a collection of self-contained browser features — OCR, search and more — that you can copy into any project. Each module is plain ES modules plus shared CSS, with no framework, no bundler and no backend. Deploy the folder as static files and it works.',
    url: '../index.html'
  }
]
