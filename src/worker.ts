interface RateLimitBinding {
  limit(options: { key: string }): Promise<{ success: boolean }>
}

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> }
  CONTACT_LIMITER: RateLimitBinding
  EMAILJS_SERVICE_ID?: string
  EMAILJS_TEMPLATE_ID?: string
  EMAILJS_PUBLIC_KEY?: string
}

const CONTACT_EMAIL = 'softdevdeveloper21@gmail.com'
const MAX_BODY_BYTES = 12_000
const MAX_MESSAGE_LENGTH = 5_000
const allowedOrigins = new Set([
  'https://dineshkumarjangir.github.io',
  'https://softdev.softdevdeveloper21.workers.dev',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:8787',
  'http://127.0.0.1:8787',
])
const allowedProjectTypes = new Set([
  'Not sure yet',
  'Website',
  'Custom software',
  'UI / UX design',
  'Full-stack product',
  'Something else',
])

function corsHeaders(origin: string | null) {
  const headers = new Headers({
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  })
  if (origin && allowedOrigins.has(origin)) headers.set('Access-Control-Allow-Origin', origin)
  return headers
}

function jsonResponse(
  body: Record<string, string>,
  status: number,
  origin: string | null,
) {
  const headers = corsHeaders(origin)
  headers.set('Cache-Control', 'no-store')
  headers.set('Content-Type', 'application/json; charset=utf-8')
  return new Response(JSON.stringify(body), { status, headers })
}

function isText(value: unknown, maxLength: number): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength
}

function containsControlCharacters(value: string, allowLineBreaks = false) {
  for (const character of value) {
    const code = character.charCodeAt(0)
    if (code === 127 || (code < 32 && !(allowLineBreaks && [9, 10, 13].includes(code)))) return true
  }
  return false
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character] ?? character)
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname !== '/api/project') return env.ASSETS.fetch(request)

    const origin = request.headers.get('Origin')
    if (origin && !allowedOrigins.has(origin)) {
      return jsonResponse({ message: 'Origin not allowed.' }, 403, null)
    }

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) })
    }
    if (request.method !== 'POST') {
      return jsonResponse({ message: 'Method not allowed.' }, 405, origin)
    }
    if (!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json')) {
      return jsonResponse({ message: 'Expected a JSON request.' }, 415, origin)
    }

    const contentLength = Number(request.headers.get('Content-Length') ?? 0)
    if (contentLength > MAX_BODY_BYTES) {
      return jsonResponse({ message: 'Request is too large.' }, 413, origin)
    }

    const clientIp = request.headers.get('CF-Connecting-IP') ?? 'unknown'
    const limit = await env.CONTACT_LIMITER.limit({ key: clientIp })
    if (!limit.success) {
      return jsonResponse({ message: 'Too many requests. Please try again later.' }, 429, origin)
    }

    const rawBody = await request.text()
    if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
      return jsonResponse({ message: 'Request is too large.' }, 413, origin)
    }

    let payload: unknown
    try {
      payload = JSON.parse(rawBody)
    } catch {
      return jsonResponse({ message: 'Invalid project details.' }, 400, origin)
    }
    if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
      return jsonResponse({ message: 'Invalid project details.' }, 400, origin)
    }

    const fields = payload as Record<string, unknown>
    const name = typeof fields.name === 'string' ? fields.name.trim() : ''
    const senderEmail = typeof fields.email === 'string' ? fields.email.trim() : ''
    const company = fields.company === undefined || fields.company === ''
      ? ''
      : typeof fields.company === 'string'
        ? fields.company.trim()
        : null
    const projectType = fields.projectType === '' || fields.projectType === undefined
      ? 'Not sure yet'
      : fields.projectType
    const message = typeof fields.message === 'string' ? fields.message.trim() : ''

    if (
      !isText(name, 100)
      || containsControlCharacters(name)
      || !isText(senderEmail, 254)
      || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(senderEmail)
      || company === null
      || company.length > 120
      || containsControlCharacters(company)
      || typeof projectType !== 'string'
      || !allowedProjectTypes.has(projectType)
      || !isText(message, MAX_MESSAGE_LENGTH)
      || containsControlCharacters(message, true)
    ) {
      return jsonResponse({ message: 'Invalid project details.' }, 400, origin)
    }

    if (!env.EMAILJS_SERVICE_ID || !env.EMAILJS_TEMPLATE_ID || !env.EMAILJS_PUBLIC_KEY) {
      console.error('EmailJS Worker runtime variables are not configured.')
      return jsonResponse({ message: 'Project email is temporarily unavailable.' }, 503, origin)
    }

    let emailResponse: Response
    try {
      emailResponse = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'https://softdev.softdevdeveloper21.workers.dev',
        },
        body: JSON.stringify({
          service_id: env.EMAILJS_SERVICE_ID,
          template_id: env.EMAILJS_TEMPLATE_ID,
          user_id: env.EMAILJS_PUBLIC_KEY,
          template_params: {
            to_email: CONTACT_EMAIL,
            from_name: escapeHtml(name),
            from_email: CONTACT_EMAIL,
            reply_to: senderEmail,
            company: escapeHtml(company || 'Not provided'),
            project_type: projectType,
            message: escapeHtml(message),
          },
        }),
      })
    } catch (error) {
      console.error('EmailJS request could not be completed.', error)
      return jsonResponse({ message: 'Project email could not be sent.' }, 502, origin)
    }

    if (!emailResponse.ok) {
      console.error(`EmailJS returned HTTP ${emailResponse.status}.`)
      return jsonResponse({ message: 'Project email could not be sent.' }, 502, origin)
    }

    return jsonResponse({ message: 'Project details sent.' }, 200, origin)
  },
}
