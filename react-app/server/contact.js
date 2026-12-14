export const CONTACT_RECIPIENT = 'lexiontechsolution@gmail.com'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export class ContactValidationError extends Error {}

function readSingleLine(body, field, label, maxLength, required = false) {
  const raw = body[field]
  if (raw === undefined || raw === null) {
    if (required) throw new ContactValidationError(`${label} is required.`)
    return ''
  }
  if (typeof raw !== 'string') throw new ContactValidationError(`${label} must be text.`)

  const value = raw
    .replace(/[\r\n\t]+/g, ' ')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()

  if (value.length > maxLength) throw new ContactValidationError(`${label} is too long.`)
  if (required && !value) throw new ContactValidationError(`${label} is required.`)
  return value
}

function readDescription(body) {
  const raw = body.description
  if (typeof raw !== 'string') throw new ContactValidationError('Project description is required.')

  const value = raw
    .replace(/\r\n?/g, '\n')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .trim()

  if (value.length < 10) throw new ContactValidationError('Project description must be at least 10 characters.')
  if (value.length > 5000) throw new ContactValidationError('Project description is too long.')
  return value
}

export function parseContactSubmission(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ContactValidationError('A valid contact form submission is required.')
  }

  const submission = {
    fullName: readSingleLine(body, 'fullName', 'Full name', 120, true),
    email: readSingleLine(body, 'email', 'Email address', 254, true),
    phone: readSingleLine(body, 'phone', 'Phone number', 40),
    company: readSingleLine(body, 'company', 'Company name', 160),
    serviceRequired: readSingleLine(body, 'serviceRequired', 'Service required', 200),
    budget: readSingleLine(body, 'budget', 'Project budget', 100),
    description: readDescription(body),
  }

  if (!EMAIL_PATTERN.test(submission.email)) {
    throw new ContactValidationError('Please provide a valid email address.')
  }

  return submission
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character])
}

export function buildContactEmail(submission, senderEmail) {
  const optionalValue = (value, fallback = 'Not provided') => value || fallback
  const safeName = submission.fullName.replace(/[\r\n]+/g, ' ').trim()
  const descriptionHtml = escapeHtml(submission.description).replace(/\n/g, '<br>')

  const text = [
    'Hello LexionTech Team,',
    '',
    'You have received a new project enquiry through the LexionTech Solutions website.',
    '',
    'CLIENT INFORMATION',
    '',
    `Full Name: ${safeName}`,
    `Email Address: ${submission.email}`,
    `Phone Number: ${optionalValue(submission.phone)}`,
    `Company Name: ${optionalValue(submission.company)}`,
    '',
    'PROJECT INFORMATION',
    '',
    `Service Required: ${optionalValue(submission.serviceRequired, 'Not selected')}`,
    `Project Budget: ${optionalValue(submission.budget)}`,
    `Project Description:`,
    submission.description,
    '',
    'SOURCE:',
    'LexionTech Solutions Website – Contact Page',
    '',
    'Please review this enquiry and contact the client.',
    '',
    'Regards,',
    'LexionTech Solutions',
    'Automated Website Notification System',
  ].join('\n')

  const details = [
    ['Full Name', safeName],
    ['Email Address', submission.email],
    ['Phone Number', optionalValue(submission.phone)],
    ['Company Name', optionalValue(submission.company)],
    ['Service Required', optionalValue(submission.serviceRequired, 'Not selected')],
    ['Project Budget', optionalValue(submission.budget)],
  ]

  const html = [
    '<p>Hello LexionTech Team,</p>',
    '<p>You have received a new project enquiry through the LexionTech Solutions website.</p>',
    '<h2>CLIENT INFORMATION</h2>',
    '<table>',
    ...details.slice(0, 4).map(([label, value]) => `<tr><th align="left">${label}</th><td>${escapeHtml(value)}</td></tr>`),
    '</table>',
    '<h2>PROJECT INFORMATION</h2>',
    '<table>',
    ...details.slice(4).map(([label, value]) => `<tr><th align="left">${label}</th><td>${escapeHtml(value)}</td></tr>`),
    '</table>',
    `<p><strong>Project Description:</strong><br>${descriptionHtml}</p>`,
    '<p><strong>SOURCE:</strong><br>LexionTech Solutions Website – Contact Page</p>',
    '<p>Please review this enquiry and contact the client.</p>',
    '<p>Regards,<br>LexionTech Solutions<br>Automated Website Notification System</p>',
  ].join('')

  return {
    from: { name: 'LexionTech Solutions Website', address: senderEmail },
    to: CONTACT_RECIPIENT,
    replyTo: submission.email,
    subject: `New Project Enquiry – ${safeName} | LexionTech Solutions`,
    text,
    html,
  }
}
