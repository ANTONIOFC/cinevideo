import { loadEnv, type Plugin } from 'vite'
import { handleApi } from './router.js'

/** Em desenvolvimento, monta a mesma API em /api/* dentro do servidor do Vite. */
export function apiDevPlugin(): Plugin {
  return {
    name: 'cine-video-api-dev',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '')
      server.middlewares.use('/api', async (req, res) => {
        const url = new URL(req.url ?? '/', 'http://localhost')
        const route = url.pathname.split('/').filter(Boolean).pop() ?? ''
        const result = await handleApi(route, url.searchParams, env)
        for (const [key, value] of Object.entries(result.headers)) res.setHeader(key, value)
        res.statusCode = result.status
        res.end(JSON.stringify(result.body))
      })
    },
  }
}
