import { getToken } from './auth'

const API_BASE = '/api'

function authHeaders(): HeadersInit {
  const token = getToken()
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

export async function apiFetchItems(type: 'link' | 'text') {
  const res = await fetch(`${API_BASE}/items?type=${type}`, {
    headers: authHeaders(),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error || 'Gagal memuat data')
  }
  return res.json()
}

export async function apiAddItem(type: 'link' | 'text', content: string, title: string) {
  const res = await fetch(`${API_BASE}/items`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ type, content, title }),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error || 'Gagal menyimpan')
  }
  return res.json()
}

export async function apiDeleteItem(id: string) {
  const res = await fetch(`${API_BASE}/items?id=${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error || 'Gagal menghapus')
  }
  return res.json()
}
