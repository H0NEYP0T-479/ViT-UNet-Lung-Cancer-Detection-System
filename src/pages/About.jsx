export default function About() {
  const stack = [
    { tag: 'Classification', name: 'ViT (Vision Transformer)', desc: 'vit_base_patch16_224 from timm — classifies scans as Cancer or Normal' },
    { tag: 'Segmentation',   name: 'U-Net',                    desc: 'Custom encoder-decoder CNN — localizes tumor regions in the scan' },
    { tag: 'Backend',        name: 'Flask + CORS',              desc: 'Python REST API with background training thread and live status' },
    { tag: 'Frontend',       name: 'React + Vite',              desc: 'Fast SPA with drag-and-drop upload and live training log' },
    { tag: 'ML Framework',   name: 'PyTorch',                   desc: 'Auto-detects CUDA GPU — falls back to CPU automatically' },
  ]
  return (
    <div className="fade-up">
      <div className="page-header">
        <h1 className="page-title">About</h1>
        <p className="page-sub">Architecture and technology stack</p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {stack.map(s => (
          <div className="card" key={s.name} style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
            <span style={{ background: 'rgba(110,231,247,0.1)', color: 'var(--accent)', padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap', marginTop: 2 }}>{s.tag}</span>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 4 }}>{s.name}</div>
              <div style={{ color: 'var(--muted)', fontSize: 13 }}>{s.desc}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-label" style={{ marginBottom: 8 }}>Disclaimer</div>
        <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.7 }}>
          Research and educational use only. Not validated for clinical diagnosis. Always consult a qualified radiologist.
        </p>
      </div>
    </div>
  )
}