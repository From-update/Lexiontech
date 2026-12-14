import { useEffect, useRef, useState } from 'react'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js'

export default function EntryPortal({ onEnter, onComplete }) {
  const portalRef = useRef(null)
  const stageRef = useRef(null)
  const logoRef = useRef(null)
  const isEnteringRef = useRef(false)
  const [entering, setEntering] = useState(false)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (reducedMotion) {
      onComplete()
      return undefined
    }

    document.body.classList.add('portal-locked')
    return () => document.body.classList.remove('portal-locked')
  }, [onComplete, reducedMotion])

  useEffect(() => {
    if (reducedMotion) return undefined
    const portal = portalRef.current
    const stage = stageRef.current
    const logo = logoRef.current
    let timer

    const enter = (event) => {
      if (event?.type === 'wheel' && Math.abs(event.deltaY) <= 4) return
      if (isEnteringRef.current) return
      event?.preventDefault()
      isEnteringRef.current = true
      const stageRect = stage.getBoundingClientRect()
      const logoRect = logo.getBoundingClientRect()
      const originX = ((logoRect.left + logoRect.width / 2 - stageRect.left) / stageRect.width) * 100
      const originY = ((logoRect.top + logoRect.height / 2 - stageRect.top) / stageRect.height) * 100
      stage.style.transformOrigin = `${originX}% ${originY}%`
      setEntering(true)
      onEnter()
      timer = window.setTimeout(onComplete, 1100)
    }
    const onKeyDown = (event) => {
      if (['Enter', ' ', 'ArrowDown'].includes(event.key)) enter(event)
    }

    portal.addEventListener('click', enter)
    portal.addEventListener('wheel', enter, { passive: false })
    portal.addEventListener('touchmove', enter, { passive: false })
    window.addEventListener('keydown', onKeyDown)
    return () => {
      portal.removeEventListener('click', enter)
      portal.removeEventListener('wheel', enter)
      portal.removeEventListener('touchmove', enter)
      window.removeEventListener('keydown', onKeyDown)
      window.clearTimeout(timer)
    }
  }, [onComplete, onEnter, reducedMotion])

  if (reducedMotion) return null

  return (
    <div
      className={`entry-portal${entering ? ' entering' : ''}`}
      ref={portalRef}
      role="button"
      tabIndex={0}
      aria-label="Enter LexionTech"
    >
      <div className="entry-portal-stage" ref={stageRef}>
        <p className="eyebrow">BRANDING &nbsp;·&nbsp; MARKETING &nbsp;·&nbsp; GROWING</p>
        <h1 className="entry-headline">
          <img src="/assets/logo-wordmark.png" alt="LexionTech" ref={logoRef} />
        </h1>
        <p className="entry-hint">Click or scroll to enter</p>
      </div>
    </div>
  )
}
