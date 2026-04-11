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
      setError(e.response?.data?.error || 'Prediction failed — ensure backend is running on port 5000')
    } finally { setLoading(false) }
  }

  const badgeClass = (label) => ({
    'High Risk': 'badge-danger', 'Moderate Risk': 'badge-warn',
    'Low Risk': 'badge-warn', 'Normal': 'badge-success',
  }[label] || 'badge-success')

  return (
    <div>
      <div className="page-header fade-up">
        <div className="page-eyebrow">AI Diagnostic Engine</div>
        <h1 className="page-title">Scan<br />Analysis</h1>
        <p className="page-sub">
          Upload a lung CT scan histopathological image to receive an AI-powered cancer detection report with confidence scoring and tumor segmentation.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'start' }}>

        <div className="fade-up-1">
          <div
            className={`upload-zone ${drag ? 'drag-over' : ''}`}
            onClick={() => inputRef.current.click()}
            onDragOver={e => { e.preventDefault(); setDrag(true) }}
            onDragLeave={() => setDrag(false)}
            onDrop={e => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]) }}
          >
            {preview
              ? <img src={preview} alt="preview" className="img-preview" />
              : <>
                  <span className="upload-icon">🫁</span>
                  <div className="upload-title">Drop CT Scan Here</div>
                  <p className="upload-text">
                    <strong>Click to browse files</strong> or drag & drop<br />
                    Supports JPG, JPEG, PNG — Max 50MB
                  </p>
                </>
            }
          </div>
          <input ref={inputRef} type="file" accept=".jpg,.jpeg,.png" hidden
            onChange={e => handleFile(e.target.files[0])} />

          <div style={{ marginTop: 16, display: 'flex', gap: 12 }}>
            <button className="btn btn-primary" onClick={submit}
              disabled={!file || loading} style={{ flex: 1, justifyContent: 'center' }}>
              {loading ? '⟳  Analyzing...' : '◉  Run Analysis'}
            </button>
            {file && (
              <button className="btn btn-ghost"
                onClick={() => { setFile(null); setPreview(null); setResult(null) }}>
                Clear
              </button>
            )}
          </div>

          {error && (
            <div style={{ marginTop: 14, padding: '16px 20px', background: 'var(--danger-bg)', border: '1px solid rgba(255,71,87,0.3)', borderRadius: 'var(--radius-sm)', color: 'var(--danger)', fontSize: 14, fontWeight: 600 }}>
              ⚠ {error}
            </div>
          )}

          <div className="card" style={{ marginTop: 20 }}>
            <div className="card-label">Supported Scan Types</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
              {[
                { label: 'Lung ACA', desc: 'Lung Adenocarcinoma' },
                { label: 'Lung SCC', desc: 'Squamous Cell Carcinoma' },
                { label: 'Lung N',   desc: 'Normal Lung Tissue' },
              ].map(t => (
                <div key={t.label} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: 12, fontWeight: 700, letterSpacing: 1, background: 'var(--cyan-dim)', border: '1px solid var(--border)', borderRadius: 4, padding: '2px 10px', color: 'var(--cyan)', whiteSpace: 'nowrap' }}>
                    {t.label}
                  </span>
                  <span style={{ fontSize: 13, color: 'var(--text2)' }}>{t.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="fade-up-2">
          {result ? (
            <div className="card" style={{ border: result.prediction === 'Cancer' ? '1px solid rgba(255,71,87,0.4)' : '1px solid rgba(0,230,118,0.4)' }}>
              <div style={{ background: result.prediction === 'Cancer' ? 'var(--danger-bg)' : 'var(--success-bg)', borderRadius: 'var(--radius-sm)', padding: '28px 24px', marginBottom: 28, textAlign: 'center', border: result.prediction === 'Cancer' ? '1px solid rgba(255,71,87,0.2)' : '1px solid rgba(0,230,118,0.2)' }}>
                <div className="card-label" style={{ marginBottom: 8 }}>Diagnosis Result</div>
                <div className="diagnosis-number" style={{ color: result.prediction === 'Cancer' ? 'var(--danger)' : 'var(--success)' }}>
                  {result.prediction}
                </div>
                <div style={{ marginTop: 12 }}>
                  <span className={`result-badge ${badgeClass(result.risk_label)}`}>{result.risk_label}</span>
                </div>
              </div>

              <div style={{ marginBottom: 24 }}>
                <div className="card-label" style={{ marginBottom: 18 }}>Confidence Score</div>
                {[
                  { label: 'Cancer', pct: result.probability_cancer, color: 'var(--danger)' },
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
              </div>

              <div className="divider" />

              {result.segmentation_mask && (
                <div style={{ marginBottom: 20 }}>
                  <div className="card-label" style={{ marginBottom: 12 }}>Tumor Segmentation Overlay</div>
                  <img src={`data:image/png;base64,${result.segmentation_mask}`} alt="segmentation" className="img-preview" />
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 8 }}>
                {[
                  { label: 'Processing Device', value: result.device_used },
                  { label: 'Model',              value: 'ViT-B/16 + UNet' },
                ].map(m => (
                  <div key={m.label} style={{ background: 'var(--navy3)', borderRadius: 8, padding: '12px 16px' }}>
                    <div style={{ fontSize: 10, color: 'var(--muted)', letterSpacing: 2, textTransform: 'uppercase', fontWeight: 700, marginBottom: 4 }}>{m.label}</div>
                    <div style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: 15, fontWeight: 700, color: 'var(--cyan)' }}>{m.value}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="card" style={{ minHeight: 520, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, border: '1px dashed var(--border2)', background: 'var(--navy2)' }}>
              <div style={{ width: 80, height: 80, borderRadius: '50%', border: '2px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, color: 'var(--border)' }}>◉</div>
              <div>
                <div style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: 28, letterSpacing: 2, color: 'var(--muted)', textAlign: 'center', marginBottom: 8 }}>Awaiting Scan</div>
                <div style={{ fontSize: 14, color: 'var(--muted)', textAlign: 'center', maxWidth: 260, lineHeight: 1.7 }}>
                  Upload a CT scan image and click Run Analysis to see the diagnostic report here
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div style={{ marginTop: 28, padding: '16px 24px', background: 'var(--warn-bg)', border: '1px solid rgba(255,183,0,0.25)', borderRadius: 'var(--radius-sm)', fontSize: 13, color: 'var(--warn)', fontFamily: 'Rajdhani, sans-serif', fontWeight: 600, letterSpacing: 0.5, lineHeight: 1.7 }}>
        ⚠ MEDICAL DISCLAIMER: This AI system is designed for research and educational use only. It is not a certified medical device and must not replace professional clinical judgment. Always consult a qualified radiologist or oncologist for medical diagnosis and treatment.
      </div>
    </div>
  )
}