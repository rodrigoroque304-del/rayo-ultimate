// Bear Performance — by Bear Client · developed by Saayk · MIT License
import { useState } from 'react'
import { call } from '../api.js'
import { Icon, PageHead, Spinner, errorText, useCommand, useT, useToast } from '../ui.jsx'

export default function Network() {
  const t = useT()
  const toast = useToast()
  const gateway = useCommand('gateway')
  const [bench, setBench] = useState()
  const [busy, setBusy] = useState('')

  const latency = gateway.data?.latency ?? []
  const lost = gateway.data ? gateway.data.sent - latency.length : 0
  const avg = latency.length ? latency.reduce((a, b) => a + b, 0) / latency.length : null
  const jitter = latency.length > 1 ? latency.slice(1).reduce((a, v, i) => a + Math.abs(v - latency[i]), 0) / (latency.length - 1) : null

  const [net, setNet] = useState()
  const stats = (times) => {
    const ok = times.filter((v) => v != null)
    const avg = ok.length ? ok.reduce((a, b) => a + b, 0) / ok.length : null
    const jit = ok.length > 1 ? ok.slice(1).reduce((a, v, i) => a + Math.abs(v - ok[i]), 0) / (ok.length - 1) : 0
    return { avg, jit, lost: times.length - ok.length }
  }
  const verdict = () => {
    if (lost > 0 || (jitter ?? 0) > 5) return t('La conexión con tu router es inestable: prueba con cable o acércate al Wi-Fi.', 'The link to your router is unstable: try a cable or move closer to the Wi-Fi.')
    const rows = net.map((r) => stats(r.times))
    if (rows.filter((r) => r.lost > 0 || r.jit > 15).length >= 2) return t('Tu router responde bien pero internet varía: cierra descargas o habla con tu proveedor.', 'Your router is fine but the internet varies: stop downloads or contact your provider.')
    return t('Conexión estable en esta prueba.', 'Stable connection in this test.')
  }
  async function runPing() {
    setBusy('ping')
    try { gateway.reload(); setNet(await call('ping_internet')) } catch (e) { toast(errorText(e, t), 'bad') } finally { setBusy('') }
  }

  async function runBench() {
    setBusy('bench')
    try { setBench(await call('dns_benchmark')) } catch (e) { toast(errorText(e, t), 'bad') } finally { setBusy('') }
  }

  async function use(id) {
    setBusy(id)
    try {
      const ok = await call('dns_apply', { id })
      if (ok !== false) toast(t('DNS cambiados. Puedes volver a los anteriores desde Restauración.', 'DNS changed. You can go back from Restore.'), 'ok')
    } catch (e) { toast(errorText(e, t), 'bad') } finally { setBusy('') }
  }

  const rows = bench?.rows ?? []
  const worst = Math.max(1, ...rows.map((r) => r.median ?? 0))

  return (
    <div className="page">
      <PageHead title={'Ping'} text={t('Latencia con tu router y los DNS más rápidos desde tu conexión. Esto mide cómo se conectan juegos, launchers y webs, no el ping dentro de la partida.', 'Latency to your router and the fastest DNS from your connection. This measures how games, launchers and sites connect, not in-match ping.')} />

      <div className="grid four">
        <div className="card metric"><span className="label">{t('Router', 'Router')}</span><div className="num" style={{ fontSize: 20 }}>{gateway.loading ? '…' : gateway.data?.gateway ?? '—'}</div></div>
        <div className="card metric"><span className="label">{t('Latencia media', 'Average latency')}</span><div className="num">{avg == null ? '—' : avg.toFixed(1)}<small>ms</small></div></div>
        <div className="card metric"><span className="label">Jitter</span><div className="num">{jitter == null ? '—' : jitter.toFixed(1)}<small>ms</small></div></div>
        <div className="card metric"><span className="label">{t('Paquetes perdidos', 'Packet loss')}</span><div className="num">{gateway.data ? lost : '—'}<small>/ {gateway.data?.sent ?? 8}</small></div></div>
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <h3>{t('Ping y estabilidad', 'Ping and stability')}</h3>
            <p className="sub">{t('Mide el tiempo de conexión a servidores conocidos. No es el ping dentro de la partida.', 'Times connections to well-known servers. It is not your in-match ping.')}</p>
          </div>
          <button className="btn primary" disabled={!!busy} onClick={runPing}>{busy === 'ping' ? <Spinner /> : t('Medir ping', 'Test ping')}</button>
        </div>
        {net?.map((r) => {
          const s = stats(r.times)
          return (
            <div className="settings-row" key={r.name}>
              <strong>{r.name}</strong>
              <span className="mono">{s.avg == null ? '—' : s.avg.toFixed(0) + ' ms'} · jitter {s.jit.toFixed(0)} ms · {t('fallos', 'failed')} {s.lost}/8</span>
            </div>
          )
        })}
        {net && !gateway.loading && <p>{verdict()}</p>}
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <h3>{t('DNS más rápido', 'Fastest DNS')}</h3>
            <p className="sub">{t('Mide 20 consultas a webs populares en cada servidor y ordena por la mediana.', 'Runs 20 lookups of popular sites on each server and ranks by the median.')}</p>
          </div>
          <div className="row">
            <button className="btn ghost" onClick={gateway.reload}><Icon name="refresh" />{t('Medir router', 'Test router')}</button>
            <button className="btn primary" disabled={!!busy} onClick={runBench}>{busy === 'bench' ? <Spinner /> : <Icon name="network" />}{bench ? t('Repetir prueba', 'Run again') : t('Probar DNS', 'Test DNS')}</button>
          </div>
        </div>
        {busy === 'bench' && !bench && <div className="skeleton" style={{ height: 160 }} />}
        {!bench && busy !== 'bench' && <div className="empty">{t('La prueba tarda unos 20 segundos.', 'The test takes about 20 seconds.')}</div>}
        {rows.map((r) => (
          <div className="dns-row" key={r.id}>
            <div><strong>{r.id === 'current' ? t('Tus DNS actuales', 'Your current DNS') : r.name}</strong><div className="muted small mono">{r.servers.join(', ')}</div></div>
            <div className="bar"><i style={{ width: r.median == null ? 0 : Math.max(4, (100 * r.median) / worst) + '%' }} /></div>
            <div className="mono" style={{ textAlign: 'right' }}>{r.median == null ? '—' : r.median.toFixed(1) + ' ms'}</div>
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              {r.id === bench.best && <span className="pill grad">{t('Mejor', 'Best')}</span>}
              {r.id !== 'current' && <button className="btn" disabled={!!busy} onClick={() => use(r.id)}>{busy === r.id ? <Spinner /> : t('Usar', 'Use')}</button>}
            </div>
          </div>
        ))}
        {bench?.adapters?.length > 0 && <p className="muted small" style={{ marginTop: 12 }}>{t('Se cambia en: ', 'Applies to: ')}{bench.adapters.map((a) => a.name).join(', ')}</p>}
      </div>
    </div>
  )
}
