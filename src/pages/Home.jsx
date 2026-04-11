import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getModelInfo, getDataStats, healthCheck } from '../services/api'

export default function Home() {
  const [stats,  setStats]  = useState({ cancer: 0, normal: 0 })
  const [models, setModels] = useState({ vit: false })
  const [apiOk,  setApiOk]  = useState(null)

  useEffect(() => {
    healthCheck().then(() => setApiOk(true)).catch(() => setApiOk(false))
    getDataStats().then(r => setStats({ cancer: r.data.cancer_images, normal: r.data.normal_images })).catch(() => {})
    getModelInfo().then(r => setModels({ vit: r.data.vit_model_ready })).catch(() => {})
  }, [])

  const statCards = [
    { icon: '🔬', label: 'Cancer Samples',  value: stats.cancer.toLocaleString(), sub: 'Training images',      color: 'var(--danger)'  },
    { icon: '✅', label: 'Normal Samples',   value: stats.normal.toLocaleString(), sub: 'Training images',      color: 'var(--success)' },
    { icon: '🧠', label: 'AI Model',         value: models.vit ? 'READY' : 'PENDING', sub: 'Vision Transformer ViT', color: models.vit ? 'var(--success)' : 'var(--warn)' },
    { icon: '⚡', label: 'API Status',       value: apiOk === null ? '...' : apiOk ? 'ONLINE' : 'OFFLINE', sub: 'Flask backend', color: apiOk ? 'var(--success)' : 'var(--danger)' },
  ]

  return (
    <div>
      <div className="page-header fade-up">
        <div className="page-eyebrow">Medical AI Platform — v1.0</div>
        <h1 className="page-title">Lung Cancer<br />Detection</h1>
        <p className="page-sub">
          Advanced AI-powered analysis of lung CT scan histopathological images using Vision Transformer technology. Upload a scan and receive instant diagnostic insights with confidence scoring.
        </p>
      </div>

      <div className="stat-grid">
        {statCards.map((c, i) => (
          <div className={`stat-card fade-up-${i + 1}`} key={c.label}>
            <span className="stat-card-icon">{c.icon}</span>
            <div className="stat-card-label">{c.label}</div>
            <div className="stat-card-value" style={{ color: c.color }}>{c.value}</div>
            <div className="stat-card-sub">{c.sub}</div>
          </div>
        ))}
      </div>

      <div className="card fade-up" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 }}>
          <div>
            <div className="card-label">Clinical Workflow</div>
            <h2 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: 36, letterSpacing: 2, color: 'var(--text)' }}>
              How It Works
            </h2>
          </div>
          <Link to="/predict" className="btn btn-primary">Start Analysis →</Link>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
          {[
            { n: '01', title: 'Upload CT Scan',  desc: 'Upload your lung CT scan histopathological image in JPG or PNG format via drag & drop.' },
            { n: '02', title: 'AI Processing',   desc: 'Vision Transformer model analyzes pixel patterns, tissue structure, and cellular characteristics.' },
            { n: '03', title: 'Instant Results', desc: 'Receive classification result, confidence score percentage, and tumor segmentation overlay.' },
          ].map(s => (
            <div className="step-card" key={s.n}>
              <div className="step-number">{s.n}</div>
              <div className="step-title">{s.title}</div>
              <div className="step-desc">{s.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        {[
          {
            label: 'Classification Model', title: 'Vision Transformer',
            desc: 'ViT-Base Patch16-224 pretrained model fine-tuned on lung histopathological images. Classifies scans as Cancer or Normal.',
            meta: [{ l: 'Architecture', v: 'ViT-B/16' }, { l: 'Input Size', v: '224×224' }, { l: 'Classes', v: '2' }],
          },
          {
            label: 'Segmentation Model', title: 'U-Net CNN',
            desc: 'Encoder-decoder convolutional network that segments and localizes tumor regions within the CT scan with pixel-level precision.',
            meta: [{ l: 'Architecture', v: 'U-Net' }, { l: 'Input Size', v: '256×256' }, { l: 'Output', v: 'Mask' }],
          },
        ].map(m => (
          <div className="card fade-up" key={m.title}>
            <div className="card-label">{m.label}</div>
            <h3 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: 28, letterSpacing: 2, color: 'var(--cyan)', marginBottom: 12 }}>
              {m.title}
            </h3>
            <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.8, marginBottom: 16 }}>{m.desc}</p>
            <div className="divider" />
            <div style={{ display: 'flex', gap: 24 }}>
              {m.meta.map(x => (
                <div key={x.l}>
                  <div style={{ fontSize: 10, color: 'var(--muted)', letterSpacing: 2, textTransform: 'uppercase', fontWeight: 700, marginBottom: 4 }}>{x.l}</div>
                  <div style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: 22, letterSpacing: 1, color: 'var(--cyan)' }}>{x.v}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="fade-up" style={{
        background: 'linear-gradient(135deg, var(--navy3), var(--navy4))',
        border: '1px solid var(--cyan)',
        borderRadius: 'var(--radius)',
        padding: '36px 40px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        boxShadow: '0 0 40px rgba(0,212,255,0.08)',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', right: -40, top: -40, width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,212,255,0.08), transparent 70%)' }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: 12, fontWeight: 700, letterSpacing: 4, textTransform: 'uppercase', color: 'var(--cyan)', marginBottom: 10 }}>
            Ready to begin analysis
          </div>
          <div style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: 40, letterSpacing: 3, color: 'var(--text)', marginBottom: 8 }}>
            Analyze a CT Scan Now
          </div>
          <div style={{ fontSize: 15, color: 'var(--text2)' }}>Upload a histopathological image and get results in seconds</div>
        </div>
        <Link to="/predict" className="btn btn-primary" style={{ position: 'relative', zIndex: 1, fontSize: 18, padding: '16px 36px' }}>
          Upload Scan →
        </Link>
      </div>

      <p style={{ marginTop: 20, fontSize: 12, color: 'var(--muted)', textAlign: 'center', lineHeight: 1.8, letterSpacing: 0.3 }}>
        ⚠️ FOR RESEARCH & EDUCATIONAL PURPOSES ONLY — NOT A CERTIFIED MEDICAL DEVICE<br />
        Always consult a qualified radiologist or oncologist for clinical diagnosis and treatment decisions.
      </p>
    </div>
  )
}