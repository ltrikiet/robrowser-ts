import './style.css'

import { decodeEntry, formatPreview, GrfError, parseGrfV200 } from './grf'
import type { GrfArchive, GrfEntry } from './grf'

type UiState = {
  archive: GrfArchive | null
  filteredEntries: GrfEntry[]
  selectedEntryPath: string | null
}

const state: UiState = {
  archive: null,
  filteredEntries: [],
  selectedEntryPath: null,
}

const app = document.querySelector<HTMLDivElement>('#app')

if (!app) {
  throw new Error('Missing #app root element.')
}

app.innerHTML = `
  <main class="layout">
    <section class="panel panel-upload">
      <div>
        <p class="eyebrow">Ragnarok Browser Toolkit</p>
        <h1>GRF Reader</h1>
        <p class="sub">Upload a pre-renewal GRF and inspect decoded entries directly in browser.</p>
      </div>
      <div class="upload-row">
        <label class="upload-btn">
          <input id="grf-file" type="file" accept=".grf" />
          Choose GRF File
        </label>
        <input id="search" type="search" placeholder="Search path, eg data\\texture\\" disabled />
      </div>
      <p id="status" class="status">Waiting for GRF input.</p>
      <p class="hint">Note: encrypted GRF entries are detected and reported as unsupported in this first version.</p>
    </section>

    <section class="grid">
      <article class="panel panel-list">
        <div class="panel-head">
          <h2>Entries</h2>
          <span id="entry-count" class="badge">0</span>
        </div>
        <ul id="entry-list" class="entry-list"></ul>
      </article>

      <article class="panel panel-preview">
        <div class="panel-head">
          <h2>Decoded Preview</h2>
          <button id="decode-btn" type="button" disabled>Decode selected</button>
        </div>
        <p id="selected-path" class="selected-path">No entry selected.</p>
        <pre id="preview" class="preview"></pre>
      </article>
    </section>
  </main>
`

function getRequiredElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector)
  if (!element) {
    throw new Error(`Missing required UI element: ${selector}`)
  }

  return element
}

const fileInput = getRequiredElement<HTMLInputElement>('#grf-file')
const searchInput = getRequiredElement<HTMLInputElement>('#search')
const statusText = getRequiredElement<HTMLParagraphElement>('#status')
const entryCount = getRequiredElement<HTMLSpanElement>('#entry-count')
const entryList = getRequiredElement<HTMLUListElement>('#entry-list')
const decodeButton = getRequiredElement<HTMLButtonElement>('#decode-btn')
const preview = getRequiredElement<HTMLPreElement>('#preview')
const selectedPathText = getRequiredElement<HTMLParagraphElement>('#selected-path')

function setStatus(message: string, type: 'info' | 'error' = 'info'): void {
  statusText.textContent = message
  statusText.dataset.type = type
}

function selectedEntry(): GrfEntry | null {
  if (!state.archive || !state.selectedEntryPath) {
    return null
  }

  return state.archive.entries.find((entry) => entry.path === state.selectedEntryPath) ?? null
}

function renderEntryList(): void {
  entryList.innerHTML = ''
  entryCount.textContent = String(state.filteredEntries.length)

  if (state.filteredEntries.length === 0) {
    const empty = document.createElement('li')
    empty.className = 'entry-empty'
    empty.textContent = 'No entries match your filter.'
    entryList.append(empty)
    return
  }

  const fragment = document.createDocumentFragment()

  for (const entry of state.filteredEntries.slice(0, 2000)) {
    const li = document.createElement('li')
    li.className = 'entry-item'
    li.textContent = entry.path
    li.title = `${entry.path} (${entry.realSize} bytes)`
    li.dataset.path = entry.path

    if (entry.path === state.selectedEntryPath) {
      li.classList.add('active')
    }

    fragment.append(li)
  }

  entryList.append(fragment)
}

function syncSelection(): void {
  const entry = selectedEntry()
  const hasSelection = Boolean(entry)

  decodeButton.disabled = !hasSelection
  selectedPathText.textContent = hasSelection
    ? `${entry?.path} (${entry?.realSize} bytes)`
    : 'No entry selected.'
}

function applyFilter(query: string): void {
  if (!state.archive) {
    state.filteredEntries = []
    renderEntryList()
    syncSelection()
    return
  }

  const normalized = query.trim().toLowerCase()

  state.filteredEntries = normalized
    ? state.archive.entries.filter((entry) => entry.path.includes(normalized))
    : state.archive.entries

  if (state.selectedEntryPath && !state.filteredEntries.some((entry) => entry.path === state.selectedEntryPath)) {
    state.selectedEntryPath = null
  }

  renderEntryList()
  syncSelection()
}

async function onFileChange(file: File): Promise<void> {
  setStatus(`Parsing ${file.name}...`)
  searchInput.disabled = true
  decodeButton.disabled = true
  preview.textContent = ''

  try {
    const archive = await parseGrfV200(file)
    state.archive = archive
    state.selectedEntryPath = null
    state.filteredEntries = archive.entries

    renderEntryList()
    syncSelection()

    searchInput.value = ''
    searchInput.disabled = false
    setStatus(`Loaded ${archive.entries.length} entries from ${file.name}.`)
  } catch (error) {
    state.archive = null
    state.filteredEntries = []
    state.selectedEntryPath = null

    renderEntryList()
    syncSelection()
    searchInput.disabled = true

    const message =
      error instanceof GrfError
        ? `${error.code}: ${error.message}`
        : error instanceof Error
          ? error.message
          : String(error)

    setStatus(message, 'error')
  }
}

async function decodeSelected(): Promise<void> {
  const archive = state.archive
  const entry = selectedEntry()

  if (!archive || !entry) {
    return
  }

  setStatus(`Decoding ${entry.path}...`)
  decodeButton.disabled = true

  try {
    const result = await decodeEntry(archive, entry)
    const rendered = formatPreview(result)
    preview.textContent = rendered.content
    setStatus(`Decoded ${entry.path} (${rendered.mode} mode).`)
  } catch (error) {
    const message =
      error instanceof GrfError
        ? `${error.code}: ${error.message}`
        : error instanceof Error
          ? error.message
          : String(error)

    preview.textContent = ''
    setStatus(message, 'error')
  } finally {
    decodeButton.disabled = false
  }
}

fileInput.addEventListener('change', () => {
  const file = fileInput.files?.[0]
  if (!file) {
    return
  }

  void onFileChange(file)
})

searchInput.addEventListener('input', () => {
  applyFilter(searchInput.value)
})

entryList.addEventListener('click', (event) => {
  const target = event.target
  if (!(target instanceof HTMLElement)) {
    return
  }

  const li = target.closest<HTMLLIElement>('li.entry-item')
  if (!li) {
    return
  }

  state.selectedEntryPath = li.dataset.path ?? null
  renderEntryList()
  syncSelection()
})

decodeButton.addEventListener('click', () => {
  void decodeSelected()
})
