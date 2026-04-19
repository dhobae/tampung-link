import { createClient } from '@supabase/supabase-js'
import type { VercelRequest, VercelResponse } from '@vercel/node'

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
)

// Simple auth check — validate token format
function isAuthorized(req: VercelRequest): boolean {
  const auth = req.headers.authorization
  if (!auth || !auth.startsWith('Bearer ')) return false
  const token = auth.slice(7)
  try {
    const decoded = atob(token)
    return decoded.startsWith('ridho:')
  } catch {
    return false
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  // Auth check
  if (!isAuthorized(req)) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  try {
    switch (req.method) {
      case 'GET': {
        const type = req.query.type as string
        if (!type || !['link', 'text'].includes(type)) {
          return res.status(400).json({ error: 'Invalid type parameter' })
        }

        const { data, error } = await supabase
          .from('items')
          .select('*')
          .eq('type', type)
          .order('created_at', { ascending: false })

        if (error) return res.status(500).json({ error: error.message })
        return res.status(200).json(data)
      }

      case 'POST': {
        const { type, content, title } = req.body
        if (!type || !content) {
          return res.status(400).json({ error: 'type and content are required' })
        }

        const { data, error } = await supabase
          .from('items')
          .insert([{ type, content, title: title || null }])
          .select()

        if (error) return res.status(500).json({ error: error.message })
        return res.status(201).json(data)
      }

      case 'DELETE': {
        const id = req.query.id as string
        if (!id) {
          return res.status(400).json({ error: 'id is required' })
        }

        const { error } = await supabase
          .from('items')
          .delete()
          .eq('id', id)

        if (error) return res.status(500).json({ error: error.message })
        return res.status(200).json({ success: true })
      }

      default:
        return res.status(405).json({ error: 'Method not allowed' })
    }
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Internal server error' })
  }
}
