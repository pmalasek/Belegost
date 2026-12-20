import { useEffect, useState } from 'react'
import type { Campaign, GenericState } from './campaign'

type Props = {
  campaign: Campaign<any>
  state: GenericState
  onTravelPath: (path: string[]) => void
}

export function findPath(campaign: Campaign<any>, from: string, to: string): string[] {
  if (from === to) return []
  const queue: string[][] = [[from]]
  const visited = new Set<string>([from])
  while (queue.length > 0) {
    const path = queue.shift()!
    const last = path[path.length - 1]
    const node = campaign.rooms[last]
    if (!node) continue
    for (const next of Object.values(node.exits)) {
      if (visited.has(next)) continue
      const nextPath = [...path, next]
      if (next === to) return nextPath.slice(1)
      visited.add(next)
      queue.push(nextPath)
    }
  }
  return []
}

export function Minimap({ campaign, state, onTravelPath }: Props) {
  const currentLayer = campaign.rooms[state.room]?.layer ?? campaign.layers[0].id
  const [layer, setLayer] = useState(currentLayer)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    setLayer(currentLayer)
  }, [currentLayer, campaign.id])

  const seen = new Set(state.seen)
  const allRooms = Object.values(campaign.rooms)

  const visibleRooms = new Set<string>(state.seen)
  const edges: [string, string][] = []
  const edgeKeys = new Set<string>()
  const crossLayerNodes = new Set<string>()

  for (const r of allRooms) {
    for (const dst of Object.values(r.exits)) {
      const target = campaign.rooms[dst]
      if (seen.has(r.id)) visibleRooms.add(dst)
      if (seen.has(dst)) visibleRooms.add(r.id)
      if (target && target.layer !== r.layer) crossLayerNodes.add(r.id)
      const k = [r.id, dst].sort().join('--')
      if (!edgeKeys.has(k)) {
        edgeKeys.add(k)
        edges.push([r.id, dst])
      }
    }
  }

  const [vw, vh] = campaign.mapSize
  const totalPlayable = allRooms.filter((r) => r.id !== 'escape').length
  const discoveredCount = state.seen.filter((id) => id !== 'escape').length

  function renderSvg(activeLayer: string, large = false) {
    const layerRooms = allRooms.filter((r) => r.layer === activeLayer && visibleRooms.has(r.id))
    const boxSize = vw > 160 ? 12 : 11
    const half = boxSize / 2
    return (
      <svg
        className={`minimap-svg ${large ? 'large' : ''}`}
        viewBox={`0 0 ${vw} ${vh}`}
        role="img"
        aria-label="Interaktivní mapa — kliknutím přejdeš do libovolné lokace"
      >
        {edges.map(([a, b]) => {
          const ra = campaign.rooms[a]
          const rb = campaign.rooms[b]
          if (!ra || !rb) return null
          if (ra.layer !== activeLayer || rb.layer !== activeLayer) return null
          if (!visibleRooms.has(a) || !visibleRooms.has(b)) return null
          const bothSeen = seen.has(a) && seen.has(b)
          const locked = campaign.isEdgeLocked(state, a, b)
          return (
            <g key={`${a}-${b}`}>
              <line
                x1={ra.x}
                y1={ra.y}
                x2={rb.x}
                y2={rb.y}
                className={`map-edge ${bothSeen ? 'seen' : 'hint'} ${locked ? 'locked' : ''}`}
              />
              {locked && (
                <g transform={`translate(${(ra.x + rb.x) / 2 - 4}, ${(ra.y + rb.y) / 2 - 4})`}>
                  <rect x="0" y="2.5" width="8" height="5.5" rx="1" fill="#100e20" stroke="#ffbd40" strokeWidth="1.2" />
                  <path d="M2 2.5 V1 A2 2 0 0 1 6 1 V2.5" fill="none" stroke="#ffbd40" strokeWidth="1.2" />
                </g>
              )}
            </g>
          )
        })}

        {layerRooms.map((r) => {
          const isCurrent = state.room === r.id
          const isSeen = seen.has(r.id)
          const isPortal = isSeen && crossLayerNodes.has(r.id)
          const canClick = !isCurrent && !campaign.isVictory(state)
          const label = isSeen ? r.short : '?'
          const labelAbove = r.y < 30

          const go = () => {
            if (!canClick) return
            const path = findPath(campaign, state.room, r.id)
            if (path.length) {
              onTravelPath(path)
              setExpanded(false)
            }
          }

          return (
            <g
              key={r.id}
              className={`map-node ${isCurrent ? 'current' : ''} ${isSeen ? 'seen' : 'unknown'} ${canClick ? 'clickable' : ''}`}
              onClick={go}
              role={canClick ? 'button' : undefined}
              tabIndex={canClick ? 0 : undefined}
              onKeyDown={(e) => {
                if (canClick && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault()
                  go()
                }
              }}
            >
              <title>
                {isSeen ? r.name : 'Neprozkoumané místo'}
                {isPortal ? ' (přechod do jiné vrstvy)' : ''}
                {canClick ? ' — klikni pro rychlý přesun' : ' (jsi tady)'}
              </title>
              {canClick && <circle cx={r.x} cy={r.y} r={half + 8} fill="transparent" />}
              {isCurrent && <circle cx={r.x} cy={r.y} r={half + 4} className="map-pulse" />}
              <rect x={r.x - half} y={r.y - half} width={boxSize} height={boxSize} rx="2" className="map-box" />
              {isCurrent && <rect x={r.x - 2.5} y={r.y - 2.5} width="5" height="5" className="map-dot" />}
              {!isSeen && (
                <text x={r.x} y={r.y + 3} textAnchor="middle" className="map-q">
                  ?
                </text>
              )}
              {isPortal && !isCurrent && (
                <text x={r.x} y={r.y + 2.6} textAnchor="middle" className="map-portal">
                  ⇅
                </text>
              )}
              <text
                x={r.x}
                y={labelAbove ? r.y - half - 3 : r.y + half + 9}
                textAnchor="middle"
                className="map-label"
              >
                {label}
              </text>
            </g>
          )
        })}
      </svg>
    )
  }

  return (
    <>
      <div className="panel map-panel">
        <div className="panel-head">
          <span>
            MAPA ({discoveredCount}/{totalPlayable})
          </span>
          <div className="map-head-controls">
            {campaign.layers.length > 1 && (
              <div className="layer-tabs">
                {campaign.layers.map((l) => {
                  const hasPlayer = currentLayer === l.id
                  return (
                    <button
                      key={l.id}
                      type="button"
                      className={`layer-tab ${layer === l.id ? 'active' : ''} ${hasPlayer ? 'here' : ''}`}
                      onClick={() => setLayer(l.id)}
                    >
                      {l.label}
                    </button>
                  )
                })}
              </div>
            )}
            <button
              type="button"
              className="map-expand-btn"
              onClick={() => setExpanded(true)}
              title="Zvětšit mapu"
            >
              ⤢
            </button>
          </div>
        </div>
        {renderSvg(layer)}
      </div>

      {expanded && (
        <div className="map-modal-backdrop" onClick={() => setExpanded(false)}>
          <div className="map-modal" onClick={(e) => e.stopPropagation()}>
            <div className="panel-head">
              <span>
                VELKÁ AUTOMAPA • Objeveno {discoveredCount}/{totalPlayable} lokací (klikni na libovolnou místnost)
              </span>
              <button type="button" className="tool-btn" onClick={() => setExpanded(false)}>
                Zavřít ×
              </button>
            </div>
            {campaign.layers.length > 1 && (
              <div className="layer-tabs big-tabs">
                {campaign.layers.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    className={`layer-tab ${layer === l.id ? 'active' : ''} ${currentLayer === l.id ? 'here' : ''}`}
                    onClick={() => setLayer(l.id)}
                  >
                    {l.label} {currentLayer === l.id ? '●' : ''}
                  </button>
                ))}
              </div>
            )}
            {renderSvg(layer, true)}
          </div>
        </div>
      )}
    </>
  )
}
