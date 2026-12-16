import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { SERVICE_ICONS } from '../data/siteData.js'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js'

function DetailSection({ title, items, type = 'list' }) {
  if (!Array.isArray(items) || !items.length) return null
  const List = type === 'process' ? 'ol' : 'ul'

  return (
    <section className={`service-modal-group service-modal-${type}`}>
      <h3>{title}</h3>
      {type === 'stack' ? (
        <div className="service-modal-tech-list">
          {items.map((item) => (
            <span className="service-modal-tech-badge" key={item}>
              {item}
            </span>
          ))}
        </div>
      ) : (
        <List>
          {items.map((item, index) => (
            <li key={`${index}-${item}`}>{item}</li>
          ))}
        </List>
      )}
    </section>
  )
}

export default function ServiceDetailModal({ service, onClose }) {
  const closeButtonRef = useRef(null)
  const previousFocusRef = useRef(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (!service) return undefined

    previousFocusRef.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus({ preventScroll: true })
    }, 20)

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      const returnTarget = previousFocusRef.current
      if (returnTarget && document.contains(returnTarget)) {
        returnTarget.focus({ preventScroll: true })
      }
    }
  }, [service, onClose])

  const modalTree = (
    <AnimatePresence>
      {service && (
        <motion.div
          className="service-modal-backdrop"
          key={service.id}
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.24, ease: 'easeOut' }}
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose()
          }}
        >
          <motion.div
            className="service-modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-modal-title"
            data-lenis-prevent
            initial={reducedMotion ? false : { opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="service-modal-glow" aria-hidden="true" />

            <header className="service-modal-header">
              <div className="service-modal-heading-wrap">
                <span className="service-modal-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    <g dangerouslySetInnerHTML={{ __html: SERVICE_ICONS[service.id] || '' }} />
                  </svg>
                </span>
                <div>
                  <p className="service-modal-eyebrow">
                    <span className="service-modal-code">{service.code}</span>
                    <span>{service.short}</span>
                  </p>
                  <h2 id="service-modal-title">{service.title}</h2>
                </div>
              </div>

              <button
                type="button"
                ref={closeButtonRef}
                className="service-modal-close"
                aria-label={`Close ${service.title} details`}
                onClick={onClose}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </header>

            <div className="service-modal-body" data-lenis-prevent>
              <div className="service-modal-overview">
                <p className="service-modal-section-label">SERVICE OVERVIEW</p>
                <p>{service.summary}</p>
              </div>

              <div className="service-modal-grid">
                <DetailSection title="Challenges we solve" items={service.problems} />
                <DetailSection title="Features & deliverables" items={service.features} />
                <DetailSection title="Our process" items={service.process} type="process" />
                <DetailSection title="Technologies used" items={service.stack} type="stack" />
              </div>
            </div>

            <footer className="service-modal-footer">
              <span className="service-modal-brand-tag">LEXIONTECH / {service.code}</span>
              <button type="button" className="service-modal-done-btn" onClick={onClose}>
                Close
              </button>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )

  return typeof document === 'undefined' ? null : createPortal(modalTree, document.body)
}
