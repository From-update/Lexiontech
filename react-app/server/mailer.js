import nodemailer from 'nodemailer'

export function createSmtpTransport(environment = process.env) {
  const user = environment.SMTP_USER?.trim()
  const password = environment.SMTP_PASS?.trim()
  if (!user && !password) return null
  if (!user || !password) {
    throw new Error('SMTP_USER and SMTP_PASS must both be configured.')
  }

  const port = Number(environment.SMTP_PORT || 465)
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('SMTP_PORT must be a valid TCP port.')
  }

  const host = environment.SMTP_HOST?.trim() || 'smtp.gmail.com'
  const secureValue = environment.SMTP_SECURE?.toLowerCase()
  if (secureValue !== undefined && secureValue !== 'true' && secureValue !== 'false') {
    throw new Error('SMTP_SECURE must be true or false.')
  }
  const secure = secureValue === undefined ? port === 465 : secureValue === 'true'

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass: password },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
  })
}
