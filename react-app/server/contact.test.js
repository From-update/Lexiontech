import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createContactApp } from './app.js'
import { CONTACT_RECIPIENT } from './contact.js'
import vercelContactHandler from '../api/contact.js'

const validSubmission = {
  fullName: 'Alex Example',
  email: 'alex@example.com',
  phone: '6380853637',
  company: 'Example Company',
  serviceRequired: 'Software Development',
  budget: '₹50,000',
  description: 'We need a customer portal for our business.',
}

async function withServer(app, run) {
  const server = await new Promise((resolve) => {
    const instance = app.listen(0, '127.0.0.1', () => resolve(instance))
  })
  try {
    await run(`http://127.0.0.1:${server.address().port}`)
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()))
    })
  }
}

function createTestApp({ transporter, rateLimitOptions } = {}) {
  return createContactApp({
    transporter,
    senderEmail: 'lexiontechsolution@gmail.com',
    rateLimitOptions: { limit: 20, windowMs: 60000, ...rateLimitOptions },
    serveStatic: false,
    logger: { error() {} },
  })
}

test('valid contact submissions email every field with the visitor as reply-to', async () => {
  const sentMessages = []
  const app = createTestApp({
    transporter: { async sendMail(message) { sentMessages.push(message) } },
  })

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(validSubmission),
    })

    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), { success: true })
  })

  assert.equal(sentMessages.length, 1)
  const [message] = sentMessages
  assert.equal(message.to, CONTACT_RECIPIENT)
  assert.equal(message.replyTo, validSubmission.email)
  assert.equal(message.subject, 'New Project Enquiry – Alex Example | LexionTech Solutions')
  for (const value of Object.values(validSubmission)) {
    assert.ok(message.text.includes(value), `Email text is missing ${value}`)
  }
  assert.match(message.text, /LexionTech Solutions Website – Contact Page/)
})

test('optional fields may be empty and are represented in the notification', async () => {
  let sentMessage
  const app = createTestApp({
    transporter: { async sendMail(message) { sentMessage = message } },
  })
  const submission = {
    ...validSubmission,
    phone: '',
    company: '',
    serviceRequired: '',
    budget: '',
  }

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(submission),
    })
    assert.equal(response.status, 200)
  })

  assert.match(sentMessage.text, /Phone Number: Not provided/)
  assert.match(sentMessage.text, /Company Name: Not provided/)
  assert.match(sentMessage.text, /Service Required: Not selected/)
  assert.match(sentMessage.text, /Project Budget: Not provided/)
})

test('required fields, invalid email, and malformed JSON are rejected', async () => {
  const sentMessages = []
  const app = createTestApp({
    transporter: { async sendMail(message) { sentMessages.push(message) } },
  })

  await withServer(app, async (baseUrl) => {
    const missingName = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...validSubmission, fullName: ' ' }),
    })
    assert.equal(missingName.status, 400)

    const invalidEmail = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...validSubmission, email: 'not-an-email' }),
    })
    assert.equal(invalidEmail.status, 400)

    const missingDescription = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...validSubmission, description: '' }),
    })
    assert.equal(missingDescription.status, 400)

    const malformedJson = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{',
    })
    assert.equal(malformedJson.status, 400)
  })

  assert.equal(sentMessages.length, 0)
})

test('honeypot submissions are rejected without sending email', async () => {
  let sendCount = 0
  const app = createTestApp({
    transporter: { async sendMail() { sendCount += 1 } },
  })

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...validSubmission, website: 'bot-filled-this' }),
    })
    assert.equal(response.status, 400)
  })

  assert.equal(sendCount, 0)
})

test('SMTP failures return an error and rate limits repeated requests', async () => {
  const app = createTestApp({
    transporter: { async sendMail() { throw Object.assign(new Error('SMTP failure'), { code: 'ECONNECTION' }) } },
    rateLimitOptions: { limit: 2 },
  })

  await withServer(app, async (baseUrl) => {
    const request = () => fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(validSubmission),
    })

    const failedDelivery = await request()
    assert.equal(failedDelivery.status, 502)
    assert.match((await failedDelivery.json()).error, /could not deliver/i)

    const secondFailure = await request()
    assert.equal(secondFailure.status, 502)

    const rateLimited = await request()
    assert.equal(rateLimited.status, 429)
  })
})

test('unconfigured SMTP returns service unavailable rather than a false success', async () => {
  const app = createTestApp()

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(validSubmission),
    })
    assert.equal(response.status, 503)
    assert.equal((await response.json()).error.includes('not configured'), true)
  })
})

test('Vercel contact function returns JSON for invalid submissions', async () => {
  await withServer(vercelContactHandler, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({}),
    })

    assert.equal(response.status, 400)
    assert.match(response.headers.get('content-type'), /application\/json/)
    assert.equal(typeof (await response.json()).error, 'string')
  })
})
