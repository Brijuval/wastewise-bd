import React, { useState, useRef, useEffect } from 'react'
import { BookOpen, Send, FileText, AlertCircle } from 'lucide-react'
import { queryPolicy } from '../api'

const SAMPLE_QUESTIONS = [
  'What are the responsibilities of a waste generator under CPCB C&D rules?',
  'What is the penalty for illegal dumping of construction waste in Bengaluru?',
  'Who is authorized to collect C&D waste in BBMP jurisdiction?',
  'What documents must a contractor maintain for C&D waste disposal?',
  'What are the specifications for C&D waste storage areas at a site?',
]

export default function PolicyQuery() {
  const [question, setQuestion] = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState([])
  const bottomRef = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const handleQuery = async () => {
    if (!question.trim() || loading) return
    const q = question.trim()
    setQuestion('')
    setMessages(prev => [...prev, { role: 'user', text: q }])
    setLoading(true)

    try {
      const data = await queryPolicy(q)
      setMessages(prev => [...prev, {
        role: 'assistant',
        text: data.answer,
        sources: data.sources || [],
        mode: data.mode
      }])
    } catch (e) {
      setMessages(prev => [...prev, {
        role: 'error',
        text: 'Query failed. Make sure the backend is running.'
      }])
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleQuery() }
  }

  return (
    <div style={{ maxWidth: 760, display: 'flex', flexDirection: 'column', height: 'calc(100vh - 80px)' }}>
      {/* Header */}
      <div style={{ marginBottom: 24, flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 8, background: 'var(--accent-glow)',
            border: '1px solid rgba(232,106,46,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <BookOpen size={18} color="var(--accent)" />
          </div>
          <h2>Policy Query</h2>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Ask questions about BBMP/CPCB C&D waste regulations. Upload policy PDFs for document-grounded answers.
        </p>
      </div>

      {/* Chat messages */}
      <div style={{
        flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16,
        padding: '4px 0', marginBottom: 16
      }}>
        {messages.length === 0 && (
          <div>
            <div style={{ color: 'var(--text-dim)', fontSize: '0.85rem', marginBottom: 14 }}>Sample questions:</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {SAMPLE_QUESTIONS.map(q => (
                <button key={q} onClick={() => setQuestion(q)}
                  style={{
                    background: 'var(--surface)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', padding: '10px 14px', textAlign: 'left',
                    color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.85rem',
                    fontFamily: 'var(--font-sans)', transition: 'all 0.15s'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)' }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-muted)' }}>
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
            <div style={{
              maxWidth: '85%', padding: '12px 16px', borderRadius: 'var(--radius-lg)',
              fontSize: '0.9rem', lineHeight: 1.7,
              background: msg.role === 'user' ? 'var(--accent)' :
                          msg.role === 'error' ? 'rgba(232,69,69,0.1)' : 'var(--surface)',
              color: msg.role === 'user' ? '#fff' :
                     msg.role === 'error' ? 'var(--red)' : 'var(--text-primary)',
              border: msg.role === 'user' ? 'none' :
                      msg.role === 'error' ? '1px solid rgba(232,69,69,0.3)' : '1px solid var(--border)',
            }}>
              {msg.text}
            </div>

            {/* Sources */}
            {msg.sources && msg.sources.length > 0 && (
              <div style={{ marginTop: 8, maxWidth: '85%' }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)', marginBottom: 6 }}>SOURCES</div>
                {msg.sources.map((s, j) => (
                  <div key={j} style={{
                    background: 'var(--surface-2)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', padding: '8px 12px', marginBottom: 6,
                    display: 'flex', gap: 10, alignItems: 'flex-start'
                  }}>
                    <FileText size={14} color="var(--accent)" style={{ flexShrink: 0, marginTop: 1 }} />
                    <div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--accent)', fontFamily: 'var(--font-mono)', marginBottom: 2 }}>
                        {s.file} · p.{s.page} · score {s.relevance_score}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{s.excerpt}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Mode indicator */}
            {msg.mode === 'llm_fallback' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, fontSize: '0.72rem', color: 'var(--yellow)' }}>
                <AlertCircle size={12} /> LLM fallback — upload policy PDFs for grounded answers
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="spinner" />
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Querying policy documents…</span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)', padding: 16, flexShrink: 0
      }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
          <textarea
            value={question}
            onChange={e => setQuestion(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ask about BBMP/CPCB C&D waste rules… (Enter to send)"
            rows={2}
            style={{ flex: 1, resize: 'none' }}
          />
          <button className="btn btn-primary" onClick={handleQuery}
            disabled={loading || !question.trim()}
            style={{ flexShrink: 0, alignSelf: 'flex-end' }}>
            {loading ? <span className="spinner" style={{ width: 16, height: 16 }} /> : <Send size={16} />}
          </button>
        </div>
      </div>
    </div>
  )
}
