import { useState, useEffect, useRef } from 'react'

interface AddItemModalProps {
  type: 'link' | 'text'
  isOpen: boolean
  onClose: () => void
  onAdd: (type: 'link' | 'text', content: string, title: string) => Promise<void>
}

export default function AddItemModal({ type, isOpen, onClose, onAdd }: AddItemModalProps) {
  const [content, setContent] = useState('')
  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)

  useEffect(() => {
    if (isOpen) {
      setContent('')
      setTitle('')
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [isOpen])

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (isOpen) window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return
    setLoading(true)
    await onAdd(type, content.trim(), title.trim())
    setLoading(false)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay fade-in"
         onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="glass-card p-6 w-full max-w-lg fade-in"
           style={{ background: 'rgba(20, 20, 30, 0.95)' }}>
        {/* Modal Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl"
                 style={{
                   background: type === 'link'
                     ? 'rgba(59, 130, 246, 0.15)'
                     : 'rgba(168, 85, 247, 0.15)',
                 }}>
              {type === 'link' ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#c084fc" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
              )}
            </div>
            <h2 className="text-lg font-semibold">
              Tambah {type === 'link' ? 'Link' : 'Teks'} Baru
            </h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg transition-colors hover:bg-white/5"
                  style={{ color: 'rgba(255,255,255,0.4)' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider mb-2"
                   style={{ color: 'rgba(255,255,255,0.4)' }}>
              Judul (opsional)
            </label>
            <input
              id="item-title"
              type="text"
              className="input-field"
              placeholder={type === 'link' ? 'Contoh: Website Portfolio' : 'Contoh: Catatan Penting'}
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider mb-2"
                   style={{ color: 'rgba(255,255,255,0.4)' }}>
              {type === 'link' ? 'URL Link' : 'Konten Teks'} *
            </label>
            {type === 'link' ? (
              <input
                ref={inputRef as React.RefObject<HTMLInputElement>}
                id="item-content"
                type="url"
                className="input-field"
                placeholder="https://example.com"
                value={content}
                onChange={e => setContent(e.target.value)}
                required
              />
            ) : (
              <textarea
                ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                id="item-content"
                className="input-field"
                placeholder="Paste teks di sini..."
                value={content}
                onChange={e => setContent(e.target.value)}
                rows={5}
                required
                style={{ resize: 'vertical', minHeight: '120px' }}
              />
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 rounded-xl text-sm font-medium transition-all"
              style={{
                background: 'rgba(255,255,255,0.05)',
                color: 'rgba(255,255,255,0.5)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              Batal
            </button>
            <button
              id="submit-item"
              type="submit"
              className="btn-primary flex-1 flex items-center justify-center gap-2"
              disabled={loading || !content.trim()}
              style={{ padding: '12px 24px' }}
            >
              {loading ? (
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  Simpan
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
