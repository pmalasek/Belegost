import { normalize } from './engine.ts'
import * as PWorld from './world.ts'
import * as BWorld from './belegost/world.ts'

export type SaveCampaignId = 'prologue' | 'belegost'

export type AnyGameState = PWorld.State | BWorld.State

export type LogEntry = {
  id: number
  prompt: string
  text: string
  kind?: 'info' | 'win' | 'hint' | 'warn'
}

export type SavedSlot<S extends AnyGameState = AnyGameState> = {
  state: S
  undo: S[]
  log: LogEntry[]
}

export type ManualSave = {
  slot: number
  label: string
  savedAt: string
  room: string
  roomName: string
  moves: number
  itemCount: number
  data: SavedSlot
}

export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export type ExportedSaveFile = {
  format: 'belegost-save-v1'
  campaignId: SaveCampaignId
  savedAt: string
  label?: string
  data: SavedSlot
}

export type MetaCommand =
  | { kind: 'save'; slot: number; label?: string }
  | { kind: 'load'; slot: number }
  | { kind: 'delete'; slot: number }
  | { kind: 'menu' }
  | { kind: 'export' }
  | { kind: 'import' }
  | { kind: 'invalid'; message: string }

export const SAVE_FORMAT = 'belegost-save-v1'
export const MANUAL_SLOT_COUNT = 5

export const CAMPAIGN_STORAGE_KEYS: Record<
  SaveCampaignId,
  { auto: string; manual: string; filePrefix: string; title: string }
> = {
  prologue: {
    auto: 'belegost-nocni-smena-v2',
    manual: 'belegost-nocni-smena-slots-v2',
    filePrefix: 'belegost-prolog',
    title: 'Prolog: Noční směna',
  },
  belegost: {
    auto: 'belegost-1989-full-v3',
    manual: 'belegost-1989-full-slots-v1',
    filePrefix: 'belegost-1989',
    title: 'Belegost (1989)',
  },
}

function defaultStorage(): StorageLike | null {
  try {
    return typeof globalThis !== 'undefined' && 'localStorage' in globalThis ? globalThis.localStorage : null
  } catch {
    return null
  }
}

export function isStorageAvailable(storage: StorageLike | null = defaultStorage()): boolean {
  if (!storage) return false
  try {
    const probe = '__belegost_storage_probe__'
    storage.setItem(probe, '1')
    storage.removeItem(probe)
    return true
  } catch {
    return false
  }
}

export function roomNameFor(campaignId: SaveCampaignId, room: string): string {
  if (campaignId === 'prologue') {
    return PWorld.rooms[room as PWorld.Room]?.name ?? room
  }
  return BWorld.rooms[room as BWorld.Room]?.name ?? room
}

export function startStateFor(campaignId: SaveCampaignId): PWorld.State | BWorld.State {
  if (campaignId === 'prologue') {
    return {
      ...PWorld.start,
      items: [...PWorld.start.items],
      seen: [...PWorld.start.seen],
      taken: [...PWorld.start.taken],
      flags: { ...PWorld.defaultPrologueFlags },
    }
  }
  return {
    ...BWorld.start,
    items: [...BWorld.start.items],
    seen: [...BWorld.start.seen],
    taken: [...BWorld.start.taken],
    flags: { ...BWorld.defaultFlags },
  }
}

export function sanitizeState(campaignId: SaveCampaignId, raw: unknown): PWorld.State | BWorld.State | null {
  if (!raw || typeof raw !== 'object') return null
  const obj = raw as Record<string, unknown>

  if (campaignId === 'prologue') {
    if (typeof obj.room !== 'string' || !(obj.room in PWorld.rooms)) return null
    const room = obj.room as PWorld.Room
    if (!Array.isArray(obj.items)) return null
    const items = obj.items.filter((i): i is PWorld.Thing => typeof i === 'string' && i in PWorld.objects)
    const seenRaw = Array.isArray(obj.seen)
      ? obj.seen.filter((r): r is PWorld.Room => typeof r === 'string' && r in PWorld.rooms)
      : []
    const seen = seenRaw.includes(room) ? seenRaw : [...seenRaw, room]
    const taken = Array.isArray(obj.taken)
      ? obj.taken.filter((i): i is PWorld.Thing => typeof i === 'string' && i in PWorld.objects)
      : [...items]
    const moves = typeof obj.moves === 'number' && Number.isFinite(obj.moves) && obj.moves >= 0 ? Math.floor(obj.moves) : 0
    const open = typeof obj.open === 'boolean' ? obj.open : false
    const message = typeof obj.message === 'string' ? obj.message : ''
    const flags: PWorld.PrologueFlags = { ...PWorld.defaultPrologueFlags }
    if (obj.flags && typeof obj.flags === 'object') {
      const rawFlags = obj.flags as Record<string, unknown>
      for (const key of Object.keys(PWorld.defaultPrologueFlags) as (keyof PWorld.PrologueFlags)[]) {
        if (typeof rawFlags[key] === 'boolean') {
          flags[key] = rawFlags[key] as boolean
        }
      }
    }
    return { room, items, seen, taken, open, flags, moves, message }
  }

  if (typeof obj.room !== 'string' || !(obj.room in BWorld.rooms)) return null
  const room = obj.room as BWorld.Room
  if (!Array.isArray(obj.items)) return null
  const items = obj.items.filter((i): i is BWorld.Thing => typeof i === 'string' && i in BWorld.objects)
  const seenRaw = Array.isArray(obj.seen)
    ? obj.seen.filter((r): r is BWorld.Room => typeof r === 'string' && r in BWorld.rooms)
    : []
  const seen = seenRaw.includes(room) ? seenRaw : [...seenRaw, room]
  const taken = Array.isArray(obj.taken)
    ? obj.taken.filter((i): i is BWorld.Thing => typeof i === 'string' && i in BWorld.objects)
    : [...items]
  const moves = typeof obj.moves === 'number' && Number.isFinite(obj.moves) && obj.moves >= 0 ? Math.floor(obj.moves) : 0
  const message = typeof obj.message === 'string' ? obj.message : ''
  const hintLevel =
    typeof obj.hintLevel === 'number' && Number.isFinite(obj.hintLevel)
      ? Math.max(0, Math.min(2, Math.floor(obj.hintLevel)))
      : 0

  const flags: BWorld.Flags = { ...BWorld.defaultFlags }
  if (obj.flags && typeof obj.flags === 'object') {
    const rawFlags = obj.flags as Record<string, unknown>
    for (const key of Object.keys(BWorld.defaultFlags) as (keyof BWorld.Flags)[]) {
      if (key === 'runeStep') {
        const v = rawFlags[key]
        if (typeof v === 'number' && Number.isFinite(v)) {
          flags.runeStep = Math.max(0, Math.min(3, Math.floor(v)))
        }
      } else if (typeof rawFlags[key] === 'boolean') {
        flags[key] = rawFlags[key] as boolean
      }
    }
  }

  return { room, items, seen, taken, flags, moves, message, hintLevel }
}

function sanitizeLog(raw: unknown): LogEntry[] {
  if (!Array.isArray(raw)) return []
  const validKinds = new Set(['info', 'win', 'hint', 'warn'])
  const out: LogEntry[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const e = item as Record<string, unknown>
    if (typeof e.prompt !== 'string' || typeof e.text !== 'string') continue
    const id = typeof e.id === 'number' && Number.isFinite(e.id) ? e.id : out.length + 1
    const kind = typeof e.kind === 'string' && validKinds.has(e.kind) ? (e.kind as LogEntry['kind']) : undefined
    out.push({ id, prompt: e.prompt, text: e.text, ...(kind ? { kind } : {}) })
  }
  return out.slice(-30)
}

export function sanitizeSlot(campaignId: SaveCampaignId, raw: unknown): SavedSlot | null {
  if (!raw || typeof raw !== 'object') return null
  const obj = raw as Record<string, unknown>
  const state = sanitizeState(campaignId, obj.state)
  if (!state) return null
  const undo = Array.isArray(obj.undo)
    ? obj.undo
        .map((u) => sanitizeState(campaignId, u))
        .filter((u): u is PWorld.State | BWorld.State => u !== null)
        .slice(-40)
    : []
  const log = sanitizeLog(obj.log)
  return { state, undo, log }
}

export function loadAutoSave(campaignId: SaveCampaignId, storage: StorageLike | null = defaultStorage()): SavedSlot {
  const fallback: SavedSlot = { state: startStateFor(campaignId), undo: [], log: [] }
  if (!storage) return fallback
  try {
    const raw = storage.getItem(CAMPAIGN_STORAGE_KEYS[campaignId].auto)
    if (!raw) return fallback
    const clean = sanitizeSlot(campaignId, JSON.parse(raw))
    return clean ?? fallback
  } catch {
    return fallback
  }
}

export function saveAutoSave(
  campaignId: SaveCampaignId,
  slot: SavedSlot,
  storage: StorageLike | null = defaultStorage(),
): boolean {
  if (!storage) return false
  try {
    storage.setItem(
      CAMPAIGN_STORAGE_KEYS[campaignId].auto,
      JSON.stringify({
        state: slot.state,
        undo: slot.undo.slice(-40),
        log: slot.log.slice(-30),
      }),
    )
    return true
  } catch {
    return false
  }
}

export function loadManualSaves(
  campaignId: SaveCampaignId,
  storage: StorageLike | null = defaultStorage(),
): Record<number, ManualSave> {
  if (!storage) return {}
  try {
    const raw = storage.getItem(CAMPAIGN_STORAGE_KEYS[campaignId].manual)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, unknown>
    if (!parsed || typeof parsed !== 'object') return {}
    const result: Record<number, ManualSave> = {}
    for (let slot = 1; slot <= MANUAL_SLOT_COUNT; slot++) {
      const entry = parsed[String(slot)]
      if (!entry || typeof entry !== 'object') continue
      const obj = entry as Record<string, unknown>
      const cleanData = sanitizeSlot(campaignId, obj.data)
      if (!cleanData) continue
      const room = cleanData.state.room as string
      result[slot] = {
        slot,
        label: typeof obj.label === 'string' && obj.label.trim() ? obj.label.trim() : roomNameFor(campaignId, room),
        savedAt: typeof obj.savedAt === 'string' ? obj.savedAt : new Date(0).toISOString(),
        room,
        roomName: roomNameFor(campaignId, room),
        moves: cleanData.state.moves,
        itemCount: cleanData.state.items.length,
        data: cleanData,
      }
    }
    return result
  } catch {
    return {}
  }
}

export function saveManualSlot(
  campaignId: SaveCampaignId,
  slotIndex: number,
  data: SavedSlot,
  label?: string,
  storage: StorageLike | null = defaultStorage(),
): { ok: true; save: ManualSave; saves: Record<number, ManualSave> } | { ok: false; error: string } {
  if (!Number.isInteger(slotIndex) || slotIndex < 1 || slotIndex > MANUAL_SLOT_COUNT) {
    return { ok: false, error: `Vyber slot 1 až ${MANUAL_SLOT_COUNT}.` }
  }
  const cleanData = sanitizeSlot(campaignId, data)
  if (!cleanData) {
    return { ok: false, error: 'Aktuální stav hry se nepodařilo připravit k uložení.' }
  }
  const room = cleanData.state.room as string
  const roomName = roomNameFor(campaignId, room)
  const cleanLabel = label?.trim() ? label.trim().slice(0, 48) : roomName
  const save: ManualSave = {
    slot: slotIndex,
    label: cleanLabel,
    savedAt: new Date().toISOString(),
    room,
    roomName,
    moves: cleanData.state.moves,
    itemCount: cleanData.state.items.length,
    data: cleanData,
  }
  const existing = loadManualSaves(campaignId, storage)
  const next = { ...existing, [slotIndex]: save }
  if (!storage) {
    return { ok: false, error: 'Prohlížeč nepovoluje místní úložiště — použij export do souboru (.json).' }
  }
  try {
    storage.setItem(CAMPAIGN_STORAGE_KEYS[campaignId].manual, JSON.stringify(next))
    return { ok: true, save, saves: next }
  } catch {
    return { ok: false, error: 'Do místního úložiště prohlížeče se nepodařilo zapsat. Zkus export do souboru (.json).' }
  }
}

export function deleteManualSlot(
  campaignId: SaveCampaignId,
  slotIndex: number,
  storage: StorageLike | null = defaultStorage(),
): { ok: boolean; saves: Record<number, ManualSave> } {
  const existing = loadManualSaves(campaignId, storage)
  if (!(slotIndex in existing)) return { ok: true, saves: existing }
  const next = { ...existing }
  delete next[slotIndex]
  if (!storage) return { ok: false, saves: existing }
  try {
    storage.setItem(CAMPAIGN_STORAGE_KEYS[campaignId].manual, JSON.stringify(next))
    return { ok: true, saves: next }
  } catch {
    return { ok: false, saves: existing }
  }
}

export function createExportJson(
  campaignId: SaveCampaignId,
  data: SavedSlot,
  label?: string,
): { filename: string; content: string } {
  const cleanData = sanitizeSlot(campaignId, data) ?? { state: startStateFor(campaignId), undo: [], log: [] }
  const savedAt = new Date().toISOString()
  const payload: ExportedSaveFile = {
    format: SAVE_FORMAT,
    campaignId,
    savedAt,
    ...(label?.trim() ? { label: label.trim().slice(0, 48) } : {}),
    data: cleanData,
  }
  const datePart = savedAt.slice(0, 10)
  const prefix = CAMPAIGN_STORAGE_KEYS[campaignId].filePrefix
  const filename = `${prefix}-tahy-${cleanData.state.moves}-${datePart}.json`
  return { filename, content: JSON.stringify(payload, null, 2) }
}

export function parseImportJson(
  rawText: string,
):
  | { ok: true; campaignId: SaveCampaignId; data: SavedSlot; label?: string; savedAt?: string }
  | { ok: false; error: string } {
  let parsed: unknown
  try {
    parsed = JSON.parse(rawText)
  } catch {
    return { ok: false, error: 'Soubor není platný JSON.' }
  }
  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Soubor neobsahuje platnou uloženou pozici.' }
  }
  const obj = parsed as Record<string, unknown>
  if (obj.format !== SAVE_FORMAT) {
    return { ok: false, error: 'Nepodporovaný formát souboru (očekáván export z Belegostu).' }
  }
  if (obj.campaignId !== 'prologue' && obj.campaignId !== 'belegost') {
    return { ok: false, error: 'Soubor obsahuje neznámou kapitolu.' }
  }
  const cleanData = sanitizeSlot(obj.campaignId, obj.data)
  if (!cleanData) {
    return { ok: false, error: 'Uložený stav hry v souboru je poškozený nebo neúplný.' }
  }
  return {
    ok: true,
    campaignId: obj.campaignId,
    data: cleanData,
    label: typeof obj.label === 'string' && obj.label.trim() ? obj.label.trim() : undefined,
    savedAt: typeof obj.savedAt === 'string' ? obj.savedAt : undefined,
  }
}

export function formatSaveTime(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime()) || d.getTime() === 0) return ''
  try {
    return d.toLocaleString('cs-CZ', {
      day: 'numeric',
      month: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso.slice(0, 16).replace('T', ' ')
  }
}

const SAVE_VERBS = new Set(['uloz', 'ulozit', 'save'])
const LOAD_VERBS = new Set(['nahraj', 'nahrat', 'nacti', 'nacist', 'load'])
const DELETE_VERBS = new Set(['smaz', 'smazat', 'vymaz', 'vymazat'])
const MENU_WORDS = new Set(['pozice', 'sloty', 'ulozeni', 'saves'])
const EXPORT_WORDS = new Set(['export', 'exportuj', 'exportovat'])
const IMPORT_WORDS = new Set(['import', 'importuj', 'importovat'])
const FILLER_WORDS = new Set(['pozici', 'pozice', 'slot', 'do', 'ze', 'z', 'na', 'hru', 'hra'])
const FILE_WORDS = new Set(['soubor', 'souboru', 'file', 'json'])

export function parseMetaCommand(input: string): MetaCommand | null {
  const trimmed = input.trim()
  if (!trimmed) return null
  const norm = normalize(trimmed)
  if (!norm) return null
  const parts = norm.split(' ')
  const first = parts[0]
  const rest = parts.slice(1)

  if (MENU_WORDS.has(first) && rest.length === 0) {
    return { kind: 'menu' }
  }
  if (EXPORT_WORDS.has(first)) {
    return { kind: 'export' }
  }
  if (IMPORT_WORDS.has(first)) {
    return { kind: 'import' }
  }

  if (SAVE_VERBS.has(first)) {
    if (rest.some((t) => FILE_WORDS.has(t))) return { kind: 'export' }
    if (rest.length === 0) return { kind: 'save', slot: 1 }

    const rawTokens = trimmed.split(/\s+/).slice(1)
    let idx = 0
    while (idx < rawTokens.length && FILLER_WORDS.has(normalize(rawTokens[idx]))) idx++
    if (idx >= rawTokens.length) return { kind: 'save', slot: 1 }

    const candidate = normalize(rawTokens[idx])
    if (/^\d+$/.test(candidate)) {
      const slot = Number.parseInt(candidate, 10)
      if (slot < 1 || slot > MANUAL_SLOT_COUNT) {
        return {
          kind: 'invalid',
          message: `Vyber slot 1 až ${MANUAL_SLOT_COUNT} (např. „ulož 1“ nebo „ulož 2 před trollem“).`,
        }
      }
      const label = rawTokens
        .slice(idx + 1)
        .join(' ')
        .replace(/^[\s:\-–—]+/, '')
        .trim()
      return { kind: 'save', slot, ...(label ? { label } : {}) }
    }

    const label = rawTokens
      .slice(idx)
      .join(' ')
      .replace(/^[\s:\-–—]+/, '')
      .trim()
    return { kind: 'save', slot: 1, ...(label ? { label } : {}) }
  }

  if (LOAD_VERBS.has(first)) {
    if (rest.some((t) => FILE_WORDS.has(t))) return { kind: 'import' }
    if (rest.length === 0) return { kind: 'load', slot: 1 }

    let idx = 0
    while (idx < rest.length && FILLER_WORDS.has(rest[idx])) idx++
    if (idx >= rest.length) return { kind: 'load', slot: 1 }

    if (/^\d+$/.test(rest[idx])) {
      const slot = Number.parseInt(rest[idx], 10)
      if (slot < 1 || slot > MANUAL_SLOT_COUNT) {
        return { kind: 'invalid', message: `Vyber slot 1 až ${MANUAL_SLOT_COUNT} (např. „nahraj 1“).` }
      }
      return { kind: 'load', slot }
    }
    return { kind: 'invalid', message: `Zadej číslo slotu 1 až ${MANUAL_SLOT_COUNT} (např. „nahraj 1“) nebo „nahraj soubor“.` }
  }

  if (DELETE_VERBS.has(first) && rest.length > 0) {
    let idx = 0
    let hasSaveNoun = false
    while (idx < rest.length && FILLER_WORDS.has(rest[idx])) {
      if (rest[idx] === 'slot' || rest[idx] === 'pozici' || rest[idx] === 'pozice') hasSaveNoun = true
      idx++
    }
    if (idx < rest.length && /^\d+$/.test(rest[idx])) {
      const slot = Number.parseInt(rest[idx], 10)
      if (slot < 1 || slot > MANUAL_SLOT_COUNT) {
        return { kind: 'invalid', message: `Vyber slot 1 až ${MANUAL_SLOT_COUNT} (např. „smaž 1“).` }
      }
      return { kind: 'delete', slot }
    }
    if (hasSaveNoun) {
      return { kind: 'invalid', message: `Zadej číslo slotu ke smazání (např. „smaž 1“).` }
    }
  }

  return null
}
