import { useEffect, useState } from 'react'
import { call, inTauri, windowAction } from './api.js'

// Shows the activation screen until this PC has a valid key. Rust also rejects every command.
export default function Gate({ children }) {
  const [state, setState] = useState(inTauri ? null : { active: true })
  const [key, setKey] = useState('')
  const [error, setError] = useState('')
  useEffect(() => { if (inTauri) call('license_status').then(setState).catch((e) => setError(String(e))) }, [])
  if (state?.active) return children
  const activate = async () => {
    try { await call('activate', { key }); location.reload() } catch { setError('Clave no válida o vencida.') }
  }
  return (
    <div className="gate" data-tauri-drag-region>
      <div className="card">
        <h2>Activar Rayo Ultimate</h2>
        <p>Envía este código de equipo a tu técnico:</p>
        <code>{state?.code ?? '…'}</code>
        <input value={key} onChange={(e) => setKey(e.target.value)} placeholder="Pega aquí tu clave" />
        {error && <p>{error}</p>}
        <button className="btn primary" onClick={activate}>Activar</button>
        <div className="row">
          <button className="btn" onClick={() => call('open_link', { name: 'discord' })}>Discord</button>
          <button className="btn" onClick={() => call('open_link', { name: 'instagram' })}>Instagram</button>
        </div>
        <button className="btn ghost" onClick={() => windowAction('close')}>Cerrar</button>
      </div>
    </div>
  )
}
