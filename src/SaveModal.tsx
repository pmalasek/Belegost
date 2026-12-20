import { useEffect, useState } from 'react'
import type { Campaign, GenericState } from './campaign'
import { formatSaveTime, MANUAL_SLOT_COUNT, type ManualSave } from './saves'

type Props = {
  campaign: Campaign<any>
  state: GenericState
  saves: Record<number, ManualSave>
  storageOk: boolean
  notice: { kind: 'ok' | 'err'; text: string } | null
  onSaveSlot: (slotIndex: number, label?: string) => void
  onLoadSlot: (slotIndex: number) => void
  onDeleteSlot: (slotIndex: number) => void
  onExportFile: (label?: string) => void
  onTriggerImport: () => void
  onClose: () => void
}

export function SaveModal({
  campaign,
  state,
  saves,
  storageOk,
  notice,
  onSaveSlot,
  onLoadSlot,
  onDeleteSlot,
  onExportFile,
  onTriggerImport,
  onClose,
}: Props) {
  const [label, setLabel] = useState('')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const slotNumbers = Array.from({ length: MANUAL_SLOT_COUNT }, (_, i) => i + 1)

  return (
    <div
      className="map-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Ukládání a nahrávání pozice"
      onClick={onClose}
    >
      <div className="save-modal" onClick={(e) => e.stopPropagation()}>
        <div className="panel-head save-modal-head">
          <div>
            <span className="save-modal-title">ULOŽENÍ A NAHRÁNÍ POZICE</span>
            <span className="save-modal-sub"> • {campaign.title}</span>
          </div>
          <button type="button" className="map-expand-btn" onClick={onClose} title="Zavřít (Esc)">
            ✕
          </button>
        </div>

        <div className="save-current-bar">
          <div className="save-current-meta">
            <span>
              Aktuálně: <strong>{campaign.roomName(state.room)}</strong>
            </span>
            <span className="save-sep">•</span>
            <span>{state.moves} tahů</span>
            <span className="save-sep">•</span>
            <span>batoh: {state.items.length}</span>
          </div>
          <input
            type="text"
            className="save-label-input"
            value={label}
            maxLength={48}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Volitelný popisek pozice (např. Před trollem)..."
            aria-label="Popisek ukládané pozice"
          />
        </div>

        {!storageOk && (
          <div className="save-alert warn">
            Prohlížeč pro tento soubor nepovoluje místní úložiště (<code>localStorage</code>). Pro bezpečné uložení
            použij <strong>Export do souboru (.json)</strong> níže.
          </div>
        )}

        {notice && <div className={`save-alert ${notice.kind === 'err' ? 'warn' : 'ok'}`}>{notice.text}</div>}

        <div className="save-slot-list">
          {slotNumbers.map((num) => {
            const entry = saves[num]
            return (
              <div key={num} className={`save-slot-row ${entry ? 'filled' : 'empty'}`}>
                <span className="save-slot-num">#{num}</span>
                <div className="save-slot-info">
                  {entry ? (
                    <>
                      <div className="save-slot-title">{entry.label}</div>
                      <div className="save-slot-meta">
                        <span>{entry.roomName}</span>
                        <span>•</span>
                        <span>{entry.moves} tahů</span>
                        <span>•</span>
                        <span>batoh: {entry.itemCount}</span>
                        {entry.savedAt && (
                          <>
                            <span>•</span>
                            <span>{formatSaveTime(entry.savedAt)}</span>
                          </>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="save-slot-empty">Prázdný slot</div>
                  )}
                </div>

                <div className="save-slot-actions">
                  <button
                    type="button"
                    className="save-btn primary"
                    disabled={!storageOk}
                    onClick={() => {
                      onSaveSlot(num, label)
                      setLabel('')
                    }}
                    title={entry ? `Přepsat slot ${num} aktuální pozicí` : `Uložit aktuální pozici do slotu ${num}`}
                  >
                    {entry ? 'Přepsat' : 'Uložit'}
                  </button>
                  {entry && (
                    <>
                      <button
                        type="button"
                        className="save-btn load"
                        onClick={() => onLoadSlot(num)}
                        title={`Nahrát pozici ze slotu ${num}`}
                      >
                        Nahrát
                      </button>
                      <button
                        type="button"
                        className="save-btn danger"
                        onClick={() => onDeleteSlot(num)}
                        title={`Smazat slot ${num}`}
                        aria-label={`Smazat slot ${num}`}
                      >
                        ×
                      </button>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        <div className="save-file-bar">
          <div className="save-file-copy">
            <strong>Přenos přes soubor (.json)</strong>
            <span>Funguje i offline a mezi prohlížeči. Import automaticky přepne správnou kapitolu.</span>
          </div>
          <div className="save-file-actions">
            <button type="button" className="save-btn primary" onClick={() => onExportFile(label)}>
              ⬇ Exportovat .json
            </button>
            <button type="button" className="save-btn load" onClick={onTriggerImport}>
              ⬆ Importovat .json
            </button>
          </div>
        </div>

        <div className="save-footer-tip">
          Textové příkazy: <code>ulož [1–5] [popisek]</code> • <code>nahraj [1–5]</code> • <code>export</code> •{' '}
          <code>import</code> • <code>pozice</code>
        </div>
      </div>
    </div>
  )
}
