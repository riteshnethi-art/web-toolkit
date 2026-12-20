// Web Toolkit — Search module
// Drop-in full-text search for any page or site, powered by MiniSearch.
// No build step, no server: documents are indexed in the browser.
//
// Usage (quickest):
//   import { mountSearch } from './search.js'
//   mountSearch(document.getElementById('search'), {
//     documents: [{ id: 1, title: 'Hello', body: 'World', tags: ['demo'], url: '/hello' }]
//   })
//
// Usage (custom UI):
//   import { createSearchEngine } from './search.js'
//   const engine = createSearchEngine({ documents })
//   const results = engine.search('hello')

import MiniSearch from 'https://cdn.jsdelivr.net/npm/minisearch@7/+esm'

const DEFAULTS = {
  fields: ['title', 'body', 'tags'],
  storeFields: ['title', 'body', 'tags', 'url'],
  idField: 'id'
}

/**
 * Build a search index over an array of documents.
 * Every document needs a unique `id` and the configured fields.
 */
export function createSearchEngine({ documents = [], fields, storeFields, idField, searchOptions = {} } = {}) {
  const config = {
    fields: fields || DEFAULTS.fields,
    storeFields: storeFields || DEFAULTS.storeFields,
    idField: idField || DEFAULTS.idField,
    searchOptions: {
      prefix: true,
      fuzzy: 0.2,
      boost: { title: 2 },
      ...searchOptions
    }
  }

  const mini = new MiniSearch(config)
  mini.addAll(documents)

  return {
    search(query, options) {
      const q = String(query || '').trim()
      if (!q) return []
      return mini.search(q, options)
    },
    addAll(docs) {
      mini.addAll(docs)
    },
    removeAll() {
      mini.removeAll()
    },
    setDocuments(docs) {
      mini.removeAll()
      mini.addAll(docs)
    },
    get size() {
      return mini.documentCount
    },
    raw: mini
  }
}

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]))
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Escape text and wrap query matches in <mark>. Safe to inject as HTML.
 */
export function highlight(text, query) {
  const plain = String(text ?? '')
  const terms = [...new Set(
    String(query || '').toLowerCase().split(/\s+/).filter(Boolean)
  )]
  if (!terms.length) return escapeHtml(plain)

  const pattern = terms
    .map(escapeRegExp)
    .sort((a, b) => b.length - a.length)
    .join('|')
  const re = new RegExp(`(${pattern})`, 'gi')

  let out = ''
  let last = 0
  let match
  while ((match = re.exec(plain)) !== null) {
    out += escapeHtml(plain.slice(last, match.index))
    out += '<mark>' + escapeHtml(match[0]) + '</mark>'
    last = match.index + match[0].length
    if (match[0].length === 0) re.lastIndex++
  }
  out += escapeHtml(plain.slice(last))
  return out
}

/**
 * Cut a short excerpt around the first query match.
 */
export function snippet(text, query, { length = 160 } = {}) {
  const plain = String(text || '').replace(/\s+/g, ' ').trim()
  if (!plain) return ''
  const terms = String(query || '').toLowerCase().split(/\s+/).filter(Boolean)
  const lower = plain.toLowerCase()
  let idx = -1
  for (const term of terms) {
    const found = lower.indexOf(term)
    if (found !== -1 && (idx === -1 || found < idx)) idx = found
  }
  if (idx === -1) idx = 0

  const start = Math.max(0, idx - 40)
  let end = Math.min(plain.length, start + length)
  if (end < plain.length) {
    const space = plain.lastIndexOf(' ', end)
    if (space > start + 40) end = space
  }
  const prefix = start > 0 ? '…' : ''
  const suffix = end < plain.length ? '…' : ''
  return prefix + plain.slice(start, end).trim() + suffix
}

/**
 * Render a complete search box + results list inside `container`.
 *
 * @param {HTMLElement} container
 * @param {{
 *   documents?: Array<object>,
 *   engine?: ReturnType<typeof createSearchEngine>,
 *   fields?: string[], storeFields?: string[], idField?: string,
 *   placeholder?: string, limit?: number,
 *   onSelect?: (result: object) => void
 * }} options
 */
export function mountSearch(container, {
  documents = [],
  engine,
  fields,
  storeFields,
  idField,
  placeholder = 'Search…',
  limit = 8,
  onSelect
} = {}) {
  const search = engine || createSearchEngine({ documents, fields, storeFields, idField })
  let activeIndex = -1
  let currentResults = []
  let debounceTimer = null

  container.innerHTML = ''
  container.classList.add('search-shell')

  const inputWrap = document.createElement('div')
  inputWrap.className = 'search-input-wrap'
  inputWrap.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
         stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7"></circle>
      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>`

  const input = document.createElement('input')
  input.type = 'search'
  input.className = 'search-input'
  input.placeholder = placeholder
  input.autocomplete = 'off'
  input.spellcheck = false
  input.setAttribute('aria-label', placeholder)
  input.setAttribute('role', 'combobox')
  input.setAttribute('aria-expanded', 'false')
  input.setAttribute('aria-controls', 'toolkit-search-results')

  const meta = document.createElement('div')
  meta.className = 'search-meta'
  const countEl = document.createElement('span')
  const hintEl = document.createElement('span')
  hintEl.className = 'small'
  hintEl.textContent = '↑ ↓ navigate · Enter open'
  hintEl.hidden = true
  meta.append(countEl, hintEl)

  const list = document.createElement('ul')
  list.className = 'search-results'
  list.id = 'toolkit-search-results'
  list.setAttribute('role', 'listbox')

  inputWrap.append(input)
  container.append(inputWrap, meta, list)

  function setActive(index) {
    const items = [...list.children]
    if (!items.length) return
    activeIndex = Math.max(0, Math.min(index, items.length - 1))
    items.forEach((el, i) => {
      el.classList.toggle('active', i === activeIndex)
      el.setAttribute('aria-selected', i === activeIndex ? 'true' : 'false')
    })
    items[activeIndex].scrollIntoView({ block: 'nearest' })
  }

  function choose(result) {
    if (!result) return
    if (typeof onSelect === 'function') {
      onSelect(result)
    } else if (result.url) {
      window.location.href = result.url
    }
    container.dispatchEvent(new CustomEvent('toolkit:select', { detail: result, bubbles: true }))
  }

  function render(query, results) {
    list.innerHTML = ''
    activeIndex = -1
    currentResults = results

    if (!query) {
      countEl.textContent = ''
      hintEl.hidden = true
      input.setAttribute('aria-expanded', 'false')
      return
    }
    if (!results.length) {
      countEl.textContent = `No matches for “${query}”`
      hintEl.hidden = true
      input.setAttribute('aria-expanded', 'false')
      return
    }

    countEl.textContent = `${results.length} result${results.length === 1 ? '' : 's'} for “${query}”`
    hintEl.hidden = false
    input.setAttribute('aria-expanded', 'true')

    for (const result of results.slice(0, limit)) {
      const li = document.createElement('li')
      li.className = 'result-item'
      li.setAttribute('role', 'option')
      li.setAttribute('aria-selected', 'false')

      const title = document.createElement('div')
      title.className = 'r-title'
      title.innerHTML = highlight(result.title || String(result.id ?? ''), query)

      const body = document.createElement('div')
      body.className = 'r-snippet'
      body.innerHTML = highlight(snippet(result.body, query), query)

      li.append(title, body)

      if (Array.isArray(result.tags) && result.tags.length) {
        const tags = document.createElement('div')
        tags.className = 'r-tags'
        for (const tag of result.tags) {
          const chip = document.createElement('span')
          chip.className = 'tag'
          chip.textContent = tag
          tags.appendChild(chip)
        }
        li.appendChild(tags)
      }

      li.addEventListener('click', () => choose(result))
      li.addEventListener('mousemove', () => {
        const idx = [...list.children].indexOf(li)
        if (idx !== activeIndex) setActive(idx)
      })
      list.appendChild(li)
    }
  }

  function runSearch() {
    const query = input.value.trim()
    render(query, query ? search.search(query) : [])
  }

  input.addEventListener('input', () => {
    clearTimeout(debounceTimer)
    debounceTimer = setTimeout(runSearch, 120)
  })

  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (currentResults.length) setActive(activeIndex + 1)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (currentResults.length) setActive(activeIndex - 1)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (activeIndex === -1) {
        if (currentResults[0]) choose(currentResults[0])
      } else {
        choose(currentResults[activeIndex])
      }
    } else if (event.key === 'Escape') {
      input.value = ''
      runSearch()
    }
  })

  return {
    engine: search,
    input,
    focus: () => input.focus(),
    clear: () => {
      input.value = ''
      runSearch()
    },
    setDocuments: (docs) => {
      search.setDocuments(docs)
      runSearch()
    },
    refresh: runSearch
  }
}
