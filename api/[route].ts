import type { VercelRequest, VercelResponse } from '@vercel/node'
import { handleApi } from '../server/router.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const url = new URL(req.url ?? '/', 'http://localhost')
  const route = url.pathname.split('/').filter(Boolean).pop() ?? ''
  const result = await handleApi(route, url.searchParams, process.env)
  for (const [key, value] of Object.entries(result.headers)) res.setHeader(key, value)
  res.status(result.status).send(JSON.stringify(result.body))
}
