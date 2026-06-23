import React, { useState, useRef } from 'react'
import { Upload, FileText, CheckCircle2, XCircle, Info } from 'lucide-react'
import { uploadDocument } from '../api'

const RECOMMENDED_DOCS = [
  { name: 'CPCB C&D Waste Management Rules 2016', url: 'https://cpcb.nic.in', hint: 'Search: "Construction and Demolition Waste Management Rules 2016"' },
  { name: 'BBMP Solid Waste Management Bylaws', url: 'https://bbmp.gov.in', hint: 'Search: BBMP SWM bylaws or contact BBMP SWM department' },
  { name: 'MoEF&CC C&D Waste Guidelines', url: 'https://moef.gov.in', hint: 'Ministry of Environment, Forest & Climate Change circular' },
]

export default function UploadDocs() {
  const [uploading, setUploading] = useState(false)
  const [uploads, setUploads] = useState([])
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef()

  const handleFile = async (file) => {
    if (!file || !file.name.endsWith('.pdf')) {
      setUploads(prev => [...prev, { name: file?.name || 'Unknown', status: 'error', msg: 'Only PDF files accepted' }])
      return
    }
    setUploading(true)
    try {
      const data = await uploadDocument(file)
      setUploads(prev => [...prev, {
        name: file.name, status: 'success',
        msg: `Ingested — ${data.index_stats?.chunk_count || '?'} chunks indexed`
      }])
    } catch (e) {
      setUploads(prev => [...prev, {
        name: file.name, status: 'error',
        msg: e.response?.data?.detail || 'Upload failed'
      }])
    } finally {
      setUploading(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault(); setDragOver(false)
    Array.from(e.dataTransfer.files).forEach(handleFile)
  }

  const handleInput = (e) => Array.from(e.target.files).forEach(handleFile)

  return (
    <div style={{ maxWidth: 700 }}>
      <div style={{ marginBottom: 36 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 8, background: 'var(--accent-glow)',
            border: '1px solid rgba(232,106,46,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Upload size={18} color="var(--accent)" />
          </div>
          <h2>Upload Policy Documents</h2>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Upload BBMP/CPCB PDFs to activate the RAG pipeline. Without real documents,
          the Policy Query tool uses general LLM knowledge with a disclaimer.
        </p>
      </div>

      {/* Drop zone */}
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        style={{
          border: `2px dashed ${dragOver ? 'var(--accent)' : 'var(--border)'}`,
          borderRadius: 'var(--radius-lg)', padding: '48px 24px', textAlign: 'center',
          cursor: 'pointer', transition: 'all 0.2s', marginBottom: 28,
          background: dragOver ? 'var(--accent-glow)' : 'var(--surface)',
        }}>
        <input ref={inputRef} type="file" accept=".pdf" multiple onChange={handleInput} style={{ display: 'none' }} />
        {uploading ? (
          <>
            <span className="spinner" style={{ width: 28, height: 28, margin: '0 auto 16px' }} />
            <div style={{ color: 'var(--text-muted)' }}>Processing document…</div>
          </>
        ) : (
          <>
            <Upload size={32} color="var(--accent)" style={{ margin: '0 auto 16px' }} />
            <div style={{ fontWeight: 600, marginBottom: 8 }}>Drop PDF files here</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>or click to browse · PDF only</div>
          </>
        )}
      </div>

      {/* Upload log */}
      {uploads.length > 0 && (
        <div style={{ marginBottom: 36 }}>
          <div style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--text-dim)', marginBottom: 10, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Upload Log</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {uploads.map((u, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'flex-start', gap: 10,
                background: 'var(--surface)', border: `1px solid ${u.status === 'success' ? 'rgba(61,220,132,0.25)' : 'rgba(232,69,69,0.25)'}`,
                borderRadius: 'var(--radius)', padding: '10px 14px'
              }}>
                {u.status === 'success'
                  ? <CheckCircle2 size={16} color="var(--green)" style={{ flexShrink: 0, marginTop: 1 }} />
                  : <XCircle size={16} color="var(--red)" style={{ flexShrink: 0, marginTop: 1 }} />
                }
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 2 }}>{u.name}</div>
                  <div style={{ fontSize: '0.78rem', color: u.status === 'success' ? 'var(--green)' : 'var(--red)' }}>{u.msg}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommended documents */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <Info size={16} color="var(--accent)" />
          <div style={{ fontWeight: 600 }}>Recommended Documents</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {RECOMMENDED_DOCS.map((doc, i) => (
            <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <FileText size={15} color="var(--text-dim)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontSize: '0.88rem', fontWeight: 500, marginBottom: 3 }}>{doc.name}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{doc.hint}</div>
                <a href={doc.url} target="_blank" rel="noopener noreferrer"
                  style={{ fontSize: '0.75rem', color: 'var(--accent)', textDecoration: 'none' }}>
                  {doc.url} ↗
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
