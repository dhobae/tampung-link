import { useState, useEffect, useCallback } from 'react'
import { apiFetchItems, apiAddItem, apiDeleteItem } from '../lib/api'
import Header from '../components/Header'
import ItemCard from '../components/ItemCard'
import AddItemModal from '../components/AddItemModal'
import toast from 'react-hot-toast'

interface Item {
  id: string
  type: 'link' | 'text'
  content: string
  title: string | null
  created_at: string
}

interface DashboardProps {
  onLogout: () => void
}

export default function Dashboard({ onLogout }: DashboardProps) {
  const [items, setItems] = useState<Item[]>([])
  const [activeTab, setActiveTab] = useState<'link' | 'text'>('link')
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const fetchItems = useCallback(async () => {
    setLoading(true)
    try {
      const data = await apiFetchItems(activeTab)
      setItems(data || [])
    } catch (err: any) {
      toast.error('Gagal memuat data: ' + err.message)
    }
    setLoading(false)
  }, [activeTab])

  useEffect(() => {
    fetchItems()
  }, [fetchItems])

  const handleAdd = async (type: 'link' | 'text', content: string, title: string) => {
    try {
      await apiAddItem(type, content, title)
      toast.success(`${type === 'link' ? 'Link' : 'Teks'} berhasil disimpan!`)
      fetchItems()
    } catch (err: any) {
      toast.error('Gagal menyimpan: ' + err.message)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await apiDeleteItem(id)
      toast.success('Item berhasil dihapus')
      setItems(prev => prev.filter(item => item.id !== id))
    } catch (err: any) {
      toast.error('Gagal menghapus: ' + err.message)
    }
  }

  const filteredItems = items.filter(item => {
    if (!searchQuery) return true
    const q = searchQuery.toLowerCase()
    return (
      item.content.toLowerCase().includes(q) ||
      (item.title && item.title.toLowerCase().includes(q))
    )
  })

  return (
    <div className="min-h-screen pb-8">
      <Header onLogout={onLogout} />

      <main className="max-w-4xl mx-auto px-4 mt-6">
        {/* Tab Switcher */}
        <div className="glass-card p-2 flex gap-2 mb-6">
          <button
            id="tab-link"
            className={`tab-button flex-1 flex items-center justify-center gap-2 ${activeTab === 'link' ? 'active' : ''}`}
            onClick={() => { setActiveTab('link'); setSearchQuery('') }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
            </svg>
            Links
          </button>
          <button
            id="tab-text"
            className={`tab-button flex-1 flex items-center justify-center gap-2 ${activeTab === 'text' ? 'active' : ''}`}
            onClick={() => { setActiveTab('text'); setSearchQuery('') }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
            Teks
          </button>
        </div>

        {/* Search & Add */}
        <div className="flex gap-3 mb-6">
          <div className="flex-1 relative">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2" width="16" height="16" viewBox="0 0 24 24" fill="none"
                 stroke="rgba(255,255,255,0.3)" strokeWidth="2">
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              id="search-input"
              type="text"
              className="input-field pl-11"
              placeholder={`Cari ${activeTab === 'link' ? 'link' : 'teks'}...`}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <button
            id="add-item-button"
            className="btn-primary flex items-center gap-2 whitespace-nowrap"
            onClick={() => setModalOpen(true)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span className="hidden sm:inline">Tambah {activeTab === 'link' ? 'Link' : 'Teks'}</span>
            <span className="sm:hidden">Tambah</span>
          </button>
        </div>

        {/* Items count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs font-medium" style={{ color: 'rgba(255,255,255,0.3)' }}>
            {loading ? 'Memuat...' : `${filteredItems.length} item${searchQuery ? ' ditemukan' : ''}`}
          </p>
          <button
            onClick={fetchItems}
            className="text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all hover:bg-white/5"
            style={{ color: 'rgba(255,255,255,0.3)' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                 className={loading ? 'animate-spin' : ''}>
              <polyline points="23 4 23 10 17 10" />
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
            </svg>
            Refresh
          </button>
        </div>

        {/* Items List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="glass-card p-5 animate-pulse">
                <div className="h-4 rounded" style={{ background: 'rgba(255,255,255,0.05)', width: '30%' }} />
                <div className="h-3 rounded mt-3" style={{ background: 'rgba(255,255,255,0.03)', width: '80%' }} />
                <div className="h-3 rounded mt-2" style={{ background: 'rgba(255,255,255,0.03)', width: '50%' }} />
              </div>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="empty-state glass-card">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
                 style={{ background: 'rgba(139, 92, 246, 0.08)' }}>
              {activeTab === 'link' ? (
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgba(139,92,246,0.3)" strokeWidth="1.5">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
              ) : (
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgba(139,92,246,0.3)" strokeWidth="1.5">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
              )}
            </div>
            <h3 className="text-base font-semibold mb-1" style={{ color: 'rgba(255,255,255,0.3)' }}>
              {searchQuery ? 'Tidak ditemukan' : `Belum ada ${activeTab === 'link' ? 'link' : 'teks'}`}
            </h3>
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.15)' }}>
              {searchQuery
                ? 'Coba kata kunci lain'
                : `Klik tombol "Tambah" untuk menambahkan ${activeTab === 'link' ? 'link' : 'teks'} pertamamu`}
            </p>
          </div>
        ) : (
          <div className="space-y-3 stagger-children">
            {filteredItems.map(item => (
              <ItemCard
                key={item.id}
                id={item.id}
                type={item.type}
                content={item.content}
                title={item.title}
                createdAt={item.created_at}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </main>

      {/* Add Item Modal */}
      <AddItemModal
        type={activeTab}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onAdd={handleAdd}
      />
    </div>
  )
}
