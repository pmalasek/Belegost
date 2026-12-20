import { useEffect, useRef, useState } from 'react'
import { directionLabel, type Campaign, type ExitZone, type GenericState } from './campaign'
import { ink, pen, type Ctx } from './pixels'
import type { KnightPose } from './scene'

export type GagKind = 'confused' | 'eat' | 'crow' | 'trade' | 'talk' | 'locked' | 'victory'
export type Gag = { kind: GagKind; id: number; until: number } | null

type Props = {
  campaign: Campaign<any>
  state: GenericState
  entryFrom: string | null
  gag: Gag
  heldItem: string | null
  crt: boolean
  booting: boolean
  onSkipBoot: () => void
  onTargetLeftClick: (id: string, anchor: { x: number; y: number }) => void
  onTargetRightClick: (id: string) => void
  onDropItemOnTarget: (item: string, target: string) => void
  onExitClick: (to: string) => void
  onGroundClick: () => void
  onCancelHeld: () => void
}

const W = 320
const H = 140

const glyphs: Record<string, string[]> = {
  '?': ['.###.', '#...#', '...#.', '..#..', '..#..', '.....', '..#..'],
  '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  'X': ['#...#', '.#.#.', '..#..', '.#.#.', '#...#', '.....', '.....'],
  'N': ['..###', '..#.#', '..#..', '.##..', '###..', '.#...', '.....'],
  'L': ['.###.', '#...#', '#####', '##.##', '#####', '.....', '.....'],
}

const arrowSprites: Record<'left' | 'right' | 'up' | 'down', string[]> = {
  left: [
    '....##...',
    '...#g#...',
    '..#yg####',
    '.#yygggg#',
    '#yyygggg#',
    '.#yygggg#',
    '..#yg####',
    '...#g#...',
    '....##...',
  ],
  right: [
    '...##....',
    '...#g#...',
    '####gy#..',
    '#ggggyy#.',
    '#ggggyyy#',
    '#ggggyy#.',
    '####gy#..',
    '...#g#...',
    '...##....',
  ],
  up: [
    '....#....',
    '...#y#...',
    '..#yyy#..',
    '.#yygyy#.',
    '#ygggggy#',
    '###ggg###',
    '..#ggg#..',
    '..#ggg#..',
    '..#####..',
  ],
  down: [
    '..#####..',
    '..#ggg#..',
    '..#ggg#..',
    '###ggg###',
    '#ygggggy#',
    '.#yygyy#.',
    '..#yyy#..',
    '...#y#...',
    '....#....',
  ],
}

function drawBubble(c: Ctx, x: number, y: number, w: number, h: number, fill = '#fff8d9') {
  const bx = Math.max(4, Math.min(W - w - 4, Math.round(x)))
  const by = Math.max(4, Math.round(y))
  const { rect } = pen(c)
  rect(bx, by + 1, w, h - 2, ink)
  rect(bx + 1, by, w - 2, h, ink)
  rect(bx + 1, by + 1, w - 2, h - 2, fill)
  rect(bx + 5, by + h, 4, 2, ink)
  rect(bx + 6, by + h - 1, 2, 2, fill)
  rect(bx + 4, by + h + 2, 2, 2, ink)
  return { bx, by }
}

function drawGlyph(c: Ctx, x: number, y: number, ch: string, color: string) {
  const rows = glyphs[ch]
  if (!rows) return
  pen(c).sprite(x, y, rows, { '#': color }, 1)
}

function drawGag(c: Ctx, gag: Gag, pose: KnightPose, t: number) {
  if (!gag || Date.now() > gag.until) return
  const { rect, star, oval, glow } = pen(c)
  const bob = t % 4 < 2 ? 0 : -1
  const kx = Math.round(pose.x)
  const ky = Math.round(pose.y)

  if (gag.kind === 'confused') {
    const { bx, by } = drawBubble(c, kx - 3, ky - 62 + bob, 22, 14)
    drawGlyph(c, bx + 4, by + 4, '?', '#c82848')
    drawGlyph(c, bx + 12, by + 4, '!', '#20205c')
  } else if (gag.kind === 'eat') {
    const { bx, by } = drawBubble(c, kx - 3, ky - 61 + bob, 16, 13, '#ffe7d6')
    drawGlyph(c, bx + 5, by + 4, 'X', '#b42041')
    rect(kx + 12 * pose.facing, ky - 29 + (t % 4), 2, 3, '#7ae7ff')
  } else if (gag.kind === 'locked') {
    const { bx, by } = drawBubble(c, kx - 3, ky - 61 + bob, 22, 13, '#ffeeb8')
    drawGlyph(c, bx + 4, by + 3, 'L', '#883c22')
    drawGlyph(c, bx + 13, by + 3, '!', '#c82848')
  } else if (gag.kind === 'talk') {
    const { bx, by } = drawBubble(c, kx - 3, ky - 59 + bob, 19, 11)
    for (let i = 0; i < 3; i++) {
      const active = t % 3 === i
      rect(bx + 4 + i * 4, by + 5 - (active ? 1 : 0), 2, 2, active ? '#20205c' : '#8088b8')
    }
  } else if (gag.kind === 'trade') {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + t * 0.45
      const sx = Math.round(kx + Math.cos(a) * (16 + (t % 4) * 2))
      const sy = Math.round(ky - 22 + Math.sin(a) * 14)
      star(sx, sy, i % 2 ? '#fff18b' : '#40e8ff', (t + i) % 2)
    }
  } else if (gag.kind === 'crow') {
    glow(kx + 6, ky - 56, 46, '#ffd84488')
    oval(kx + 6, ky - 56 + bob, 9, 9, '#b96320')
    oval(kx + 6, ky - 56 + bob, 8, 8, '#ffda48')
    rect(kx + 3, ky - 58 + bob, 1, 2, ink)
    rect(kx + 8, ky - 58 + bob, 1, 2, ink)
    rect(kx + 4, ky - 54 + bob, 4, 1, ink)
    const { bx, by } = drawBubble(c, kx + 20, ky - 70 + bob, 24, 14, '#fff8c0')
    drawGlyph(c, bx + 4, by + 4, 'N', '#c82848')
    drawGlyph(c, bx + 12, by + 4, '!', '#d87328')
    drawGlyph(c, bx + 16, by + 4, '!', '#c82848')
  } else if (gag.kind === 'victory') {
    for (let i = 0; i < 8; i++) {
      const sx = 60 + ((i * 31 + t * 7) % 200)
      const sy = 16 + ((i * 19 + t * 5) % 45)
      star(sx, sy, ['#fff18b', '#ff6480', '#40e8ff', '#80ff72'][i % 4], (t + i) % 2)
    }
  }
}

function drawHighlight(c: Ctx, box: number[], t: number, strong = false) {
  const [x, y, w, h] = box
  const { rect } = pen(c)
  const color = strong ? (t % 2 === 0 ? '#fff18b' : '#7ce66e') : t % 4 < 2 ? '#fff18b' : '#46f0ff'
  const len = 5
  const corners: [number, number, number, number][] = [
    [x, y, 1, 1],
    [x + w - 1, y, -1, 1],
    [x, y + h - 1, 1, -1],
    [x + w - 1, y + h - 1, -1, -1],
  ]
  for (const [cx, cy, dx, dy] of corners) {
    rect(dx > 0 ? cx - 1 : cx - len, cy - 1, len + 2, 3, ink)
    rect(cx - 1, dy > 0 ? cy - 1 : cy - len, 3, len + 2, ink)
    rect(dx > 0 ? cx : cx - len + 1, cy, len, 1, color)
    rect(cx, dy > 0 ? cy : cy - len + 1, 1, len, color)
  }
}

function drawExitSigns(c: Ctx, exitsList: ExitZone[], hoveredExit: string | null, t: number) {
  const { sprite } = pen(c)
  const nudge = t % 4 < 2 ? 0 : 2
  for (const ex of exitsList) {
    const hot = hoveredExit === ex.to
    const pal = hot
      ? { '#': ink, y: '#ffffff', g: '#ffdf4d' }
      : { '#': '#100e20cc', y: '#ffef9ecc', g: '#46f0ffbb' }
    const [bx, by, bw, bh] = ex.box
    if (ex.arrow === 'left') {
      sprite(5 - (hot ? nudge : 0), 107, arrowSprites.left, pal, 1)
    } else if (ex.arrow === 'right') {
      sprite(W - 15 + (hot ? nudge : 0), 107, arrowSprites.right, pal, 1)
    } else if (ex.arrow === 'up') {
      sprite(Math.round(bx + bw / 2 - 4), Math.max(4, by + 6 - (hot ? nudge : 0)), arrowSprites.up, pal, 1)
    } else {
      sprite(Math.round(bx + bw / 2 - 4), Math.min(H - 12, by + bh - 12 + (hot ? nudge : 0)), arrowSprites.down, pal, 1)
    }
  }
}

type HoverInfo =
  | { kind: 'exit'; exit: ExitZone }
  | { kind: 'target'; id: string }
  | { kind: 'ground'; x: number; y: number }
  | null

type WalkGoal = {
  x: number
  y: number
  onArrive?: () => void
}

export function SceneCanvas({
  campaign,
  state,
  entryFrom,
  gag,
  heldItem,
  crt,
  booting,
  onSkipBoot,
  onTargetLeftClick,
  onTargetRightClick,
  onDropItemOnTarget,
  onExitClick,
  onGroundClick,
  onCancelHeld,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [hover, setHover] = useState<HoverInfo>(null)
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null)
  const [dragOver, setDragOver] = useState(false)

  const tickRef = useRef(0)
  const poseRef = useRef<KnightPose>(campaign.spawnPose(state.room, entryFrom))
  const walkRef = useRef<WalkGoal | null>(null)
  const clickMarkerRef = useRef<{ x: number; y: number; until: number } | null>(null)

  const campaignRef = useRef(campaign)
  campaignRef.current = campaign
  const stateRef = useRef(state)
  stateRef.current = state
  const gagRef = useRef(gag)
  gagRef.current = gag
  const hoverRef = useRef(hover)
  hoverRef.current = hover
  const heldRef = useRef(heldItem)
  heldRef.current = heldItem

  useEffect(() => {
    walkRef.current = null
    clickMarkerRef.current = null
    poseRef.current = campaign.spawnPose(state.room, entryFrom)
    setHover(null)
  }, [campaign, state.room, entryFrom])

  useEffect(() => {
    let rafId = 0
    let lastFrame = performance.now()
    let animAccum = 0

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastFrame) / 1000)
      lastFrame = now
      animAccum += dt

      if (animAccum >= 0.14) {
        tickRef.current += 1
        animAccum = 0
      }

      const goal = walkRef.current
      const pose = poseRef.current
      if (goal) {
        const dx = goal.x - pose.x
        const dy = goal.y - pose.y
        const dist = Math.hypot(dx, dy)
        const speed = 165
        if (dist <= speed * dt + 1) {
          pose.x = goal.x
          pose.y = goal.y
          pose.walking = false
          const cb = goal.onArrive
          walkRef.current = null
          if (cb) cb()
        } else {
          pose.facing = dx < -1 ? -1 : dx > 1 ? 1 : pose.facing
          pose.x += (dx / dist) * speed * dt
          pose.y += (dy / dist) * speed * dt
          pose.walking = true
        }
      } else {
        pose.walking = false
      }

      const canvas = canvasRef.current
      const ctx = canvas?.getContext('2d')
      if (ctx) {
        ctx.imageSmoothingEnabled = false
        const camp = campaignRef.current
        const s = stateRef.current
        const t = tickRef.current
        camp.draw(ctx, s, t, pose)

        const mark = clickMarkerRef.current
        if (mark && now < mark.until) {
          const { oval } = pen(ctx)
          oval(mark.x, mark.y, 6, 2, '#fff18b88')
          oval(mark.x, mark.y, 2, 1, '#ffffffcc')
        }

        const exitsList = camp.sceneExits(s)
        const h = hoverRef.current
        drawExitSigns(ctx, exitsList, h?.kind === 'exit' ? h.exit.to : null, t)
        drawGag(ctx, gagRef.current, pose, t)

        if (h?.kind === 'target') {
          const hit = camp.activeTargets(s, pose).find(([id]) => id === h.id)
          if (hit) drawHighlight(ctx, hit[1], t, Boolean(heldRef.current))
        } else if (h?.kind === 'exit' && (h.exit.arrow === 'up' || h.exit.arrow === 'down')) {
          drawHighlight(ctx, h.exit.box, t, true)
        }
      }

      rafId = window.requestAnimationFrame(render)
    }

    rafId = window.requestAnimationFrame(render)
    return () => window.cancelAnimationFrame(rafId)
  }, [])

  function toSceneCoords(clientX: number, clientY: number) {
    const canvas = canvasRef.current
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    return {
      px: ((clientX - rect.left) / rect.width) * W,
      py: ((clientY - rect.top) / rect.height) * H,
      rx: clientX - rect.left,
      ry: clientY - rect.top,
    }
  }

  function clampGround(x: number, y: number): { x: number; y: number } {
    const maxX = campaign.maxWalkX(state.room)
    return {
      x: Math.max(26, Math.min(maxX, Math.round(x))),
      y: Math.max(112, Math.min(126, Math.round(y))),
    }
  }

  function inspectPoint(px: number, py: number, pad = 0): HoverInfo {
    const exitsList = campaign.sceneExits(state)
    const list = campaign.activeTargets(state, poseRef.current)
    const hitBox = (x: number, y: number, w: number, h: number, p: number) =>
      px >= x - p && px <= x + w + p && py >= y - p && py <= y + h + p

    // When holding an item, prefer targets first (so you can use items on locked gates / water / pillars!)
    if (heldItem) {
      for (let i = list.length - 1; i >= 0; i--) {
        const [id, [x, y, w, h]] = list[i]
        if (hitBox(x, y, w, h, pad)) return { kind: 'target', id }
      }
      for (const ex of exitsList) {
        const [x, y, w, h] = ex.box
        if (hitBox(x, y, w, h, pad)) return { kind: 'exit', exit: ex }
      }
    } else {
      // Check non-hero targets first unless inside a direct exit zone (edge / open doorway / climb)
      for (const ex of exitsList) {
        const [x, y, w, h] = ex.box
        if (hitBox(x, y, w, h, pad)) {
          // If a portable item sits right near the edge, prefer the item!
          const overlappingTarget = list.find(([id, [tx, ty, tw, th]]) => {
            if (
              id === 'hero' ||
              id === 'door' ||
              id === 'gate' ||
              id === 'runeDoor' ||
              id === 'portcullis' ||
              id === 'trunk' ||
              id === 'water' ||
              id === 'pillar'
            )
              return false
            return hitBox(tx, ty, tw, th, pad)
          })
          if (overlappingTarget) return { kind: 'target', id: overlappingTarget[0] }
          return { kind: 'exit', exit: ex }
        }
      }
      for (let i = list.length - 1; i >= 0; i--) {
        const [id, [x, y, w, h]] = list[i]
        if (hitBox(x, y, w, h, pad)) return { kind: 'target', id }
      }
    }

    if (py >= 86 && !campaign.isVictory(state)) return { kind: 'ground', x: px, y: py }
    return null
  }

  function walkTo(x: number, y: number, onArrive?: () => void) {
    walkRef.current = { x, y, onArrive }
  }

  const lastPointerTypeRef = useRef<string>('mouse')

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    lastPointerTypeRef.current = e.pointerType
    if (e.pointerType !== 'mouse') return
    const pt = toSceneCoords(e.clientX, e.clientY)
    if (!pt) return
    setPointer({ x: pt.rx, y: pt.ry })
    setHover(inspectPoint(pt.px, pt.py))
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    lastPointerTypeRef.current = e.pointerType
    if (e.pointerType !== 'mouse') {
      setPointer(null)
      setHover(null)
    }
  }

  function handleLeftClick(e: React.MouseEvent<HTMLCanvasElement>) {
    const pt = toSceneCoords(e.clientX, e.clientY)
    if (!pt) return
    const exact = inspectPoint(pt.px, pt.py, 0)
    const info =
      lastPointerTypeRef.current !== 'mouse' && (!exact || exact.kind === 'ground')
        ? inspectPoint(pt.px, pt.py, 8) ?? exact
        : exact

    if (info?.kind === 'exit') {
      if (heldItem) onCancelHeld()
      const ex = info.exit
      onGroundClick()
      walkTo(ex.walkToX, ex.arrow === 'up' ? 113 : 119, () => onExitClick(ex.to))
      return
    }

    if (info?.kind === 'target') {
      const box = campaign.activeTargets(state, poseRef.current).find(([id]) => id === info.id)?.[1]
      const cx = box ? box[0] + box[2] / 2 : pt.px
      if (info.id !== 'hero') {
        poseRef.current.facing = cx < poseRef.current.x ? -1 : 1
      }
      const ideal = clampGround(cx + (poseRef.current.x < cx ? -42 : 42), poseRef.current.y)
      const dist = Math.abs(poseRef.current.x - cx)
      if (info.id !== 'hero' && dist > 105) {
        onGroundClick()
        walkTo(ideal.x, ideal.y, () => {
          poseRef.current.facing = cx < poseRef.current.x ? -1 : 1
          onTargetLeftClick(info.id, { x: pt.rx, y: pt.ry })
        })
      } else {
        onTargetLeftClick(info.id, { x: pt.rx, y: pt.ry })
      }
      return
    }

    if (heldItem) {
      onCancelHeld()
      return
    }
    if (campaign.isVictory(state)) return
    const dest = clampGround(pt.px, Math.max(pt.py, 112))
    clickMarkerRef.current = { x: dest.x, y: dest.y, until: performance.now() + 450 }
    onGroundClick()
    walkTo(dest.x, dest.y)
  }

  function handleContextMenu(e: React.MouseEvent<HTMLCanvasElement>) {
    e.preventDefault()
    if (heldItem) {
      onCancelHeld()
      return
    }
    const pt = toSceneCoords(e.clientX, e.clientY)
    if (!pt) return
    const info = inspectPoint(pt.px, pt.py)
    if (info?.kind === 'target') {
      onTargetRightClick(info.id)
    }
  }

  function handleDragOver(e: React.DragEvent<HTMLCanvasElement>) {
    e.preventDefault()
    setDragOver(true)
    const pt = toSceneCoords(e.clientX, e.clientY)
    if (!pt) return
    setPointer({ x: pt.rx, y: pt.ry })
    setHover(inspectPoint(pt.px, pt.py))
  }

  function handleDrop(e: React.DragEvent<HTMLCanvasElement>) {
    e.preventDefault()
    setDragOver(false)
    const item = e.dataTransfer.getData('text/belegost-item')
    if (!item) return
    const pt = toSceneCoords(e.clientX, e.clientY)
    if (!pt) return
    const info = inspectPoint(pt.px, pt.py)
    if (info?.kind === 'target') {
      onDropItemOnTarget(item, info.id)
    } else if (info?.kind === 'exit') {
      // Allow dropping item on exit doorway/water/etc.
      const list = campaign.activeTargets(state, poseRef.current)
      const hit = list.find(([, [x, y, w, h]]) => pt.px >= x && pt.px <= x + w && pt.py >= y && pt.py <= y + h)
      if (hit) onDropItemOnTarget(item, hit[0])
    }
  }

  let sentence = 'Ťukni nebo klikni na zem pro chůzi, na šipku pro odchod, nebo na objekt.'
  if (heldItem) {
    if (hover?.kind === 'target') {
      sentence = `Použít ${campaign.objectName(heldItem)} na: ${campaign.objectName(hover.id)}`
    } else {
      sentence = `Držíš ${campaign.objectName(heldItem)} — ťukni na cíl v obraze, v textu nebo v batohu`
    }
  } else if (hover?.kind === 'exit') {
    const arrowChar =
      hover.exit.arrow === 'left' ? '◀' : hover.exit.arrow === 'right' ? '▶' : hover.exit.arrow === 'up' ? '▲' : '▼'
    sentence = `${arrowChar} Jít ${directionLabel(hover.exit.dir)} → ${hover.exit.label}`
  } else if (hover?.kind === 'target') {
    const name = campaign.objectName(hover.id)
    const opts = campaign.logicalActions(state, hover.id)
    sentence =
      opts.length === 1
        ? `${name} — klikni: ${opts[0].label.toLowerCase()}`
        : `${name} — levé: akce • pravé: prozkoumat`
  } else if (hover?.kind === 'ground') {
    sentence = 'Dojít sem'
  }

  const cursorClass =
    hover?.kind === 'exit'
      ? `cursor-exit-${hover.exit.arrow}`
      : hover?.kind === 'target'
        ? 'cursor-target'
        : hover?.kind === 'ground'
          ? 'cursor-walk'
          : ''

  const heldIconUrl = heldItem ? campaign.icon(heldItem) : null

  return (
    <div className={`scene-shell ${crt ? 'crt-on' : ''} ${dragOver ? 'drag-hot' : ''}`}>
      <div className="scene-frame">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className={`scene-canvas ${cursorClass}`}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
          onPointerLeave={() => {
            setHover(null)
            setPointer(null)
          }}
          onClick={handleLeftClick}
          onContextMenu={handleContextMenu}
          onDragOver={handleDragOver}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          aria-label="Interaktivní 8bitová herní scéna"
        />
        {crt && <div className="crt-overlay" aria-hidden="true" />}

        {heldItem && heldIconUrl && pointer && !booting && (
          <div
            className="held-cursor"
            style={{ left: `${pointer.x + 14}px`, top: `${pointer.y + 10}px` }}
            aria-hidden="true"
          >
            <img src={heldIconUrl} alt="" width={24} height={24} />
            <span>{campaign.objectName(heldItem)}</span>
          </div>
        )}

        {booting && (
          <button type="button" className="spectrum-boot" onClick={onSkipBoot} title="Přeskočit načítání">
            <div className="spectrum-screen">
              <div className="spectrum-line">1989 GOLDEN TRIANGLE / 2026 REMAKE</div>
              <div className="spectrum-line bright">{campaign.bootTitle}</div>
              <div className="spectrum-bar">
                <span />
              </div>
              <div className="spectrum-hint">LOAD "" (klikni pro přeskočení)</div>
            </div>
          </button>
        )}
      </div>

      <div className={`sentence-bar ${heldItem ? 'holding' : ''} ${hover?.kind === 'exit' ? 'exiting' : ''}`}>
        <span className="sentence-text">{sentence}</span>
        {heldItem && (
          <button type="button" className="sentence-cancel" onClick={onCancelHeld}>
            Odložit (Esc)
          </button>
        )}
      </div>
    </div>
  )
}
