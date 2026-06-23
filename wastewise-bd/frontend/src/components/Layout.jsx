import React, { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { HardHat, Scan, BookOpen, MapPin, Upload, Menu, X } from 'lucide-react'

const NAV = [
  { to: '/',        label: 'Overview',       icon: HardHat  },
  { to: '/classify', label: 'Classify Waste', icon: Scan     },
  { to: '/query',   label: 'Policy Query',   icon: BookOpen },
  { to: '/sites',   label: 'Disposal Sites', icon: MapPin   },
  { to: '/upload',  label: 'Upload Docs',    icon: Upload   },
]

export default function Layout({ children }) {
  const [open, setOpen] = useState(false)

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
  width: 240, flexShrink: 0,
  background: 'var(--surface)',
  borderRight: '1px solid var(--border)',
  display: 'flex', flexDirection: 'column',
  position: 'fixed', top: 0, left: 0,
  height: '100vh', zIndex: 100,
}} className="sidebar">
        {/* Logo */}
        <div style={{ padding: '28px 24px 20px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 8,
              background: 'var(--accent)', display: 'flex',
              alignItems: 'center', justifyContent: 'center'
            }}>
              <HardHat size={20} color="#fff" />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1rem', letterSpacing: '-0.01em' }}>WasteWise BD</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>Bengaluru C&D Compliance</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '16px 12px' }}>
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 12px', borderRadius: 8, marginBottom: 4,
                textDecoration: 'none', fontWeight: 500, fontSize: '0.9rem',
                transition: 'all 0.15s',
                background: isActive ? 'var(--accent-glow)' : 'transparent',
                color: isActive ? 'var(--accent)' : 'var(--text-muted)',
                border: `1px solid ${isActive ? 'rgba(232,106,46,0.3)' : 'transparent'}`,
              })}>
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* SDG badge */}
        <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)' }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)', marginBottom: 6 }}>SDG ALIGNMENT</div>
          <div style={{ display: 'flex', gap: 6 }}>
            {['SDG 11', 'SDG 12'].map(s => (
              <span key={s} style={{
                fontSize: '0.65rem', padding: '2px 8px', borderRadius: 4,
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                color: 'var(--accent)', fontFamily: 'var(--font-mono)', fontWeight: 700
              }}>{s}</span>
            ))}
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {open && (
        <div onClick={() => setOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 99 }} />
      )}

      {/* Mobile header */}
      <div style={{
        display: 'none', position: 'fixed', top: 0, left: 0, right: 0,
        height: 56, background: 'var(--surface)', borderBottom: '1px solid var(--border)',
        alignItems: 'center', padding: '0 16px', zIndex: 98, gap: 12
      }} className="mobile-header">
        <button onClick={() => setOpen(!open)}
          style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        <span style={{ fontWeight: 700 }}>WasteWise BD</span>
      </div>

      {/* Main content */}
      <main style={{
        flex: 1, marginLeft: 240,
        padding: '40px 48px',
        maxWidth: 1100, minHeight: '100vh'
      }} className="main-content">
        {children}
      </main>

      <style>{`
        @media (max-width: 768px) {
          .sidebar { left: ${open ? '0' : '-240px'} !important; }
          .mobile-header { display: flex !important; }
          .main-content { margin-left: 0 !important; padding: 80px 20px 40px !important; }
        }
      `}</style>
    </div>
  )
}
