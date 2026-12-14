import { useEffect, useRef } from 'react'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js'

export default function CustomCursor() {
  const ringRef = useRef(null)
  const glowRef = useRef(null)
  const hoveredButtonRef = useRef(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!finePointer || reducedMotion) return undefined

    const ring = ringRef.current
    const glow = glowRef.current
    if (!ring || !glow) return undefined

    let frame = 0
    let targetX = -100
    let targetY = -100
    let x = targetX
    let y = targetY
    let glowX = targetX
    let glowY = targetY

    const onMove = (event) => {
      targetX = event.clientX
      targetY = event.clientY
      const target = event.target instanceof Element ? event.target : null
      const button = target?.closest('.btn-primary, .nav-cta')
      if (hoveredButtonRef.current && hoveredButtonRef.current !== button) {
        hoveredButtonRef.current.style.removeProperty('translate')
      }
      hoveredButtonRef.current = button
      if (button) {
        const rect = button.getBoundingClientRect()
        const dx = ((event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * 6
        const dy = ((event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * 5
        button.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`
      }
      const card = target?.closest('.glass')
      if (card) {
        const rect = card.getBoundingClientRect()
        card.style.setProperty('--mx', `${(event.clientX - rect.left).toFixed(1)}px`)
        card.style.setProperty('--my', `${(event.clientY - rect.top).toFixed(1)}px`)
      }
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const onOver = (event) => {
      const target = event.target instanceof Element ? event.target : null
      if (target?.closest('a, button, .glass')) ring.classList.add('active')
    }
    const onOut = (event) => {
      const target = event.target instanceof Element ? event.target : null
      const relatedTarget = event.relatedTarget instanceof Element ? event.relatedTarget : null
      const nextInteractive = relatedTarget?.closest('a, button, .glass')
      if (nextInteractive) ring.classList.add('active')
      else if (target?.closest('a, button, .glass')) ring.classList.remove('active')
      if (hoveredButtonRef.current && !hoveredButtonRef.current.contains(relatedTarget)) {
        hoveredButtonRef.current.style.removeProperty('translate')
        hoveredButtonRef.current = null
      }
    }
    function tick() {
      x += (targetX - x) * 0.16
      y += (targetY - y) * 0.16
      glowX += (targetX - glowX) * 0.075
      glowY += (targetY - glowY) * 0.075
      ring.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%)`
      glow.style.transform = `translate3d(${glowX.toFixed(1)}px,${glowY.toFixed(1)}px,0) translate(-50%,-50%)`
      if (Math.abs(targetX - x) > 0.2 || Math.abs(targetY - y) > 0.2) {
        frame = requestAnimationFrame(tick)
      } else {
        frame = 0
      }
    }
    const onVisibilityChange = () => {
      if (document.hidden && frame) {
        cancelAnimationFrame(frame)
        frame = 0
      } else if (document.hidden) {
        ring.classList.remove('active')
      }
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerover', onOver)
    document.addEventListener('pointerout', onOut)
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onOver)
      document.removeEventListener('pointerout', onOut)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      if (frame) cancelAnimationFrame(frame)
      if (hoveredButtonRef.current) hoveredButtonRef.current.style.removeProperty('translate')
    }
  }, [reducedMotion])

  return (
    <>
      <div className="cursor-glow" ref={glowRef} aria-hidden="true" />
      <div className="cursor-ring" ref={ringRef} aria-hidden="true" />
    </>
  )
}
