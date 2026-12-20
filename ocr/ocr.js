// Web Toolkit — OCR module
// Thin, dependency-free wrapper over Tesseract.js (loaded from a CDN on
// first use, then cached by the browser and by Tesseract's own IndexedDB
// cache). Works in any page; no build step, no API key, no server.
//
// Usage:
//   import { recognize, terminate } from './ocr.js'
//
//   const { text, confidence } = await recognize(file, {
//     lang: 'eng',
//     onProgress: (m) => console.log(m.status, m.progress)
//   })
//
// Languages: pass any Tesseract language code ('eng', 'hin', 'chi_sim', …)
// or a combo like 'eng+hin'. See LANGUAGES below for common ones.

const TESSERACT_URL = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js'

export const LANGUAGES = [
  { code: 'eng', label: 'English' },
  { code: 'hin', label: 'हिन्दी (Hindi)' },
  { code: 'urd', label: 'اردو (Urdu)' },
  { code: 'ben', label: 'বাংলা (Bengali)' },
  { code: 'tam', label: 'தமிழ் (Tamil)' },
  { code: 'tel', label: 'తెలుగు (Telugu)' },
  { code: 'kan', label: 'ಕನ್ನಡ (Kannada)' },
  { code: 'mal', label: 'മലയാളം (Malayalam)' },
  { code: 'spa', label: 'Español (Spanish)' },
  { code: 'fra', label: 'Français (French)' },
  { code: 'deu', label: 'Deutsch (German)' },
  { code: 'por', label: 'Português (Portuguese)' },
  { code: 'ita', label: 'Italiano (Italian)' },
  { code: 'rus', label: 'Русский (Russian)' },
  { code: 'ara', label: 'العربية (Arabic)' },
  { code: 'chi_sim', label: '简体中文 (Chinese Simplified)' },
  { code: 'chi_tra', label: '繁體中文 (Chinese Traditional)' },
  { code: 'jpn', label: '日本語 (Japanese)' },
  { code: 'kor', label: '한국어 (Korean)' },
  { code: 'vie', label: 'Tiếng Việt (Vietnamese)' },
  { code: 'tha', label: 'ไทย (Thai)' },
  { code: 'tur', label: 'Türkçe (Turkish)' },
  { code: 'pol', label: 'Polski (Polish)' },
  { code: 'nld', label: 'Nederlands (Dutch)' },
  { code: 'ind', label: 'Bahasa Indonesia' },
  { code: 'ukr', label: 'Українська (Ukrainian)' },
  { code: 'heb', label: 'עברית (Hebrew)' },
  { code: 'ell', label: 'Ελληνικά (Greek)' },
  { code: 'swe', label: 'Svenska (Swedish)' },
  { code: 'ces', label: 'Čeština (Czech)' }
]

let loader = null

/** Inject the Tesseract.js script once and resolve with the global. */
function loadTesseract() {
  if (typeof window !== 'undefined' && window.Tesseract) {
    return Promise.resolve(window.Tesseract)
  }
  if (!loader) {
    loader = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = TESSERACT_URL
      script.async = true
      script.onload = () => {
        if (window.Tesseract) resolve(window.Tesseract)
        else reject(new Error('Tesseract.js loaded but did not register'))
      }
      script.onerror = () => {
        loader = null
        reject(new Error('Could not load Tesseract.js from the CDN — check your connection'))
      }
      document.head.appendChild(script)
    })
  }
  return loader
}

// One worker per language, reused across calls. Each entry keeps a queue so
// concurrent calls for the same language never interleave inside one worker.
const entries = new Map()

function getEntry(lang) {
  let entry = entries.get(lang)
  if (!entry) {
    entry = { worker: null, progress: null, queue: Promise.resolve() }
    entries.set(lang, entry)
  }
  return entry
}

function enqueue(entry, task) {
  const run = entry.queue.then(task, task)
  // Keep the chain alive even if a job rejects, but hand the real promise back.
  entry.queue = run.catch(() => {})
  return run
}

/**
 * Run OCR on an image.
 * @param {File|Blob|string|HTMLImageElement|HTMLCanvasElement} source
 * @param {{ lang?: string, onProgress?: (m: {status: string, progress: number}) => void }} options
 * @returns {Promise<{ text: string, confidence: number, words: number }>}
 */
export async function recognize(source, { lang = 'eng', onProgress } = {}) {
  const entry = getEntry(lang)
  return enqueue(entry, async () => {
    // Set the progress sink before the worker boots so first-run downloads
    // (core wasm + language data) also report progress.
    entry.progress = typeof onProgress === 'function' ? onProgress : null
    try {
      const Tesseract = await loadTesseract()
      if (!entry.worker) {
        entry.worker = Tesseract.createWorker(lang, 1, {
          logger: (m) => {
            if (entry.progress) entry.progress(m)
          }
        }).catch((err) => {
          // Do not cache a failed boot — let the next call retry.
          entry.worker = null
          throw err
        })
      }
      const worker = await entry.worker
      const { data } = await worker.recognize(source)
      return {
        text: String(data.text || '').trim(),
        confidence: Number(data.confidence) || 0,
        words: Array.isArray(data.words) ? data.words.length : 0
      }
    } finally {
      entry.progress = null
    }
  })
}

/**
 * Run OCR on several images sequentially with the same language.
 * @param {Array<File|Blob|string>} sources
 * @param {{ lang?: string, onProgress?: (m: object, index: number, total: number) => void }} options
 */
export async function recognizeAll(sources, { lang = 'eng', onProgress } = {}) {
  const results = []
  for (let i = 0; i < sources.length; i++) {
    const source = sources[i]
    const result = await recognize(source, {
      lang,
      onProgress: onProgress ? (m) => onProgress(m, i, sources.length) : undefined
    })
    results.push(result)
  }
  return results
}

/** Free the worker(s) for one language or all of them. */
export async function terminate(lang) {
  const targets = lang ? [lang] : [...entries.keys()]
  for (const code of targets) {
    const entry = entries.get(code)
    if (!entry) continue
    entries.delete(code)
    try {
      const worker = await entry.worker
      if (worker) await worker.terminate()
    } catch (_err) {
      // Worker never finished booting — nothing to clean up.
    }
  }
}

/** Preload a language so the first real OCR call feels instant. */
export async function warmUp(lang = 'eng') {
  const entry = getEntry(lang)
  return enqueue(entry, async () => {
    const Tesseract = await loadTesseract()
    if (!entry.worker) {
      entry.worker = Tesseract.createWorker(lang, 1, {
        logger: (m) => {
          if (entry.progress) entry.progress(m)
        }
      }).catch((err) => {
        entry.worker = null
        throw err
      })
    }
    await entry.worker
    return true
  })
}
