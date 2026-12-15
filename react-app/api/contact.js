import { createContactApp } from '../server/app.js'
import { createSmtpTransport } from '../server/mailer.js'

const app = createContactApp({
  transporter: createSmtpTransport(),
  senderEmail: process.env.SMTP_USER?.trim(),
  serveStatic: false,
})

export default app
