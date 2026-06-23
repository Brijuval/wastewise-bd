import React, { useEffect, useState } from 'react'
import { MapPin, Phone, Package } from 'lucide-react'
import { getDisposalSites } from '../api'

const CATEGORY_COLOR = {
  'Category A': 'var(--green)',
  'Category B': 'var(--accent)',
  'Category C': 'var(--yellow)',
  'Category D': 'var(--red)',
}

export default function DisposalSites() {
  const [sites, setSites] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    getDisposalSites()
      .then(d => setSites(d.sites))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const categories = ['All', 'Category A', 'Category B', 'Category C', 'Category D']
  const filtered = filter === 'All' ? sites : sites.filter(s => s.accepts.includes(filter))

  return (
    <div style={{ maxWidth: 800 }}>
      <div style={{ marginBottom: 36 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 8, background: 'var(--accent-glow)',
            border: '1px solid rgba(232,106,46,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <MapPin size={18} color="var(--accent)" />
          </div>
          <h2>Disposal Sites</h2>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          BBMP-authorized C&D waste processing facilities in Bengaluru.
          Filter by waste category to find the right site.
        </p>
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 28 }}>
        {categories.map(cat => (
          <button key={cat} onClick={() => setFilter(cat)}
            style={{
              padding: '6px 16px', borderRadius: 100, fontSize: '0.8rem', fontWeight: 600,
              fontFamily: 'var(--font-sans)', cursor: 'pointer', transition: 'all 0.15s',
              border: filter === cat ? '1px solid var(--accent)' : '1px solid var(--border)',
              background: filter === cat ? 'var(--accent-glow)' : 'transparent',
              color: filter === cat ? 'var(--accent)' : 'var(--text-muted)',
            }}>
            {cat}
          </button>
        ))}
      </div>

      {loading && <div style={{ display: 'flex', gap: 10, alignItems: 'center', color: 'var(--text-muted)' }}><span className="spinner" /> Loading sites…</div>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {filtered.map((site, i) => (
          <div key={i} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 4 }}>{site.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  <MapPin size={13} />
                  {site.address} · <span style={{ color: 'var(--accent)' }}>{site.zone}</span>
                </div>
              </div>
              <a
                href={`https://maps.google.com/?q=${site.lat},${site.lng}`}
                target="_blank" rel="noopener noreferrer"
                className="btn btn-ghost"
                style={{ fontSize: '0.8rem', padding: '6px 14px', textDecoration: 'none' }}>
                Open Maps
              </a>
            </div>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Package size={13} color="var(--text-dim)" />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Accepts:</span>
              </div>
              {site.accepts.map(cat => (
                <span key={cat} style={{
                  fontSize: '0.72rem', fontFamily: 'var(--font-mono)', fontWeight: 700,
                  color: CATEGORY_COLOR[cat], padding: '2px 8px', borderRadius: 4,
                  background: `${CATEGORY_COLOR[cat]}18`, border: `1px solid ${CATEGORY_COLOR[cat]}40`
                }}>{cat}</span>
              ))}
            </div>

            <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: '0.82rem' }}>
              <Phone size={12} />
              {site.contact}
            </div>
          </div>
        ))}
      </div>

      {!loading && filtered.length === 0 && (
        <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', padding: '24px 0' }}>
          No sites found for {filter}. Check back as BBMP expands the network.
        </div>
      )}

      <div style={{
        marginTop: 32, padding: '14px 18px', background: 'rgba(245,200,66,0.08)',
        border: '1px solid rgba(245,200,66,0.2)', borderRadius: 'var(--radius)', fontSize: '0.83rem', color: 'var(--text-muted)'
      }}>
        ⚠️ Site data is based on publicly available BBMP records. Always call ahead to confirm operating hours and current capacity before transporting waste.
      </div>
    </div>
  )
}
