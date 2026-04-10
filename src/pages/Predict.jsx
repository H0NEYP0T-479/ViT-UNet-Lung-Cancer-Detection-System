import { useState, useRef } from 'react'
import { predictImage } from '../services/api'

export default function Predict() {
  const [file,    setFile]    = useState(null)
  const [preview, setPreview] = useState(null)
  const [result,  setResult]  = useState(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)
  const [drag,    setDrag]    = useState(false)
  const inputRef = useRef()

  const handleFile = (f) => {
    if (!f) return
    setFile(f); setResult(null); setError(null)
    setPreview(URL.createObjectURL(f))
  }

  const submit = async () => {
    if (!file) return
    setLoading(true); setError(null); setResult(null)
    try {
      const fd = new FormData(); fd.append('file', file)
      const res = await predictImage(fd)
      setResult(res.data.result)
    } catch (e) {
      setError(e.response?.data?.error || 'Prediction failed — is the backend running?')
    } finally { setLoading(false) }
  }

  const badgeClass = (label) => ({
    'High Risk': 'badge-danger', 'Moderate Risk': 'badge-warn',
    'Low Risk': 'badge-warn', 'Normal': 'badge-success'
  }[label] || 'badge-success')

  return (
    <div className="fade-up">
      <div className="page-header">
        <h1 className="page-title">Run Prediction</h1>
        <p className="page-sub">Upload a CT scan image to detect lung cancer</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Upload */}
        <div>
          <div
            className={`upload-zone ${drag ? 'drag-over' : ''}`}
            onClick={() => inputRef.current.click()}
            onDragOver={e => { e.preventDefault(); setDrag(true) }}
            onDragLeave={() => setDrag(false)}
            onDrop={e => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]) }}
          >
            <div className="upload-icon">{preview ? '🫁' : '⬆'}</div>
            {preview
              ? <img src={preview} alt="preview" className="img-preview" />
              : <p className="upload-text"><strong>Click or drag</strong><br />JPG, JPEG, PNG</p>}
          </div>
          <input ref={inputRef} type="file" accept=".jpg,.jpeg,.png" hidden onChange={e => handleFile(e.target.files[0])} />

          <div style={{ marginTop: 16, display: 'flex', gap: 10 }}>
            <button className="btn btn-primary" onClick={submit} disabled={!file || loading}>
              {loading ? '⟳ Analyzing...' : '◎ Analyze'}
            </button>
            {file && <button className="btn btn-ghost" onClick={() => { setFile(null); setPreview(null); setResult(null) }}>Clear</button>}
          </div>

          {error && (
            <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)', borderRadius: 8, color: 'var(--danger)', fontSize: 13 }}>
              {error}
            </div>
          )}
        </div>

        {/* Result */}
        <div>
          {result ? (
            <div className="card fade-up">
              <div style={{ marginBottom: 20 }}>
                <div className="card-label">Diagnosis</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 6 }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700 }}>{result.prediction}</span>
                  <span className={`result-badge ${badgeClass(result.risk_label)}`}>{result.risk_label}</span>
                </div>
              </div>

              <div className="card-label" style={{ marginBottom: 12 }}>Probability</div>
              {[
                { label: 'Cancer', pct: result.probability_cancer, color: 'var(--danger)'  },
                { label: 'Normal', pct: result.probability_normal, color: 'var(--success)' },
              ].map(row => (
                <div key={row.label} className="prob-row">
                  <span className="prob-label">{row.label}</span>
                  <div className="progress-bar" style={{ flex: 1 }}>
                    <div className="progress-fill" style={{ width: `${row.pct}%`, background: row.color }} />
                  </div>
                  <span className="prob-pct" style={{ color: row.color }}>{row.pct}%</span>
                </div>
              ))}

              {result.segmentation_mask && (
                <div style={{ marginTop: 20 }}>
                  <div className="card-label" style={{ marginBottom: 8 }}>Segmentation Mask</div>
                  <img src={`data:image/png;base64,${result.segmentation_mask}`} alt="mask" className="img-preview" />
                </div>
              )}
              <div style={{ marginTop: 16, fontSize: 11, color: 'var(--muted)' }}>Device: {result.device_used}</div>
            </div>
          ) : (
            <div className="card" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
              <div style={{ textAlign: 'center', color: 'var(--muted)' }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>◎</div>
                <div style={{ fontSize: 13 }}>Upload an image to see results</div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-label" style={{ marginBottom: 8 }}>⚠ Disclaimer</div>
        <p style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.7 }}>
          For research and educational use only. Not a medical device. Always consult a qualified radiologist.
        </p>
      </div>
    </div>
  )
}