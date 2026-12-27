// Bear Performance — by Bear Client · developed by Saayk · MIT License
import { useEffect, useRef, useState } from 'react'
import { PageHead, Switch, useApp, useT } from '../ui.jsx'
import { COLORS, RETICLES, Reticle, fromPrefs } from '../Reticle.jsx'

const LOOK = ['crosshairStyle', 'crosshairColor', 'crosshairSize', 'crosshairThickness', 'crosshairGap', 'crosshairOpacity', 'crosshairOutline', 'crosshairX', 'crosshairY']
// Browser key codes match Windows virtual key codes for keyboards; mouse buttons are mapped here.
const MOUSE = [1, 4, 2, 5, 6]
const NAMES = { 0: '—', 1: 'Click izq.', 2: 'Click der.', 4: 'Rueda (click)', 5: 'Mouse 4', 6: 'Mouse 5', 16: 'Shift', 17: 'Ctrl', 18: 'Alt', 20: 'Caps', 32: 'Space', 9: 'Tab' }
const keyName = (k) => NAMES[k] ?? (k >= 112 && k <= 123 ? `F${k - 111}` : k >= 96 && k <= 105 ? `Num ${k - 96}` : (k >= 48 && k <= 57) || (k >= 65 && k <= 90) ? String.fromCharCode(k) : `#${k}`)

const SLIDERS = [
  ['crosshairSize', 'Tamaño', 'Size', 6, 128, 'px'],
  ['crosshairThickness', 'Grosor', 'Thickness', 1, 8, 'px'],
  ['crosshairGap', 'Hueco central', 'Centre gap', 0, 24, 'px'],
  ['crosshairOpacity', 'Opacidad', 'Opacity', 20, 100, '%'],
  ['crosshairX', 'Mover horizontal', 'Move sideways', -60, 60, 'px'],
  ['crosshairY', 'Mover vertical', 'Move up/down', -60, 60, 'px']
]

export default function Crosshair() {
  const t = useT()
  const { prefs, savePrefs } = useApp()
  // Sliders change a local copy at once and save a moment after you stop moving them.
  const [draft, setDraft] = useState(prefs)
  const timer = useRef(0)
  useEffect(() => setDraft(prefs), [prefs])
  useEffect(() => () => clearTimeout(timer.current), [])
  const set = (patch, now = true) => {
    const next = { ...draft, ...patch }
    setDraft(next)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => savePrefs(next), now ? 0 : 180)
  }
  const cfg = fromPrefs(draft)
  const slots = draft.crosshairSlots ?? []
  const look = () => Object.fromEntries(LOOK.map((k) => [k, draft[k]]))
  const [listening, setListening] = useState(-1)
  const edit = (i, patch) => set({ crosshairSlots: slots.map((s, j) => (j === i ? { ...s, look: { ...s.look, ...patch } } : s)) }, false)
  const [code, setCode] = useState('')
  const share = () => { const c = 'RAYO:' + btoa(JSON.stringify(look())); setCode(c); navigator.clipboard.writeText(c).catch(() => undefined) }
  const load = () => {
    try {
      const data = JSON.parse(atob(code.trim().replace(/^RAYO:/, '')))
      set({ ...Object.fromEntries(LOOK.filter((k) => k in data).map((k) => [k, data[k]])), crosshair: true })
    } catch { setCode(t('Código no válido', 'Invalid code')) }
  }
  // While a slot is listening, the next key or mouse button becomes its key (Esc cancels).
  useEffect(() => {
    if (listening < 0) return
    const done = (code) => { if (code !== 27) { if (listening === 99) set({ crosshairToggleKey: code }); else bind(listening, code) } setListening(-1) }
    const onKey = (e) => { e.preventDefault(); done(e.keyCode) }
    const onMouse = (e) => { e.preventDefault(); done(MOUSE[e.button]) }
    const off = () => { window.removeEventListener('keydown', onKey, true); window.removeEventListener('mousedown', onMouse, true) }
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('mousedown', onMouse, true)
    return off
  })
  // One key, one crosshair: binding a key takes it from any other slot.
  const bind = (i, key) => set({ crosshairSlots: slots.map((s, j) => (j === i ? { ...s, key } : key && s.key === key ? { ...s, key: 0 } : s)) })

  return (
    <div className="page">
      <PageHead title={t('Mira', 'Crosshair')} text={t('Una mira fija en el centro exacto de la pantalla, encima de todo. No toca el juego: es una capa de Windows, así que funciona en cualquier juego en ventana o pantalla completa sin bordes.', 'A crosshair fixed to the exact centre of the screen, above everything. It does not touch the game: it is a Windows layer, so it works with any game in windowed or borderless full screen.')} />

      <div className="cross-layout">
        <div className="card cross-preview-card">
          <div className="spread">
            <div>
              <h3>{t('Mostrar mira', 'Show crosshair')}</h3>
              <p className="sub">{draft.crosshair ? t('Activa: la ves encima de todo ahora mismo.', 'On: you can see it above everything right now.') : t('Apagada.', 'Off.')}</p>
            </div>
            <Switch label={t('Mostrar mira', 'Show crosshair')} checked={draft.crosshair} onChange={(v) => set({ crosshair: v })} />
          </div>
          <div className="cross-preview">
            <Reticle cfg={cfg} box={200} scale={1.2} />
          </div>
          <div className="settings-row">
            <div><strong>{t('Borde negro', 'Black outline')}</strong><span>{t('Se ve sobre fondos claros y oscuros.', 'Stays visible on light and dark backgrounds.')}</span></div>
            <Switch label={t('Borde negro', 'Black outline')} checked={draft.crosshairOutline} onChange={(v) => set({ crosshairOutline: v })} />
          </div>
          <div className="settings-row">
            <div><strong>{t('Solo en pantalla completa', 'Full screen only')}</strong><span>{t('Se oculta en el escritorio y en ventanas normales; aparece al jugar a pantalla completa.', 'Hides on the desktop and normal windows; shows when you play full screen.')}</span></div>
            <Switch label={t('Solo en pantalla completa', 'Full screen only')} checked={draft.crosshairFullscreenOnly} onChange={(v) => set({ crosshairFullscreenOnly: v })} />
          </div>
          <p className="sub cross-note">{t('En «pantalla completa exclusiva» Windows le da toda la pantalla al juego y nada puede dibujarse encima. Elige «ventana sin bordes» o «pantalla completa sin bordes» en los gráficos del juego.', 'In "exclusive full screen" Windows hands the whole screen to the game and nothing can be drawn over it. Pick "borderless window" or "borderless full screen" in the game\'s graphics settings.')}</p>
        </div>

        <div className="card">
          <h3>{t('Color', 'Colour')}</h3>
          <div className="swatches">
            {COLORS.map(([hex, es, en]) => (
              <button key={hex} className="swatch" style={{ '--c': hex }} aria-pressed={draft.crosshairColor === hex} title={t(es, en)} aria-label={t(es, en)} onClick={() => set({ crosshairColor: hex })} />
            ))}
            <label className="swatch custom" title={t('Color personalizado', 'Custom colour')}>
              <input type="color" value={draft.crosshairColor} onChange={(e) => set({ crosshairColor: e.target.value.toLowerCase() }, false)} />
            </label>
          </div>
          <div className="cross-sliders">
            {SLIDERS.map(([key, es, en, min, max, unit]) => (
              <label key={key} className="slider">
                <span>{t(es, en)}<b>{draft[key]}{unit}</b></span>
                <input type="range" min={min} max={max} value={draft[key]} onChange={(e) => set({ [key]: Number(e.target.value) }, false)} />
              </label>
            ))}
          </div>
          <button className="btn ghost" onClick={() => set({ crosshairX: 0, crosshairY: 0 })} disabled={!draft.crosshairX && !draft.crosshairY}>{t('Centrar de nuevo', 'Re-centre')}</button>
        </div>
      </div>

      <div className="card">
        <div className="spread">
          <div>
            <h3>{t('Mis miras', 'My crosshairs')}</h3>
            <p className="sub">{t('Arma una mira, guárdala y asígnale una tecla.', 'Build a crosshair, save it and give it a key.')}</p>
          </div>
          <button className="btn primary" disabled={slots.length >= 8} onClick={() => set({ crosshairSlots: [...slots, { key: 0, look: look() }] })}>{t('Guardar mira actual', 'Save current crosshair')}</button>
        </div>
        {slots.map((s, i) => (
          <div className="settings-row" key={i}>
            <Reticle cfg={fromPrefs({ ...draft, ...s.look })} box={56} />
            {LOOK.every((k) => s.look[k] === draft[k]) && <b>{t('En uso', 'In use')}</b>}
            <button className="btn" onClick={() => setListening(i)}>{listening === i ? t('Pulsa una tecla…', 'Press a key…') : `${t('Tecla', 'Key')}: ${keyName(s.key)}`}</button>
            <select aria-label={t('Forma', 'Shape')} value={s.look.crosshairStyle} onChange={(e) => edit(i, { crosshairStyle: e.target.value })}>
              {RETICLES.map((r) => <option key={r.id} value={r.id}>{t(r.es, r.en)}</option>)}
            </select>
            <input type="color" aria-label={t('Color', 'Colour')} value={s.look.crosshairColor} onChange={(e) => edit(i, { crosshairColor: e.target.value.toLowerCase() })} />
            <input type="range" aria-label={t('Tamaño', 'Size')} min={6} max={128} value={s.look.crosshairSize} onChange={(e) => edit(i, { crosshairSize: Number(e.target.value) })} />
            <button className="btn" onClick={() => set({ ...s.look, crosshair: true })}>{t('Usar', 'Use')}</button>
            <button className="btn ghost" onClick={() => set({ crosshairSlots: slots.filter((_, j) => j !== i) })}>{t('Borrar', 'Delete')}</button>
          </div>
        ))}
      </div>

      <div className="card">
        <h3>{t('Ocultar y compartir', 'Hide and share')}</h3>
        <div className="settings-row">
          <span>{t('Ocultar al apuntar (clic derecho)', 'Hide while aiming (right click)')}</span>
          <input type="checkbox" checked={!!draft.crosshairHideAim} onChange={(e) => set({ crosshairHideAim: e.target.checked })} />
        </div>
        <div className="settings-row">
          <span>{t('Tecla para mostrar u ocultar', 'Show or hide key')}</span>
          <button className="btn" onClick={() => setListening(99)}>{listening === 99 ? t('Pulsa una tecla…', 'Press a key…') : keyName(draft.crosshairToggleKey ?? 0)}</button>
          <button className="btn ghost" onClick={() => set({ crosshairToggleKey: 0 })}>{t('Quitar', 'Clear')}</button>
        </div>
        <div className="settings-row">
          <input aria-label={t('Código de mira', 'Crosshair code')} value={code} onChange={(e) => setCode(e.target.value)} placeholder="RAYO:…" />
          <button className="btn" onClick={share}>{t('Copiar mi mira', 'Copy my crosshair')}</button>
          <button className="btn primary" onClick={load}>{t('Usar código', 'Use code')}</button>
        </div>
      </div>

      <div className="card">
        <h3>{t(`Formas (${RETICLES.length})`, `Shapes (${RETICLES.length})`)}</h3>
        <div className="shapes">
          {RETICLES.map((r) => (
            <button key={r.id} className="shape" aria-pressed={draft.crosshairStyle === r.id} title={t(r.es, r.en)} onClick={() => set({ crosshairStyle: r.id })}>
              <Reticle cfg={{ ...cfg, style: r.id, size: 34, gap: Math.min(cfg.gap, 6), thickness: Math.min(cfg.thickness, 3), opacity: 100 }} box={56} />
              <span>{t(r.es, r.en)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
