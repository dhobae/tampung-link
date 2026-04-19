import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import { tmpdir } from 'os'
import { config } from 'dotenv'

// Load .env for dev server (server-side only)
config()

function devApiPlugin(): Plugin {
  return {
    name: 'dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url || '/', 'http://localhost')
        if (url.pathname !== '/api/items') return next()

        res.setHeader('Content-Type', 'application/json')

        // Auth check
        const auth = req.headers.authorization
        if (!auth || !auth.startsWith('Bearer ')) {
          res.statusCode = 401
          res.end(JSON.stringify({ error: 'Unauthorized' }))
          return
        }
        const token = auth.slice(7)
        try {
          const decoded = atob(token)
          if (!decoded.startsWith('ridho:')) {
            res.statusCode = 401
            res.end(JSON.stringify({ error: 'Unauthorized' }))
            return
          }
        } catch {
          res.statusCode = 401
          res.end(JSON.stringify({ error: 'Unauthorized' }))
          return
        }

        // Lazy-load supabase to avoid bundling in frontend
        const { createClient } = await import('@supabase/supabase-js')
        const supabase = createClient(
          process.env.SUPABASE_URL!,
          process.env.SUPABASE_ANON_KEY!
        )

        try {
          if (req.method === 'GET') {
            const type = url.searchParams.get('type')
            if (!type || !['link', 'text'].includes(type)) {
              res.statusCode = 400
              res.end(JSON.stringify({ error: 'Invalid type' }))
              return
            }
            const { data, error } = await supabase
              .from('items').select('*')
              .eq('type', type)
              .order('created_at', { ascending: false })
            if (error) { res.statusCode = 500; res.end(JSON.stringify({ error: error.message })); return }
            res.end(JSON.stringify(data))

          } else if (req.method === 'POST') {
            const body = await new Promise<string>(resolve => {
              let d = ''; req.on('data', c => d += c); req.on('end', () => resolve(d))
            })
            const { type, content, title } = JSON.parse(body)
            if (!type || !content) { res.statusCode = 400; res.end(JSON.stringify({ error: 'type and content required' })); return }
            const { data, error } = await supabase
              .from('items').insert([{ type, content, title: title || null }]).select()
            if (error) { res.statusCode = 500; res.end(JSON.stringify({ error: error.message })); return }
            res.statusCode = 201
            res.end(JSON.stringify(data))

          } else if (req.method === 'DELETE') {
            const id = url.searchParams.get('id')
            if (!id) { res.statusCode = 400; res.end(JSON.stringify({ error: 'id required' })); return }
            const { error } = await supabase.from('items').delete().eq('id', id)
            if (error) { res.statusCode = 500; res.end(JSON.stringify({ error: error.message })); return }
            res.end(JSON.stringify({ success: true }))

          } else {
            res.statusCode = 405
            res.end(JSON.stringify({ error: 'Method not allowed' }))
          }
        } catch (err: any) {
          res.statusCode = 500
          res.end(JSON.stringify({ error: err.message }))
        }
      })
    }
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), devApiPlugin()],
  cacheDir: resolve(tmpdir(), 'vite-tampung-link'),
  optimizeDeps: {
    exclude: ['@supabase/supabase-js'],
  },
})
