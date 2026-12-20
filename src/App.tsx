import { useEffect, useMemo, useRef, useState } from 'react'
import { campaigns, type Campaign, type CampaignId, type GenericAction, type GenericState } from './campaign'
import { normalize } from './engine'
import { findPath, Minimap } from './Minimap'
import { SceneCanvas, type Gag, type GagKind } from './SceneCanvas'
import { sfx } from './sound'

const PREFS_KEY = 'belegost-prefs-v1'

type LogEntry = { id: number; prompt: string; text: string; kind?: 'info' | 'win' | 'hint' | 'warn' }

type ActionRing = {
  id: string
  source: 'scene' | 'inline'
  x?: number
  y?: number
}

type SavedSlot = {
  state: GenericState
  undo: GenericState[]
  log: LogEntry[]
}

type Prefs = {
  campaignId: CampaignId
  crt: boolean
  sound: boolean
}

function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY)
    if (!raw) return { campaignId: 'belegost', crt: true, sound: true }
    const p = JSON.parse(raw) as Partial<Prefs>
    return {
      campaignId: p.campaignId === 'prologue' ? 'prologue' : 'belegost',
      crt: p.crt ?? true,
      sound: p.sound ?? true,
    }
  } catch {
    return { campaignId: 'belegost', crt: true, sound: true }
  }
}

function loadSlot(campaign: Campaign<any>): SavedSlot {
  try {
    const raw = localStorage.getItem(campaign.storageKey)
    if (!raw) return { state: campaign.start, undo: [], log: [] }
    const parsed = JSON.parse(raw) as Partial<SavedSlot>
    if (!parsed.state || !(parsed.state.room in campaign.rooms)) {
      return { state: campaign.start, undo: [], log: [] }
    }
    return {
      state: parsed.state,
      undo: Array.isArray(parsed.undo) ? parsed.undo.slice(-40) : [],
      log: Array.isArray(parsed.log) ? parsed.log.slice(-30) : [],
    }
  } catch {
    return { state: campaign.start, undo: [], log: [] }
  }
}

function parseDescription(
  text: string,
  hasObject: (id: string) => boolean,
): Array<{ type: 'text'; value: string } | { type: 'thing'; id: string; label: string }> {
  const parts: Array<{ type: 'text'; value: string } | { type: 'thing'; id: string; label: string }> = []
  const re = /\[([a-z]+):([^\]]+)\]/g
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push({ type: 'text', value: text.slice(last, m.index) })
    const id = m[1]
    if (hasObject(id)) {
      parts.push({ type: 'thing', id, label: m[2] })
    } else {
      parts.push({ type: 'text', value: m[2] })
    }
    last = m.index + m[0].length
  }
  if (last < text.length) parts.push({ type: 'text', value: text.slice(last) })
  return parts
}

const verbLabels: Record<string, string> = {
  look: 'Prozkoumat',
  talk: 'Mluvit',
  take: 'Vzít',
  use: 'Použít',
}

function formatActionLabel(campaign: Campaign<any>, a: GenericAction): string {
  switch (a.verb) {
    case 'go':
      return `Jít → ${campaign.roomName(a.to)}`
    case 'hint':
      return 'Nápověda'
    case 'around':
      return 'Rozhlédnout se'
    case 'inventory':
      return 'Batoh'
    case 'eat':
      return 'Sníst'
    case 'wait':
      return 'Vyčkat'
    case 'use':
      return a.on
        ? `Použít ${campaign.objectName(a.id)} → ${campaign.objectName(a.on)}`
        : `Použít: ${campaign.objectName(a.id)}`
    case 'look':
    case 'talk':
    case 'take':
      return `${verbLabels[a.verb] ?? a.verb}: ${campaign.objectName(a.id)}`
    default:
      return ''
  }
}

export function App() {
  const initialPrefs = useMemo(() => loadPrefs(), [])
  const [campaignId, setCampaignId] = useState<CampaignId>(initialPrefs.campaignId)
  const campaign = campaigns[campaignId]

  const [slots, setSlots] = useState<Record<CampaignId, SavedSlot>>(() => ({
    prologue: loadSlot(campaigns.prologue),
    belegost: loadSlot(campaigns.belegost),
  }))

  const slot = slots[campaignId]
  const state = slot.state
  const undo = slot.undo
  const log = slot.log

  const [entryFrom, setEntryFrom] = useState<string | null>(null)
  const [crt, setCrt] = useState<boolean>(initialPrefs.crt)
  const [sound, setSound] = useState<boolean>(initialPrefs.sound)
  const [booting, setBooting] = useState<boolean>(() => slot.state.moves === 0)

  const [heldItem, setHeldItem] = useState<string | null>(null)
  const [ring, setRing] = useState<ActionRing | null>(null)
  const [gag, setGag] = useState<Gag>(null)
  const [showLog, setShowLog] = useState<boolean>(false)

  const [input, setInput] = useState('')
  const [cmdHistory, setCmdHistory] = useState<string[]>([])
  const [histIdx, setHistIdx] = useState(-1)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const [typedLen, setTypedLen] = useState(state.message.length)
  const nextIdRef = useRef(100)

  function updateSlot(updater: (prev: SavedSlot) => SavedSlot) {
    setSlots((all) => ({ ...all, [campaignId]: updater(all[campaignId]) }))
  }

  // Persist prefs
  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ campaignId, crt, sound }))
    } catch {
      // ignore
    }
  }, [campaignId, crt, sound])

  // Persist current campaign save slot
  useEffect(() => {
    try {
      localStorage.setItem(
        campaign.storageKey,
        JSON.stringify({
          state: slot.state,
          undo: slot.undo.slice(-40),
          log: slot.log.slice(-30),
        }),
      )
    } catch {
      // ignore
    }
  }, [campaign.storageKey, slot])

  useEffect(() => {
    if (!booting) return
    const t = window.setTimeout(() => setBooting(false), 820)
    return () => window.clearTimeout(t)
  }, [booting])

  useEffect(() => {
    if (!state.message) {
      setTypedLen(0)
      return
    }
    setTypedLen(0)
    const msg = state.message
    const timer = window.setInterval(() => {
      setTypedLen((n) => {
        if (n >= msg.length) {
          window.clearInterval(timer)
          return msg.length
        }
        return n + 4
      })
    }, 15)
    return () => window.clearInterval(timer)
  }, [state.message, state.moves, campaignId])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setRing(null)
        setHeldItem(null)
        if (booting) setBooting(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [booting])

  function triggerGag(kind: GagKind | null, ms = 2200) {
    if (!kind) return
    setGag({ kind, id: Date.now(), until: Date.now() + ms })
  }

  function switchCampaign(nextId: CampaignId) {
    if (nextId === campaignId) return
    setRing(null)
    setHeldItem(null)
    setGag(null)
    setEntryFrom(null)
    setCampaignId(nextId)
    if (slots[nextId].state.moves === 0) setBooting(true)
    sfx('click', sound)
  }

  function dispatch(action: GenericAction, rawPrompt?: string) {
    setRing(null)
    setHeldItem(null)

    const prev = state
    const next = campaign.act(prev, action)
    const moved = prev.room !== next.room
    if (moved) setEntryFrom(prev.room)

    const outcome = campaign.classifyOutcome(prev, next, action)
    triggerGag(outcome.gag, outcome.gagMs)
    sfx(outcome.sfx, sound)

    const promptText = rawPrompt?.trim() || formatActionLabel(campaign, action)
    const responseText = next.message || (moved ? `Přicházíš: ${campaign.roomName(next.room)}.` : campaign.roomName(next.room))

    updateSlot((curr) => ({
      state: next,
      undo: [...curr.undo.slice(-39), prev],
      log: [...curr.log.slice(-29), { id: nextIdRef.current++, prompt: promptText, text: responseText, kind: outcome.logKind }],
    }))
  }

  function travelAlong(path: string[]) {
    if (!path.length) return
    setRing(null)
    setHeldItem(null)

    const prev = state
    let curr = prev
    let lastRoom = prev.room
    for (const step of path) {
      const before = curr.room
      curr = campaign.act(curr, { verb: 'go', to: step })
      if (curr.room === before) break
      lastRoom = before
    }

    if (curr.room !== prev.room) setEntryFrom(lastRoom)
    const dest = path[path.length - 1]
    const blocked = curr.room !== dest
    const won = curr.room === campaign.victoryRoom && prev.room !== campaign.victoryRoom

    if (won) {
      triggerGag('victory', 5500)
      sfx('victory', sound)
    } else if (blocked) {
      triggerGag('locked', 2200)
      sfx('error', sound)
    } else {
      sfx('step', sound)
    }

    updateSlot((s) => ({
      state: curr,
      undo: [...s.undo.slice(-39), prev],
      log: [
        ...s.log.slice(-29),
        {
          id: nextIdRef.current++,
          prompt: `Mapa → ${campaign.roomName(dest)}`,
          text: curr.message || `Přicházíš: ${campaign.roomName(curr.room)}.`,
          kind: won ? 'win' : blocked ? 'warn' : 'info',
        },
      ],
    }))
  }

  function handleUndo() {
    if (!undo.length) return
    const prev = undo[undo.length - 1]
    setEntryFrom(null)
    setRing(null)
    setHeldItem(null)
    setGag(null)
    sfx('undo', sound)
    updateSlot((curr) => ({
      ...curr,
      state: prev,
      undo: curr.undo.slice(0, -1),
    }))
  }

  function handleRestart() {
    setEntryFrom(null)
    setRing(null)
    setHeldItem(null)
    setGag(null)
    setBooting(true)
    sfx('load', sound)
    updateSlot((curr) => ({
      state: campaign.start,
      undo: curr.state.moves > 0 ? [...curr.undo.slice(-39), curr.state] : curr.undo,
      log: [],
    }))
  }

  function useItemOn(item: string, target: string) {
    dispatch({ verb: 'use', id: item, on: target })
  }

  function handleTargetLeftClick(id: string, source: 'scene' | 'inline', anchor?: { x: number; y: number }) {
    if (heldItem) {
      useItemOn(heldItem, id)
      return
    }
    const opts = campaign.logicalActions(state, id)
    if (opts.length === 1) {
      dispatch({ verb: opts[0].verb, id })
      return
    }
    sfx('click', sound)
    setRing((curr) =>
      curr && curr.id === id && curr.source === source ? null : { id, source, x: anchor?.x, y: anchor?.y },
    )
  }

  function handleTargetRightClick(id: string) {
    if (heldItem) {
      setHeldItem(null)
      sfx('click', sound)
      return
    }
    dispatch({ verb: 'look', id })
  }

  function handleInventoryClick(id: string) {
    setRing(null)
    if (!heldItem) {
      setHeldItem(id)
      sfx('click', sound)
      return
    }
    if (heldItem === id) {
      setHeldItem(null)
      sfx('click', sound)
      return
    }
    useItemOn(heldItem, id)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = input.trim()
    if (!trimmed) return
    const action = campaign.parse(state, trimmed)
    setCmdHistory((h) => [trimmed, ...h.filter((c) => c !== trimmed)].slice(0, 25))
    setHistIdx(-1)
    setInput('')
    dispatch(action, trimmed)
  }

  const suggestions = useMemo(() => {
    const q = normalize(input)
    if (!q) return []
    return campaign
      .suggestions(state)
      .filter((s) => normalize(s).includes(q))
      .slice(0, 4)
  }, [campaign, state, input])

  function handleInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Tab' && suggestions.length > 0) {
      e.preventDefault()
      setInput(suggestions[0])
    } else if (e.key === 'ArrowUp' && cmdHistory.length > 0) {
      e.preventDefault()
      const next = Math.min(histIdx + 1, cmdHistory.length - 1)
      setHistIdx(next)
      setInput(cmdHistory[next])
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (histIdx <= 0) {
        setHistIdx(-1)
        setInput('')
      } else {
        const next = histIdx - 1
        setHistIdx(next)
        setInput(cmdHistory[next])
      }
    }
  }

  const descParts = useMemo(
    () => parseDescription(campaign.description(state), (id) => campaign.objectName(id) !== id),
    [campaign, state],
  )
  const isVictory = state.room === campaign.victoryRoom
  const shownMessage = state.message.slice(0, typedLen)

  return (
    <div
      className="app-shell"
      onContextMenu={(e) => {
        if (heldItem) {
          e.preventDefault()
          setHeldItem(null)
        }
      }}
    >
      <header className="topbar">
        <div className="brand">
          <span className="brand-stripes" aria-hidden="true">
            <i style={{ background: '#ff3b5c' }} />
            <i style={{ background: '#ffd53d' }} />
            <i style={{ background: '#68e356' }} />
            <i style={{ background: '#3ee8ff' }} />
          </span>
          <div>
            <h1 className="brand-title">BELEGOST</h1>
            <span className="brand-sub">{campaign.roomName(state.room)}</span>
          </div>
        </div>

        <nav className="chapter-switch" aria-label="Výběr kapitoly">
          <button
            type="button"
            className={`chapter-btn ${campaignId === 'prologue' ? 'active' : ''}`}
            onClick={() => switchCampaign('prologue')}
          >
            Prolog: Noční směna
          </button>
          <button
            type="button"
            className={`chapter-btn ${campaignId === 'belegost' ? 'active' : ''}`}
            onClick={() => switchCampaign('belegost')}
          >
            Belegost (1989)
          </button>
        </nav>

        <div className="toolbar">
          <span className="hud-pill moves-pill">Tahy: {state.moves}</span>
          <button
            type="button"
            className="tool-btn"
            onClick={handleUndo}
            disabled={!undo.length}
            title="Vrátit se o tah zpět"
          >
            ↶ Zpět
          </button>
          <button
            type="button"
            className="tool-btn accent-hint"
            onClick={() => dispatch({ verb: 'hint' }, 'nápověda')}
            title="Zobrazit nápovědu"
          >
            ? Nápověda
          </button>
          <button
            type="button"
            className={`tool-btn ${crt ? 'is-on' : ''}`}
            onClick={() => {
              setCrt((v) => !v)
              sfx('click', sound)
            }}
            title="Přepnout CRT efekt"
          >
            CRT
          </button>
          <button
            type="button"
            className={`tool-btn ${sound ? 'is-on' : ''}`}
            onClick={() => {
              const next = !sound
              setSound(next)
              if (next) sfx('click', true)
            }}
            title="Přepnout 8bitové zvuky"
          >
            {sound ? '♪' : '✕'}
          </button>
          <button type="button" className="tool-btn" onClick={handleRestart} title="Začít tuto kapitolu znovu">
            ↻
          </button>
        </div>
      </header>

      <main className="adventure-frame">
        <div className="scene-wrap">
          <SceneCanvas
            campaign={campaign}
            state={state}
            entryFrom={entryFrom}
            gag={gag}
            heldItem={heldItem}
            crt={crt}
            booting={booting}
            onSkipBoot={() => setBooting(false)}
            onTargetLeftClick={(id, anchor) => handleTargetLeftClick(id, 'scene', anchor)}
            onTargetRightClick={handleTargetRightClick}
            onDropItemOnTarget={useItemOn}
            onExitClick={(to) => dispatch({ verb: 'go', to })}
            onGroundClick={() => {
              setRing(null)
              sfx('step', sound)
            }}
            onCancelHeld={() => {
              setHeldItem(null)
              sfx('click', sound)
            }}
          />

          {ring && ring.source === 'scene' && (
            <div
              className="action-ring"
              style={{
                left: `${Math.min(Math.max(ring.x ?? 200, 108), 720)}px`,
                top: `${Math.min(Math.max((ring.y ?? 100) - 12, 26), 270)}px`,
              }}
            >
              <div className="ring-title">{campaign.objectName(ring.id)}</div>
              <div className="ring-buttons">
                {campaign.logicalActions(state, ring.id).map((opt) => (
                  <button
                    key={opt.verb}
                    type="button"
                    className="ring-btn"
                    onClick={() => dispatch({ verb: opt.verb, id: ring.id })}
                  >
                    <span className="ring-ico">{opt.icon}</span>
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <article className="panel story-panel">
          <p className="room-desc">
            {descParts.map((part, i) =>
              part.type === 'text' ? (
                <span key={i}>{part.value}</span>
              ) : (
                <button
                  key={i}
                  type="button"
                  className={`inline-thing ${ring?.id === part.id && ring.source === 'inline' ? 'selected' : ''}`}
                  onClick={() => handleTargetLeftClick(part.id, 'inline')}
                  onContextMenu={(e) => {
                    e.preventDefault()
                    handleTargetRightClick(part.id)
                  }}
                >
                  {part.label}
                </button>
              ),
            )}
          </p>

          {ring && ring.source === 'inline' && (
            <div className="inline-menu">
              <span className="inline-menu-title">{campaign.objectName(ring.id)}:</span>
              {campaign.logicalActions(state, ring.id).map((opt) => (
                <button
                  key={opt.verb}
                  type="button"
                  className="mini-btn"
                  onClick={() => dispatch({ verb: opt.verb, id: ring.id })}
                >
                  {opt.icon} {opt.label}
                </button>
              ))}
              <button type="button" className="mini-btn ghost" onClick={() => setRing(null)}>
                ×
              </button>
            </div>
          )}

          {state.message && (
            <div
              className={`response-box ${isVictory ? 'is-win' : ''}`}
              onClick={() => setTypedLen(state.message.length)}
              title="Kliknutím zobrazíš celý text okamžitě"
            >
              <span className="response-caret">▸</span>
              <span>
                {shownMessage}
                {typedLen < state.message.length && <span className="cursor-block">▌</span>}
              </span>
            </div>
          )}

          {isVictory && (
            <div className="victory-banner">
              <div>
                <strong>★ {campaignId === 'prologue' ? 'PROLOG SPLNĚN!' : 'BELEGOST POKOŘEN!'}</strong>{' '}
                Dokončeno za <strong>{state.moves}</strong> tahů.
              </div>
              <div className="victory-actions">
                {campaignId === 'prologue' && (
                  <button type="button" className="victory-btn" onClick={() => switchCampaign('belegost')}>
                    Pokračovat do Belegostu (1989) →
                  </button>
                )}
                <button type="button" className="victory-btn secondary" onClick={handleRestart}>
                  Hrát znovu
                </button>
              </div>
            </div>
          )}
        </article>

        <section className="dock-row">
          <div className="panel inv-panel">
            <div className="panel-head">
              <span>BATOH ({state.items.length})</span>
              <span className="panel-meta">
                {heldItem ? `držíš: ${campaign.objectName(heldItem)}` : 'klikni / přetáhni • pravé: prozkoumat'}
              </span>
            </div>
            {state.items.length === 0 ? (
              <div className="inv-empty">Batoh je zatím prázdný — zkus prozkoumat okolí!</div>
            ) : (
              <div className="inv-slots">
                {state.items.map((id) => {
                  const icon = campaign.icon(id)
                  const isHeld = heldItem === id
                  return (
                    <button
                      key={id}
                      type="button"
                      draggable
                      className={`inv-slot ${isHeld ? 'is-held' : ''}`}
                      onClick={() => handleInventoryClick(id)}
                      onDoubleClick={() => dispatch({ verb: 'use', id })}
                      onContextMenu={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        dispatch({ verb: 'look', id })
                      }}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/belegost-item', id)
                        e.dataTransfer.effectAllowed = 'move'
                        setHeldItem(id)
                      }}
                      onDragEnd={() => setHeldItem(null)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault()
                        const dragged = e.dataTransfer.getData('text/belegost-item')
                        if (dragged && dragged !== id) useItemOn(dragged, id)
                      }}
                      title={`${campaign.objectName(id)} — levé: použít / přetáhnout • pravé: prozkoumat`}
                    >
                      {icon && <img src={icon} alt="" className="inv-icon" width={32} height={32} />}
                      <span className="inv-name">{campaign.objectName(id)}</span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <Minimap
            campaign={campaign}
            state={state}
            onTravelPath={(path) => {
              // If path wasn't computed, compute as fallback
              travelAlong(path.length ? path : findPath(campaign, state.room, state.room))
            }}
          />
        </section>

        <section className="panel terminal-panel">
          <form className="cmd-form" onSubmit={handleSubmit}>
            <label htmlFor="cmd-input" className="cmd-prompt" aria-label="Textový příkaz">
              &gt;
            </label>
            <input
              ref={inputRef}
              id="cmd-input"
              type="text"
              className="cmd-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Pro puristy: napiš český příkaz (např. prozkoumej trávu, jdi na západ, pomoc)..."
              autoComplete="off"
              spellCheck={false}
            />
            {suggestions.length > 0 && (
              <div className="inline-suggest">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className="suggest-chip"
                    onClick={() => {
                      setInput('')
                      dispatch(campaign.parse(state, s), s)
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            <button type="submit" className="cmd-send">
              Enter
            </button>
            <button
              type="button"
              className={`cmd-log-btn ${showLog ? 'active' : ''}`}
              onClick={() => setShowLog((v) => !v)}
              title="Zobrazit deník tahů"
            >
              Deník ({log.length})
            </button>
          </form>

          {showLog && (
            <div className="log-drawer">
              {log.length === 0 ? (
                <div className="log-empty">Zatím jsi neprovedl žádný tah.</div>
              ) : (
                [...log].reverse().map((entry) => (
                  <div key={entry.id} className={`log-item ${entry.kind ?? 'info'}`}>
                    <span className="log-cmd">&gt; {entry.prompt}</span>
                    <span className="log-msg">{entry.text}</span>
                  </div>
                ))
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
