import express from 'express'
import { rateLimit } from 'express-rate-limit'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  buildContactEmail,
  ContactValidationError,
  parseContactSubmission,
} from './contact.js'

const serverDirectory = path.dirname(fileURLToPath(import.meta.url))
const distDirectory = path.resolve(serverDirectory, '../dist')
const distEntry = path.join(distDirectory, 'index.html')

export function createContactApp({
  transporter = null,
  senderEmail = process.env.SMTP_USER,
  rateLimitOptions = {},
  serveStatic = true,
  logger = console,
} = {}) {
  const app = express()
  const trustedProxyHops = process.env.TRUST_PROXY_HOPS
    ?? (process.env.VERCEL ? '1' : undefined)
  if (trustedProxyHops !== undefined) {
    const hops = Number(trustedProxyHops)
    if (!Number.isInteger(hops) || hops < 0) {
      throw new Error('TRUST_PROXY_HOPS must be a non-negative integer.')
    }
    if (hops > 0) app.set('trust proxy', hops)
  }

  app.disable('x-powered-by')
  app.use(express.json({ limit: '16kb' }))

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many enquiries. Please wait before trying again.' },
    ...rateLimitOptions,
  })

  app.post('/api/contact', limiter, async (request, response) => {
    if (typeof request.body?.website === 'string' && request.body.website.trim()) {
      return response.status(400).json({ error: 'Submission rejected.' })
    }

    let submission
    try {
      submission = parseContactSubmission(request.body)
    } catch (error) {
      if (error instanceof ContactValidationError) {
        return response.status(400).json({ error: error.message })
      }
      throw error
    }

    if (!transporter || !senderEmail) {
      return response.status(503).json({
        error: 'Email delivery is not configured. Please try again later or contact us by email.',
      })
    }

    try {
      await transporter.sendMail(buildContactEmail(submission, senderEmail))
      return response.status(200).json({ success: true })
    } catch (error) {
      logger.error('[contact] Email delivery failed.', {
        name: error?.name,
        code: error?.code,
        responseCode: error?.responseCode,
      })
      return response.status(502).json({
        error: 'We could not deliver your enquiry right now. Please try again later.',
      })
    }
  })

  app.use('/api', (_request, response) => {
    response.status(404).json({ error: 'API endpoint not found.' })
  })

  if (serveStatic && existsSync(distEntry)) {
    app.use(express.static(distDirectory))
    app.get('*', (_request, response) => response.sendFile(distEntry))
  }

  app.use((error, _request, response, next) => {
    if (response.headersSent) return next(error)
    if (error?.type === 'entity.parse.failed') {
      return response.status(400).json({ error: 'Request body must be valid JSON.' })
    }
    if (error?.type === 'entity.too.large') {
      return response.status(413).json({ error: 'Request body is too large.' })
    }
    logger.error('[server] Request failed.', { name: error?.name })
    return response.status(500).json({ error: 'An unexpected server error occurred.' })
  })

  return app
}
