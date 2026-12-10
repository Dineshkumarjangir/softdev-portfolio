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
const MAX_PDF_BYTES = 5 * 1024 * 1024
const MAX_BODY_BYTES = MAX_PDF_BYTES + 32 * 1024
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

function getSingleText(formData: FormData, name: string, optional = false): string | null {
  const values = formData.getAll(name)
  if (values.length === 0 && optional) return ''
  if (values.length !== 1 || typeof values[0] !== 'string') return null
  return values[0].trim()
}

async function readBodyWithinLimit(request: Request, maxBytes: number): Promise<Uint8Array | null> {
  const reader = request.body?.getReader()
  if (!reader) return new Uint8Array()

  const chunks: Uint8Array[] = []
  let totalBytes = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    totalBytes += value.byteLength
    if (totalBytes > maxBytes) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }

  const body = new Uint8Array(totalBytes)
  let offset = 0
  for (const chunk of chunks) {
    body.set(chunk, offset)
    offset += chunk.byteLength
  }
  return body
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
    const contentType = request.headers.get('Content-Type') ?? ''
    if (!contentType.toLowerCase().startsWith('multipart/form-data;')) {
      return jsonResponse({ message: 'Expected a multipart form request.' }, 415, origin)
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

    const rawBody = await readBodyWithinLimit(request, MAX_BODY_BYTES)
    if (!rawBody) {
      return jsonResponse({ message: 'Request is too large.' }, 413, origin)
    }

    let formData: FormData
    try {
      const bodyBuffer = new ArrayBuffer(rawBody.byteLength)
      new Uint8Array(bodyBuffer).set(rawBody)
      formData = await new Response(bodyBuffer, {
        headers: { 'Content-Type': contentType },
      }).formData()
    } catch {
      return jsonResponse({ message: 'Invalid project form.' }, 400, origin)
    }

    const allowedFields = new Set(['name', 'email', 'company', 'type', 'message', 'projectPdf'])
    if ([...formData.keys()].some((field) => !allowedFields.has(field))) {
      return jsonResponse({ message: 'Invalid project form.' }, 400, origin)
    }

    const name = getSingleText(formData, 'name')
    const senderEmail = getSingleText(formData, 'email')
    const company = getSingleText(formData, 'company', true)
    const selectedProjectType = getSingleText(formData, 'type', true)
    const projectType = selectedProjectType === '' ? 'Not sure yet' : selectedProjectType
    const message = getSingleText(formData, 'message')

    const pdfEntries = formData.getAll('projectPdf')
    if (pdfEntries.length > 1) {
      return jsonResponse({ message: 'Attach one PDF at most.' }, 400, origin)
    }
    const uploadedEntry = pdfEntries[0]
    let uploadedPdf: File | null = null
    if (uploadedEntry instanceof File) {
      if (uploadedEntry.name || uploadedEntry.size > 0) {
        if (uploadedEntry.size > MAX_PDF_BYTES) {
          return jsonResponse({ message: 'PDF must be 5 MB or smaller.' }, 413, origin)
        }
        if (!uploadedEntry.name.toLowerCase().endsWith('.pdf') || uploadedEntry.size < 5) {
          return jsonResponse({ message: 'Attach a valid PDF file.' }, 415, origin)
        }
        const signature = new Uint8Array(await uploadedEntry.slice(0, 5).arrayBuffer())
        if (String.fromCharCode(...signature) !== '%PDF-') {
          return jsonResponse({ message: 'Attach a valid PDF file.' }, 415, origin)
        }
        uploadedPdf = uploadedEntry
      }
    } else if (uploadedEntry !== undefined && uploadedEntry !== '') {
      return jsonResponse({ message: 'Invalid PDF upload.' }, 415, origin)
    }

    if (
      name === null
      || !isText(name, 100)
      || containsControlCharacters(name)
      || senderEmail === null
      || !isText(senderEmail, 254)
      || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(senderEmail)
      || company === null
      || company.length > 120
      || containsControlCharacters(company)
      || projectType === null
      || !allowedProjectTypes.has(projectType)
      || message === null
      || !isText(message, MAX_MESSAGE_LENGTH)
      || containsControlCharacters(message, true)
    ) {
      return jsonResponse({ message: 'Invalid project details.' }, 400, origin)
    }

    if (!env.EMAILJS_SERVICE_ID || !env.EMAILJS_TEMPLATE_ID || !env.EMAILJS_PUBLIC_KEY) {
      console.error('EmailJS Worker runtime variables are not configured.')
      return jsonResponse({ message: 'Project email is temporarily unavailable.' }, 503, origin)
    }

    const emailForm = new FormData()
    emailForm.set('service_id', env.EMAILJS_SERVICE_ID)
    emailForm.set('template_id', env.EMAILJS_TEMPLATE_ID)
    emailForm.set('user_id', env.EMAILJS_PUBLIC_KEY)
    emailForm.set('to_email', CONTACT_EMAIL)
    emailForm.set('from_name', escapeHtml(name))
    emailForm.set('from_email', CONTACT_EMAIL)
    emailForm.set('reply_to', senderEmail)
    emailForm.set('company', escapeHtml(company || 'Not provided'))
    emailForm.set('project_type', projectType)
    emailForm.set('message', escapeHtml(message))
    if (uploadedPdf) {
      const safeStem = uploadedPdf.name
        .replace(/\.pdf$/i, '')
        .replace(/[^a-zA-Z0-9._-]/g, '_')
        .slice(0, 100) || 'project'
      const safeFile = new File([uploadedPdf], `${safeStem}.pdf`, { type: 'application/pdf' })
      emailForm.set('project_pdf', safeFile)
    }

    let emailResponse: Response
    try {
      emailResponse = await fetch('https://api.emailjs.com/api/v1.0/email/send-form', {
        method: 'POST',
        headers: {
          Origin: 'https://softdev.softdevdeveloper21.workers.dev',
        },
        body: emailForm,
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
