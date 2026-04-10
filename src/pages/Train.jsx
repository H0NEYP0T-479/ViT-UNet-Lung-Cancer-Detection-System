import { useState, useEffect, useRef } from 'react'
import { startTraining, getTrainingStatus, stopTraining, uploadData, getDataStats } from '../services/api'

export default function Train() {
  const [config,    setConfig]    = useState({ epochs: 50, batch_size: 16, learning_rate: 0.0001 })
  const [status,    setStatus]    = useState(null)
  const [logs,      setLogs]      = useState([])
  const [dataStats, setDataStats] = useState({ cancer: 0, normal: 0 })
  const pollRef = useRef()
  const logRef  = useRef()

  const addLog = (msg, type = '') =>
    setLogs(prev => [...prev.slice(-200), { msg, type, id: Date.now() + Math.random() }])

  const fetchStats = () =>
    getDataStats().then(r => setDataStats({ cancer: r.data.cancer_images, normal: r.data.normal_images })).catch(() => {})

  useEffect(() => {
    fetchStats()
    return () => clearInterval(pollRef.current)
  }, [])

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight
  }, [logs])

  const startPoll = () => {
    pollRef.current = setInterval(async () => {
      try {
        const s = (await getTrainingStatus()).data
        setStatus(s)
        if (s.epoch) addLog(`Epoch ${s.epoch}/${s.total_epochs} — loss: ${s.train_loss} — val_acc: ${s.val_acc}`, 'ok')
        if (!s.running) { clearInterval(pollRef.current); addLog(s.error || s.message, s.error ? 'err' : 'info') }
      } catch {}
    }, 2000)
  }

  const handleStart = async () => {
    if (dataStats.cancer + dataStats.normal === 0) {
      addLog('No training data! Upload images first.', 'err'); return
    }
    setLogs([])
    try {
      await startTraining(config)
      addLog('Training started...', 'info')
      startPoll()
    } catch (e) { addLog(e.response?.data?.error || 'Failed to start', 'err') }
  }

  const handleStop = async () => {
    clearInterval(pollRef.current)
    await stopTraining().catch(() => {})
    addLog('Stop signal sent', 'err')
    setStatus(prev => ({ ...prev, running: false }))
  }

  const handleUpload = async (e, label) => {
    const file = e.target.files[0]; if (!file) return
    const fd = new FormData(); fd.append('file', file); fd.append('label', label)
    try {
      await uploadData(fd)
      addLog(`Uploaded ${file.name} → ${label}`, 'ok')
      fetchStats()
    } catch (err) { addLog(`Upload failed: ${err.response?.data?.error || err.message}`, 'err') }
  }

  const progress = status?.total_epochs ? Math.round((status.epoch / status.total_epochs) * 100) : 0

  return (
    <div className="fade-up">
      <div className="page-header">
        <h1 className="page-title">Train Models</h1>
        <p className="page-sub">Train ViT classifier + UNet segmenter</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div>
          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 16 }}>Config</h3>
            {[
              { key: 'epochs',        label: 'Epochs',        step: 1 },
              { key: 'batch_size',    label: 'Batch Size',    step: 1 },
              { key: 'learning_rate', label: 'Learning Rate', step: 0.00001 },
            ].map(f => (
              <div className="form-group" key={f.key}>
                <label className="form-label">{f.label}</label>
                <input className="form-input" type="number" step={f.step}
                  value={config[f.key]}
                  onChange={e => setConfig(p => ({ ...p, [f.key]: +e.target.value }))} />
              </div>
            ))}
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-primary" onClick={handleStart} disabled={status?.running}>
                {status?.running ? '⟳ Training...' : '▲ Start'}
              </button>
              {status?.running && <button className="btn btn-danger" onClick={handleStop}>■ Stop</button>}
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 6 }}>Dataset</h3>
            <p style={{ color: 'var(--muted)', fontSize: 12, marginBottom: 14 }}>
              Cancer: <strong style={{ color: 'var(--danger)' }}>{dataStats.cancer}</strong> &nbsp;|&nbsp;
              Normal: <strong style={{ color: 'var(--success)' }}>{dataStats.normal}</strong>
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              {['cancer', 'normal'].map(label => (
                <label key={label} className="btn btn-ghost" style={{ cursor: 'pointer' }}>
                  + {label.charAt(0).toUpperCase() + label.slice(1)}
                  <input type="file" hidden accept=".jpg,.jpeg,.png,.zip"
                    onChange={e => handleUpload(e, label)} />
                </label>
              ))}
            </div>
            <p style={{ fontSize: 11, color: 'var(--muted)', marginTop: 10 }}>Upload images or a ZIP (cancer/ + normal/ folders)</p>
          </div>
        </div>

        <div>
          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 16 }}>Progress</h3>
            {status ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--muted)', marginBottom: 6 }}>
                  <span>{status.message}</span><span>{progress}%</span>
                </div>
                <div className="progress-bar" style={{ height: 10, marginBottom: 16 }}>
                  <div className="progress-fill" style={{ width: `${progress}%` }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                  {[
                    { label: 'Epoch',     value: `${status.epoch}/${status.total_epochs}` },
                    { label: 'Loss',      value: status.train_loss ?? '—' },
                    { label: 'Val Acc',   value: status.val_acc ? `${(status.val_acc*100).toFixed(1)}%` : '—' },
                  ].map(s => (
                    <div key={s.label}>
                      <div style={{ fontSize: 10, color: 'var(--muted)', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>{s.label}</div>
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18 }}>{s.value}</div>
                    </div>
                  ))}
                </div>
              </>
            ) : <p style={{ color: 'var(--muted)', fontSize: 13 }}>No training started yet.</p>}
          </div>

          <div className="card">
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 12 }}>Log</h3>
            <div className="train-log" ref={logRef}>
              {logs.length === 0
                ? <span style={{ color: 'var(--border2)' }}>Logs will appear here...</span>
                : logs.map(l => <div key={l.id} className={`log-line ${l.type}`}>{l.msg}</div>)}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}