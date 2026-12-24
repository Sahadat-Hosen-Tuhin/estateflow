const blockedRequestHeaders = new Set([
  'connection',
  'content-length',
  'host',
  'transfer-encoding',
])
const blockedResponseHeaders = new Set([
  'connection',
  'content-encoding',
  'content-length',
  'transfer-encoding',
])

async function requestBody(req) {
  if (req.body !== undefined) {
    if (Buffer.isBuffer(req.body) || typeof req.body === 'string') {
      return req.body
    }
    return JSON.stringify(req.body)
  }
  const chunks = []
  for await (const chunk of req) chunks.push(Buffer.from(chunk))
  return Buffer.concat(chunks)
}

export default async function handler(req, res) {
  let backend
  try {
    backend = new URL(process.env.BACKEND_URL)
  } catch {
    return res.status(500).json({ message: 'BACKEND_URL is not configured.' })
  }
  if (
    backend.protocol !== 'https:' ||
    backend.pathname !== '/' ||
    backend.search ||
    backend.hash
  ) {
    return res.status(500).json({ message: 'BACKEND_URL must be an origin.' })
  }

  try {
    const target = new URL(req.url, backend)
    if (target.origin !== backend.origin) {
      return res.status(400).json({ message: 'Invalid API path.' })
    }
    const headers = new Headers()
    for (const [name, value] of Object.entries(req.headers)) {
      if (
        value !== undefined &&
        !blockedRequestHeaders.has(name.toLowerCase())
      ) {
        headers.set(name, Array.isArray(value) ? value.join(', ') : value)
      }
    }
    const method = req.method || 'GET'
    const response = await fetch(target, {
      method,
      headers,
      body: method === 'GET' || method === 'HEAD' ? undefined : await requestBody(req),
      redirect: 'manual',
    })
    for (const [name, value] of response.headers) {
      if (name !== 'set-cookie' && !blockedResponseHeaders.has(name)) {
        res.setHeader(name, value)
      }
    }
    const cookies = response.headers.getSetCookie()
    if (cookies.length) res.setHeader('set-cookie', cookies)
    res.statusCode = response.status
    if (
      method === 'HEAD' ||
      response.status === 204 ||
      response.status === 304
    ) {
      return res.end()
    }
    return res.end(Buffer.from(await response.arrayBuffer()))
  } catch (error) {
    console.error('EstateFlow API proxy failed', error)
    return res.status(502).json({ message: 'API unavailable.' })
  }
}
