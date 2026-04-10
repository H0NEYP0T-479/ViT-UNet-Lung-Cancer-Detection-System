import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getModelInfo, getDataStats, healthCheck } from '../services/api'

export default function Home() {
  const [stats,  setStats]  = useState({ cancer: 0, normal: 0 })
  const [models, setModels] = useState({ vit: false, unet: false })
  const [apiOk,  setApiOk]  = useState(null)

  useEffect(() => {
    healthCheck().then(() => setApiOk(true)).catch(() => setApiOk(false))
    getDataStats().then(r => setStats({ cancer: r.data.cancer_images, normal: r.data.normal_images })).catch(() => {})
    getModelInfo().then(r => setModels({ vit: r.data.vit_model_ready, unet: r.data.unet_model_ready })).catch(() => {})
  }, [])

  const cards = [
    { label: 'Cancer Images', value: stats.cancer,                  color: 'var(--danger)'  },
    { label: 'Normal Images', value: stats.normal,                  color: 'var(--success)' },
    { label: 'ViT Model',     value: models.vit  ? 'Ready' : '—',  color: models.vit  ? 'var(--success)' : 'var(--warn)' },
    { label: 'UNet Model',    value: models.unet ? 'Ready' : '—',  color: models.unet ? 'var(--success)' : 'var(--warn)' },
  ]

  return (
    <div className="fade-up">
      <div className="page-header">
        <h1 className="page-title">Lung Cancer<br />Detection System</h1>
        <p className="page-sub">
          API: {apiOk === null ? '...' : apiOk
            ? <span style={{ color: 'var(--success)' }}>● Connected</span>
            : <span style={{ color: 'var(--danger)'  }}>● Offline — run python app.py</span>}
        </p>
      </div>

      <div className="stat-grid">
        {cards.map(c => (
          <div className="card" key={c.label}>
            <div className="card-label">{c.label}</div>
            <div className="card-value" style={{ color: c.color, fontSize: 22 }}>{c.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 12 }}>Quick Start</h3>
          <ol style={{ color: 'var(--muted)', fontSize: 13, lineHeight: 2.2, paddingLeft: 18 }}>
            <li>Add CT images to <code style={{ color: 'var(--accent)' }}>data/raw/cancer</code> & <code style={{ color: 'var(--accent)' }}>data/raw/normal</code></li>
            <li>Go to <strong>Train</strong> → start training</li>
            <li>Go to <strong>Predict</strong> → upload a scan</li>
          </ol>
          <div style={{ marginTop: 20, display: 'flex', gap: 10 }}>
            <Link to="/train"   className="btn btn-primary">Start Training</Link>
            <Link to="/predict" className="btn btn-ghost">Run Prediction</Link>
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 12 }}>Architecture</h3>
          {[
            ['ViT',  'Vision Transformer', 'Classification — Cancer vs Normal'],
            ['UNet', 'U-Net CNN',          'Segmentation — tumor localization'],
          ].map(([tag, name, role]) => (
            <div key={tag} style={{ display: 'flex', gap: 12, marginBottom: 14 }}>
              <span style={{ background: 'rgba(110,231,247,0.1)', color: 'var(--accent)', padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap', marginTop: 2 }}>{tag}</span>
              <div style={{ fontSize: 13 }}>
                <div style={{ fontWeight: 600 }}>{name}</div>
                <div style={{ color: 'var(--muted)' }}>{role}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}