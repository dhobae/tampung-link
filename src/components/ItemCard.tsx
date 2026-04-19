import { useState } from 'react'
import toast from 'react-hot-toast'

interface ItemCardProps {
  id: string
  type: 'link' | 'text'
  content: string
  title: string | null
  createdAt: string
  onDelete: (id: string) => void
}

export default function ItemCard({ id, type, content, title, createdAt, onDelete }: ItemCardProps) {
  const [copied, setCopied] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content)
      setCopied(true)
      toast.success('Berhasil di-copy!')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Gagal copy ke clipboard')
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    await onDelete(id)
    setDeleting(false)
  }

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className={`glass-card glass-card-hover p-5 transition-all duration-300 ${copied ? 'copy-success' : ''}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          {/* Type badge */}
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold"
                  style={{
                    background: type === 'link'
                      ? 'rgba(59, 130, 246, 0.12)'
                      : 'rgba(168, 85, 247, 0.12)',
                    color: type === 'link' ? '#60a5fa' : '#c084fc',
                    border: `1px solid ${type === 'link' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(168, 85, 247, 0.2)'}`,
                  }}>
              {type === 'link' ? (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
              ) : (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
              )}
              {type === 'link' ? 'Link' : 'Teks'}
            </span>
            {title && (
              <span className="text-sm font-medium truncate" style={{ color: 'rgba(255,255,255,0.7)' }}>
                {title}
              </span>
            )}
          </div>

          {/* Content */}
          {type === 'link' ? (
            <a href={content}
               target="_blank"
               rel="noopener noreferrer"
               className="text-sm break-all hover:underline transition-colors"
               style={{ color: '#93c5fd' }}>
              {content}
            </a>
          ) : (
            <p className="text-sm break-all whitespace-pre-wrap" style={{ color: 'rgba(255,255,255,0.6)' }}>
              {content}
            </p>
          )}

          {/* Date */}
          <p className="text-xs mt-3" style={{ color: 'rgba(255,255,255,0.2)' }}>
            {formatDate(createdAt)}
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex flex-col gap-2 flex-shrink-0">
          <button
            onClick={handleCopy}
            className={`btn-copy text-xs flex items-center gap-1.5 ${copied ? 'copy-success' : ''}`}
            title="Copy"
          >
            {copied ? (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Copied!
              </>
            ) : (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                Copy
              </>
            )}
          </button>
          <button
            onClick={handleDelete}
            className="btn-danger text-xs flex items-center gap-1.5"
            disabled={deleting}
            title="Delete"
          >
            {deleting ? (
              <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
            )}
            Hapus
          </button>
        </div>
      </div>
    </div>
  )
}
