import { useEffect } from 'react'
import type { Campaign } from './campaign'

type Props = {
  campaign: Campaign<any>
  isFreshStart: boolean
  onClose: () => void
}

export function IntroModal({ campaign, isFreshStart, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        e.preventDefault()
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const { intro } = campaign

  return (
    <div
      className="map-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Úvod kapitoly ${campaign.title}`}
      onClick={onClose}
    >
      <div className="intro-modal" onClick={(e) => e.stopPropagation()}>
        <div className="intro-head">
          <div className="intro-eyebrow">
            <span className="brand-stripes intro-stripes" aria-hidden="true">
              <i style={{ background: '#ff3b5c' }} />
              <i style={{ background: '#ffd53d' }} />
              <i style={{ background: '#68e356' }} />
              <i style={{ background: '#3ee8ff' }} />
            </span>
            <span>{intro.eyebrow}</span>
          </div>
          <button type="button" className="map-expand-btn" onClick={onClose} title="Zavřít (Esc)">
            ✕
          </button>
        </div>

        <h2 className="intro-title">{intro.title}</h2>
        <div className="intro-subtitle">{campaign.subtitle}</div>

        <div className="intro-body">
          {intro.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        <div className="intro-goal">
          <span className="intro-goal-label">CÍL VÝPRAVY</span>
          <span>{intro.goal}</span>
        </div>

        <div className="intro-controls-tip">
          Ovládání: ťukej/klikej na obraz, podtržená slova, batoh i mapu — nebo piš české příkazy. Pozici můžeš kdykoli
          uložit přes <strong>Pozice</strong>.
        </div>

        <div className="intro-footer">
          <button type="button" className="intro-cta" onClick={onClose}>
            {isFreshStart ? intro.cta : 'Zpět do hry ▶'}
          </button>
        </div>
      </div>
    </div>
  )
}
