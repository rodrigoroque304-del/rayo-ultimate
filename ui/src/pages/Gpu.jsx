import { useState } from 'react'
import { call } from '../api.js'
import { useT, useToast, errorText } from '../ui.jsx'

// Each row: [category, setting, what to choose]
const TABS = {
  NVIDIA: {
    files: [['Rayo-Competitivo.nip', 'Perfil competitivo'], ['Rayo-Equilibrado.nip', 'Perfil equilibrado']],
    how: 'También puedes guardar los perfiles .nip en Descargas.',
    rows: [['FPS', 'Panel NVIDIA · Energía', 'Máximo rendimiento'], ['Latencia', 'En el juego · Reflex', 'Activado'], ['FPS', 'En el juego · DLSS (RTX)', 'Rendimiento o Equilibrado'], ['Fluidez', 'Monitor con G-Sync', 'Limitar FPS un poco bajo los Hz']],
  },
  AMD: {
    rows: [['Latencia', 'Anti-Lag 2 dentro del juego', 'Activado si aparece'], ['Fluidez', 'Radeon Chill', 'Desactivado al competir'], ['FPS', 'En el juego · FSR', 'Calidad o Rendimiento'], ['Latencia', 'Generación de fotogramas', 'Desactivada en shooters'], ['Fluidez', 'Enhanced Sync', 'Desactivado si hay tirones']],
  },
  Intel: {
    rows: [['FPS', 'En el juego · XeSS', 'Calidad o Rendimiento'], ['Latencia', 'Low Latency / XeLL', 'Activado si aparece'], ['FPS', 'Driver Intel Graphics', 'Actualizado desde Intel o el fabricante'], ['FPS', 'Laptop', 'Con cargador y modo rendimiento'], ['FPS', 'RAM', 'Dos módulos (doble canal)']],
  },
  General: {
    files: [['Rayo-PuntoRestauracion.bat', 'Punto de restauración'], ['Rayo-RepararWindows.bat', 'Reparar Windows'], ['Rayo-ReiniciarRed.bat', 'Reiniciar red']],
    how: 'Los scripts son de mantenimiento: no suben FPS por sí solos. Ejecútalos como administrador.',
    rows: [['FPS', 'BIOS · XMP o EXPO', 'Activado si la RAM lo admite'], ['FPS', 'BIOS · Resizable BAR', 'Activado si es compatible'], ['FPS', 'Fortnite · Modo de renderizado', 'Rendimiento'], ['FPS', 'Sombras y efectos', 'Bajos o apagados'], ['Fluidez', 'Monitor', 'Hz máximos en Windows'], ['Fluidez', 'Límite de FPS', 'Uno que la PC sostenga']],
  },
}

export default function GpuPage() {
  const t = useT()
  const toast = useToast()
  const [tab, setTab] = useState('NVIDIA')
  const { files = [], how, rows } = TABS[tab]
  const save = async (name) => {
    try { toast(t('Guardado en ', 'Saved to ') + await call('export_file', { name }), 'good') } catch (e) { toast(errorText(e, t), 'bad') }
  }
  const npi = async (profile) => {
    try { await call('nvidia_inspector', { profile }); toast(profile ? t('Perfil enviado (con respaldo previo). Reinicia el juego.', 'Profile sent (backed up first). Restart the game.') : 'NVIDIA Profile Inspector', 'good') } catch (e) { toast(errorText(e, t), 'bad') }
  }
  return (
    <div className="page">
      <h1>{t('GPU y FPS', 'GPU & FPS')}</h1>
      <p className="sub">{t('Ajustes por marca. Mide tus FPS antes y después: la mejora depende de cada PC.', 'Settings by vendor. Measure FPS before and after: gains depend on the PC.')}</p>
      <div className="row">{Object.keys(TABS).map((k) => <button key={k} className={k === tab ? 'btn primary' : 'btn'} onClick={() => setTab(k)}>{k}</button>)}</div>
      {tab === 'NVIDIA' && (
        <div className="card">
          <p>{t('NVIDIA Profile Inspector (de Orbmu2k, licencia MIT) ya viene incluido.', 'NVIDIA Profile Inspector (by Orbmu2k, MIT) is included.')}</p>
          <div className="row">
            <button className="btn primary" onClick={() => npi('competitivo')}>{t('Aplicar competitivo', 'Apply competitive')}</button>
            <button className="btn" onClick={() => npi('equilibrado')}>{t('Aplicar equilibrado', 'Apply balanced')}</button>
            <button className="btn" onClick={() => npi(null)}>{t('Abrir Inspector', 'Open Inspector')}</button>
          </div>
        </div>
      )}
      {files.length > 0 && (
        <div className="card">
          <p>{how}</p>
          <div className="row">{files.map(([name, label]) => <button key={name} className="btn" onClick={() => save(name)}>{label}</button>)}</div>
        </div>
      )}
      <div className="card">
        {rows.map(([kind, what, value]) => (
          <div className="settings-row" key={what}><div><strong>{what}</strong><span>{value}</span></div><b className={'chip ' + kind}>{kind}</b></div>
        ))}
      </div>
    </div>
  )
}
