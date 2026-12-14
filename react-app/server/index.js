import 'dotenv/config'
import { createContactApp } from './app.js'
import { createSmtpTransport } from './mailer.js'

const transporter = createSmtpTransport()
const senderEmail = process.env.SMTP_USER?.trim()
const port = Number(process.env.PORT || 3001)

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid TCP port.')
}

if (!transporter) {
  console.warn('[email] SMTP_USER and SMTP_PASS are not configured; contact submissions will return 503.')
}

const app = createContactApp({ transporter, senderEmail })
const server = app.listen(port, '0.0.0.0', () => {
  console.log(`LexionTech server listening on port ${port}`)
})

const shutdown = () => {
  server.close(() => {
    transporter?.close()
    process.exit(0)
  })
}

process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
