import React, { useState } from 'react'
import { Scan, ChevronRight, RotateCcw } from 'lucide-react'
import { classifyWaste } from '../api'

const EXAMPLES = [
  'Broken concrete slabs and RCC debris from demolition site, approximately 10 tonnes',
  'Old window frames and door panels, mostly wooden with some glass',
  'Mixed rubble with tiles, ceramics, and plaster from bathroom renovation',
  'Asbestos roof sheets from an old warehouse, quantity unknown',
  'Steel rebar, iron pipes, copper wiring from building teardown',
]

const CATEGORY_META = {
  'Category A': { cls: 'tag-a', label: 'Reusable',   desc: 'Can be directly reused on-site or resold' },
  'Category B': { cls: 'tag-b', label: 'Recyclable', desc: 'Process through authorized recycler' },
  'Category C': { cls: 'tag-c', label: 'Inert Waste', desc: 'Authorized landfill or inert processing' },
  'Category D': { cls: 'tag-d', label: 'Hazardous',  desc: 'Requires special handling — notify BBMP' },
}

const REUSE_COLOR = { High: 'var(--green)', Medium: 'var(--yellow)', Low: 'var(--red)' }

export default function Classifier() {
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const handleClassify = async () => {
    if (!description.trim()) return
    setLoading(true)
    setResult(null)
    setError(null)
    try {
      const data = await classifyWaste(description)
      setResult(data.data)
    } catch (e) {
      setError(e.response?.data?.detail || 'Classification failed. Check if the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  const reset = () => { setDescription(''); setResult(null); setError(null) }

  const catMeta = result ? (CATEGORY_META[result.category] || {}) : {}

  return (
    <div style={{ maxWidth: 700 }}>
      {/* Header */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 8, background: 'var(--accent-glow)',
            border: '1px solid rgba(232,106,46,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Scan size={18} color="var(--accent)" />
          </div>
          <h2>Classify Waste</h2>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          Describe your C&D waste material. The AI will classify it per CPCB rules and tell you exactly what to do with it.
        </p>
      </div>

      {/* Input */}
      <div className="card" style={{ marginBottom: 24 }}>
        <label style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', letterSpacing: '0.06em', textTransform: 'uppercase', display: 'block', marginBottom: 10 }}>
          Waste Description
        </label>
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="e.g. Broken concrete blocks and bricks from a 3-floor residential demolition, approximately 15 tonnes..."
          rows={4}
          style={{ marginBottom: 16 }}
        />

        {/* Example chips */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: 8 }}>Try an example:</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {EXAMPLES.map(ex => (
              <button key={ex} onClick={() => setDescription(ex)}
                style={{
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: 100, padding: '4px 12px', fontSize: '0.75rem',
                  color: 'var(--text-muted)', cursor: 'pointer', transition: 'all 0.15s',
                  fontFamily: 'var(--font-sans)',
                }}
                onMouseEnter={e => { e.target.style.borderColor = 'var(--accent)'; e.target.style.color = 'var(--accent)' }}
                onMouseLeave={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.color = 'var(--text-muted)' }}>
                {ex.slice(0, 45)}…
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-primary" onClick={handleClassify} disabled={loading || !description.trim()}>
            {loading ? <span className="spinner" /> : <Scan size={16} />}
            {loading ? 'Classifying…' : 'Classify Waste'}
          </button>
          {(result || description) && (
            <button className="btn btn-ghost" onClick={reset}>
              <RotateCcw size={15} /> Reset
            </button>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div style={{
          background: 'rgba(232,69,69,0.1)', border: '1px solid rgba(232,69,69,0.3)',
          borderRadius: 'var(--radius)', padding: '14px 18px', color: 'var(--red)', fontSize: '0.9rem', marginBottom: 24
        }}>{error}</div>
      )}

      {/* Result */}
      {result && (
        <div className="card" style={{ borderColor: 'rgba(232,106,46,0.3)' }}>
          {/* Category header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
            <span className={`tag ${catMeta.cls}`}>{result.category}</span>
            <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>{catMeta.label}</span>
            <span style={{
              marginLeft: 'auto', fontSize: '0.72rem', fontFamily: 'var(--font-mono)',
              color: result.confidence === 'High' ? 'var(--green)' : result.confidence === 'Medium' ? 'var(--yellow)' : 'var(--red)'
            }}>
              {result.confidence} confidence
            </span>
          </div>

          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: 24 }}>{catMeta.desc}</p>

          {/* Grid of details */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
            <Field label="Material Type" value={result.material_type} />
            <Field label="Reuse Potential"
              value={<span style={{ color: REUSE_COLOR[result.reuse_potential], fontWeight: 600 }}>{result.reuse_potential}</span>} />
            <Field label="Nearest Facility" value={result.nearest_facility_hint} />
            <Field label="Compliance Form" value={result.compliance_form || '—'} />
          </div>

          {/* Disposal method */}
          <div style={{ background: 'var(--surface-2)', borderRadius: 'var(--radius)', padding: '14px 18px', marginBottom: 16 }}>
            <div style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--text-dim)', marginBottom: 6, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Disposal Method</div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <ChevronRight size={16} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
              {result.disposal_method}
            </div>
          </div>

          {/* SDG impact */}
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', padding: '10px 14px', background: 'var(--accent-glow)', borderRadius: 'var(--radius)', border: '1px solid rgba(232,106,46,0.2)' }}>
            <span style={{ color: 'var(--accent)', fontWeight: 600 }}>SDG Impact: </span>
            {result.sdg_impact}
          </div>
        </div>
      )}
    </div>
  )
}

function Field({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{value}</div>
    </div>
  )
}
