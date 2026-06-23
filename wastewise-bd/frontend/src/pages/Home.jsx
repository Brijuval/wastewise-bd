import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Scan, BookOpen, MapPin, Upload, AlertTriangle, CheckCircle2, ArrowRight } from 'lucide-react'
import { getHealth } from '../api'

const STAT_CARDS = [
  { label: 'C&D Waste Generated in Bengaluru', value: '~4,000', unit: 'tonnes/day', color: 'var(--accent)' },
  { label: 'Illegal Dumping Sites Identified', value: '150+', unit: 'locations', color: 'var(--red)' },
  { label: 'CPCB C&D Rules Active Since', value: '2016', unit: 'nationwide', color: 'var(--yellow)' },
  { label: 'Waste Recyclable (Category A+B)', value: '~60%', unit: 'potential', color: 'var(--green)' },
]

const FEATURES = [
  { to: '/classify', icon: Scan,     title: 'Classify Waste',  desc: 'Describe your C&D material — get CPCB category, disposal method, and compliance guidance instantly.' },
  { to: '/query',   icon: BookOpen,  title: 'Policy Query',    desc: 'Ask questions directly against BBMP/CPCB policy documents via RAG.' },
  { to: '/sites',   icon: MapPin,    title: 'Disposal Sites',  desc: 'Find BBMP-authorized C&D waste processing facilities near your site.' },
  { to: '/upload',  icon: Upload,    title: 'Upload Documents', desc: 'Ingest policy PDFs to activate the RAG pipeline with real document grounding.' },
]

export default function Home() {
  const [health, setHealth] = useState(null)

  useEffect(() => {
    getHealth().then(setHealth).catch(() => {})
  }, [])

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 48 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <span style={{
            fontSize: '0.7rem', fontFamily: 'var(--font-mono)', fontWeight: 700,
            color: 'var(--accent)', letterSpacing: '0.1em', textTransform: 'uppercase'
          }}></span>
          {health && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto' }}>
              <span className="pulse-dot" />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                API live · {health.index?.document_count || 0} doc{health.index?.document_count !== 1 ? 's' : ''} indexed
              </span>
            </span>
          )}
        </div>

        <h1 style={{ marginBottom: 16 }}>
          C&D Waste Compliance<br />
          <span className="accent">for Bengaluru.</span>
        </h1>

        <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', maxWidth: 560, lineHeight: 1.7 }}>
          Bengaluru generates ~4,000 tonnes of construction debris daily. Most is dumped illegally
          because compliance information is fragmented. WasteWise BD changes that.
        </p>
      </div>

      {/* Warning banner if no docs indexed */}
      {health && health.index?.document_count === 0 && (
        <div style={{
          display: 'flex', alignItems: 'flex-start', gap: 12,
          background: 'rgba(245,200,66,0.08)', border: '1px solid rgba(245,200,66,0.25)',
          borderRadius: 'var(--radius-lg)', padding: '16px 20px', marginBottom: 40
        }}>
          <AlertTriangle size={18} color="var(--yellow)" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <div style={{ fontWeight: 600, color: 'var(--yellow)', marginBottom: 4 }}>RAG index is empty</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Upload BBMP/CPCB policy PDFs to activate document-grounded answers.
              The classifier works independently. <Link to="/upload" style={{ color: 'var(--accent)' }}>Upload documents →</Link>
            </div>
          </div>
        </div>
      )}

      {health && health.index?.document_count > 0 && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          background: 'rgba(61,220,132,0.08)', border: '1px solid rgba(61,220,132,0.2)',
          borderRadius: 'var(--radius-lg)', padding: '12px 20px', marginBottom: 40
        }}>
          <CheckCircle2 size={18} color="var(--green)" />
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            RAG active — {health.index.documents?.join(', ')}
          </span>
        </div>
      )}

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 48 }}>
        {STAT_CARDS.map(({ label, value, unit, color }) => (
          <div key={label} className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 700, color, fontFamily: 'var(--font-mono)' }}>{value}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '4px 0 2px' }}>{unit}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-dim)' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Feature cards */}
      <h2 style={{ marginBottom: 24 }}>Tools</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
        {FEATURES.map(({ to, icon: Icon, title, desc }) => (
          <Link key={to} to={to} style={{ textDecoration: 'none' }}>
            <div className="card" style={{
              cursor: 'pointer', transition: 'border-color 0.2s, transform 0.2s', height: '100%',
              display: 'flex', flexDirection: 'column'
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)' }}>
              <div style={{
                width: 40, height: 40, borderRadius: 8,
                background: 'var(--accent-glow)', border: '1px solid rgba(232,106,46,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16
              }}>
                <Icon size={20} color="var(--accent)" />
              </div>
              <div style={{ fontWeight: 600, marginBottom: 8 }}>{title}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.6, flex: 1 }}>{desc}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 16, color: 'var(--accent)', fontSize: '0.85rem', fontWeight: 600 }}>
                Open <ArrowRight size={14} />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Responsible AI note */}
      <div className="card" style={{ marginTop: 48, borderColor: 'rgba(232,106,46,0.2)' }}>
        <div style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--accent)', letterSpacing: '0.1em', marginBottom: 12 }}>RESPONSIBLE AI</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px,1fr))', gap: 16 }}>
          {[
            ['Transparency', 'Every answer cites its source — RAG chunk or LLM with disclaimer'],
            ['Fairness', 'No demographic assumptions. Policy is applied uniformly.'],
            ['Privacy', 'No user data stored. Documents stay on your server.'],
            ['Accuracy', 'Low-confidence answers flagged. Upload real docs for best results.'],
          ].map(([title, desc]) => (
            <div key={title}>
              <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: 4 }}>{title}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
