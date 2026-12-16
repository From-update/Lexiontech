import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import ServicesOrbitalScene from './ServicesOrbitalScene.jsx'
import { SERVICE_ICONS } from '../data/siteData.js'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js'

const TAU = Math.PI * 2
const deg = (value) => (value * Math.PI) / 180

// Even 30-degree angular distribution around a single wide 3D tilted ellipse
// guarantees zero card-to-card overlap across full 360-degree rotation.
const ORBIT_ORDER = [
  'ai-solutions',             // 315 deg (upper-right)
  'software-development',     // 345 deg (mid-upper-right)
  'data-management',          // 15 deg (mid-lower-right)
  'backup-disaster-recovery', // 45 deg (lower-right)
  'digital-marketing',        // 75 deg (front lower-right)
  'it-consulting',            // 105 deg (front lower-left)
  'mobile-app-development',   // 135 deg (lower-left)
  'cybersecurity',            // 165 deg (mid-lower-left)
  'erp-crm-development',      // 195 deg (mid-upper-left)
  'cloud-hosting',            // 225 deg (upper-left)
  'saas-products',            // 255 deg (upper-crown-left)
  'web-hosting',              // 285 deg (upper-crown-right)
]

const START_ANGLE = deg(-45)
const ORBIT_SLOTS = Object.fromEntries(
  ORBIT_ORDER.map((id, index) => [
    id,
    {
      angle: START_ANGLE + (index * TAU) / ORBIT_ORDER.length,
      bobPhase: index * 0.85,
      bobSpeed: 1.04 + (index % 4) * 0.11,
      radialBias: index % 2 === 0 ? 1.03 : 0.96,
    },
  ]),
)

const AMBIENT_STARS = Array.from({ length: 36 }, (_, index) => ({
  xFrac: ((index * 37 + 11) % 97) / 97,
  yFrac: ((index * 53 + 19) % 91) / 91,
  size: 1 + (index % 3) * 0.65,
  phase: index * 0.72,
  drift: 0.45 + (index % 4) * 0.22,
}))

export default function ServicesEcosystem({ services, activeId, onSelectService }) {
  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const cardRefs = useRef({})
  const hoverStateRef = useRef({ hoveredId: null, speedMultiplier: 1 })
  const [hoveredId, setHoveredId] = useState(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    hoverStateRef.current.hoveredId = hoveredId
  }, [hoveredId])

  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!stage || !canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    let width = 0
    let height = 0
    let dpr = 1
    let mobile = window.matchMedia('(max-width: 760px)').matches
    let frame = 0
    let visible = true
    let running = false
    let orbitAngle = 0
    let lastTime = 0
    let targetPx = 0
    let targetPy = 0
    let px = 0
    let py = 0

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches

    const resize = () => {
      const rect = stage.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      mobile = window.matchMedia('(max-width: 760px)').matches
      width = rect.width
      height = rect.height
      dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.35 : 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      renderFrame(performance.now(), true)
    }

    const computeMetrics = () => {
      const tablet = width < 1040
      const cardHalfW = tablet ? 68 : 84
      const rx = Math.min(516, Math.max(295, width * 0.5 - cardHalfW - 14))
      const ry = tablet ? 170 : 182
      const cx = width * 0.5
      const cy = height * 0.49
      return { tablet, rx, ry, cx, cy }
    }

    const drawBackdrop = (elapsed, metrics) => {
      ctx.clearRect(0, 0, width, height)
      const { rx, ry, cx, cy } = metrics

      // 1. Ambient drifting particles
      ctx.save()
      AMBIENT_STARS.forEach((star) => {
        const sx = (star.xFrac * width + Math.sin(elapsed * 0.24 + star.phase) * 9) % width
        const sy = (star.yFrac * height + Math.cos(elapsed * 0.22 + star.phase) * 7) % height
        const alpha = 0.22 + (Math.sin(elapsed * star.drift + star.phase) + 1) * 0.24
        ctx.fillStyle = star.phase % 2 > 1
          ? `rgba(240, 146, 255, ${alpha.toFixed(3)})`
          : `rgba(202, 165, 255, ${alpha.toFixed(3)})`
        ctx.beginPath()
        ctx.arc(sx, sy, star.size, 0, TAU)
        ctx.fill()
      })
      ctx.restore()

      // 2. Dotted particle wave hills rising cleanly along lower left & right horizon
      ctx.save()
      const cols = mobile ? 36 : 74
      const rows = 10
      const baseWaveY = height - (mobile ? 26 : 36)
      for (let r = 0; r < rows; r += 1) {
        const depthT = r / (rows - 1)
        const perspectiveY = baseWaveY - depthT * (mobile ? 56 : 96)
        const rowAlpha = (1 - depthT) * 0.54 + 0.1
        for (let c = 0; c <= cols; c += 1) {
          const u = c / cols
          const edgeMask = Math.pow(Math.abs(u - 0.5) * 2, 1.25)
          if (edgeMask < 0.22) continue
          const wx = u * width
          const hill = Math.sin(u * Math.PI * 3.1 + r * 0.45 + elapsed * 0.35) * (mobile ? 22 : 40) * edgeMask
          const secondary = Math.cos(u * Math.PI * 5.2 - r * 0.35 + elapsed * 0.25) * 12 * edgeMask
          const wy = perspectiveY - hill - secondary
          const dotAlpha = rowAlpha * Math.min(1, (edgeMask - 0.22) * 1.65)
          ctx.fillStyle = (c + r) % 3 === 0
            ? `rgba(242, 122, 255, ${dotAlpha.toFixed(3)})`
            : `rgba(170, 82, 255, ${dotAlpha.toFixed(3)})`
          ctx.beginPath()
          ctx.arc(wx, wy, 1.25 + (1 - depthT) * 0.9, 0, TAU)
          ctx.fill()
        }
      }
      ctx.restore()

      // 3. Concentric glowing holographic pedestal floor rings beneath the sphere
      const pedY = mobile ? (width < 560 ? 196 : 222) : cy + (metrics.tablet ? 112 : 126)
      ctx.save()
      const pedGlow = ctx.createRadialGradient(cx, pedY, 4, cx, pedY, mobile ? 140 : 215)
      pedGlow.addColorStop(0, 'rgba(235, 95, 255, 0.48)')
      pedGlow.addColorStop(0.42, 'rgba(155, 42, 224, 0.22)')
      pedGlow.addColorStop(1, 'rgba(100, 25, 160, 0)')
      ctx.fillStyle = pedGlow
      ctx.beginPath()
      ctx.ellipse(cx, pedY, mobile ? 145 : 220, mobile ? 26 : 36, 0, 0, TAU)
      ctx.fill()

      const pedRadii = mobile ? [54, 84, 114] : [66, 104, 146, 192]
      pedRadii.forEach((radius, idx) => {
        ctx.strokeStyle = idx === 0
          ? 'rgba(246, 155, 255, 0.72)'
          : `rgba(196, 86, 255, ${(0.38 - idx * 0.07).toFixed(2)})`
        ctx.lineWidth = idx === 0 ? 1.6 : 1
        ctx.setLineDash(idx % 2 === 1 ? [3, 5] : [])
        ctx.beginPath()
        ctx.ellipse(cx, pedY, radius, radius * 0.2, 0, 0, TAU)
        ctx.stroke()
      })
      ctx.setLineDash([])
      ctx.restore()

      if (mobile) return

      // 4. Synchronized glowing elliptical orbital light tracks & sweeping comet trails
      const drawOrbitEllipse = (ellipseRx, ellipseRy, strokeAlpha, trailSpeed, trailCount, reverse = false) => {
        const oy = cy + py * 6
        const ox = cx + px * 8
        ctx.save()
        const ringGrad = ctx.createLinearGradient(ox - ellipseRx, oy, ox + ellipseRx, oy)
        ringGrad.addColorStop(0, `rgba(179, 76, 255, ${(strokeAlpha * 0.45).toFixed(3)})`)
        ringGrad.addColorStop(0.25, `rgba(232, 102, 255, ${strokeAlpha.toFixed(3)})`)
        ringGrad.addColorStop(0.5, `rgba(150, 88, 255, ${(strokeAlpha * 0.5).toFixed(3)})`)
        ringGrad.addColorStop(0.75, `rgba(238, 115, 255, ${strokeAlpha.toFixed(3)})`)
        ringGrad.addColorStop(1, `rgba(179, 76, 255, ${(strokeAlpha * 0.45).toFixed(3)})`)

        ctx.strokeStyle = ringGrad
        ctx.lineWidth = 1.25
        ctx.shadowColor = 'rgba(217, 79, 217, 0.55)'
        ctx.shadowBlur = 10
        ctx.beginPath()
        ctx.ellipse(ox, oy, ellipseRx, ellipseRy, 0, 0, TAU)
        ctx.stroke()

        for (let t = 0; t < trailCount; t += 1) {
          const dir = reverse ? -1 : 1
          const headAngle = orbitAngle * trailSpeed * dir + (t * TAU) / trailCount
          const tailLen = 0.42
          const steps = 14
          for (let s = 0; s < steps; s += 1) {
            const frac = s / steps
            const a0 = headAngle - dir * tailLen * frac
            const a1 = headAngle - dir * tailLen * ((s + 1) / steps)
            const x0 = ox + Math.cos(a0) * ellipseRx
            const y0 = oy + Math.sin(a0) * ellipseRy
            const x1 = ox + Math.cos(a1) * ellipseRx
            const y1 = oy + Math.sin(a1) * ellipseRy
            ctx.strokeStyle = `rgba(244, 152, 255, ${((1 - frac) * 0.65).toFixed(3)})`
            ctx.lineWidth = (1 - frac) * 2.4 + 0.4
            ctx.beginPath()
            ctx.moveTo(x0, y0)
            ctx.lineTo(x1, y1)
            ctx.stroke()
          }
          const hx = ox + Math.cos(headAngle) * ellipseRx
          const hy = oy + Math.sin(headAngle) * ellipseRy
          const headGlow = ctx.createRadialGradient(hx, hy, 0.5, hx, hy, 9)
          headGlow.addColorStop(0, 'rgba(255, 240, 255, 0.95)')
          headGlow.addColorStop(0.4, 'rgba(232, 92, 255, 0.7)')
          headGlow.addColorStop(1, 'rgba(171, 44, 179, 0)')
          ctx.fillStyle = headGlow
          ctx.beginPath()
          ctx.arc(hx, hy, 9, 0, TAU)
          ctx.fill()
        }
        ctx.restore()
      }

      drawOrbitEllipse(rx * 1.01, ry * 0.96, 0.36, 1.45, 3, false)
      drawOrbitEllipse(rx * 0.72, ry * 0.66, 0.25, 1.95, 2, true)
    }

    const updateCards = (elapsed, metrics) => {
      if (mobile) {
        services.forEach((service) => {
          const node = cardRefs.current[service.id]
          if (!node) return
          node.style.transform = ''
          node.style.opacity = ''
          node.style.zIndex = ''
          node.style.filter = ''
        })
        return
      }

      const { rx, ry, cx, cy } = metrics
      const activeHover = hoverStateRef.current.hoveredId

      services.forEach((service) => {
        const node = cardRefs.current[service.id]
        if (!node) return
        const slot = ORBIT_SLOTS[service.id] || { angle: 0, bobPhase: 0, bobSpeed: 1, radialBias: 1 }

        const angle = slot.angle + orbitAngle
        const cosA = Math.cos(angle)
        const sinA = Math.sin(angle)
        const isHovered = activeHover === service.id

        const radiusX = rx * slot.radialBias
        const radiusY = ry * (0.98 + (slot.radialBias - 1) * 0.5)
        const bobY = reducedMotion ? 0 : Math.sin(elapsed * slot.bobSpeed + slot.bobPhase) * 6
        const parallaxMul = 13
        const x = cx + cosA * radiusX + px * parallaxMul * (0.65 + sinA * 0.25)
        const y = cy + sinA * radiusY + bobY + py * 10

        const yaw = -cosA * 18 + px * 4
        const pitch = sinA * 5 - py * 2.5
        const depthNorm = (sinA + 1) * 0.5
        const baseScale = 0.88 + depthNorm * 0.14
        const hoverScale = isHovered ? 1.1 : 1
        const scale = baseScale * hoverScale
        const popZ = isHovered ? 46 : Math.round(sinA * 22)

        const opacity = isHovered ? 1 : 0.8 + depthNorm * 0.2
        const zIndex = isHovered ? 65 : sinA >= 0 ? 30 + Math.round(depthNorm * 14) : 12 + Math.round(depthNorm * 8)

        node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${popZ}px) translate(-50%, -50%) perspective(980px) rotateY(${yaw.toFixed(1)}deg) rotateX(${pitch.toFixed(1)}deg) scale(${scale.toFixed(3)})`
        node.style.opacity = opacity.toFixed(3)
        node.style.zIndex = String(zIndex)
        node.style.filter = isHovered ? 'brightness(1.16)' : ''
      })
    }

    function renderFrame(now, isStatic = false) {
      if (!width || !height) return
      const delta = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0
      lastTime = now
      const elapsed = isStatic && reducedMotion ? 0 : now * 0.001

      const targetSpeed = hoverStateRef.current.hoveredId ? 0.05 : 1
      hoverStateRef.current.speedMultiplier += (targetSpeed - hoverStateRef.current.speedMultiplier) * 0.08
      px += (targetPx - px) * 0.06
      py += (targetPy - py) * 0.06

      if (!isStatic && !reducedMotion && !mobile) {
        orbitAngle = (orbitAngle + delta * 0.058 * hoverStateRef.current.speedMultiplier) % TAU
      }

      const metrics = computeMetrics()
      drawBackdrop(elapsed, metrics)
      updateCards(elapsed, metrics)
    }

    const tick = (now) => {
      if (!running) return
      renderFrame(now, false)
      frame = window.requestAnimationFrame(tick)
    }

    const syncRunning = () => {
      const shouldRun = !reducedMotion && visible && !document.hidden
      if (shouldRun && !running) {
        running = true
        lastTime = performance.now()
        frame = window.requestAnimationFrame(tick)
      } else if (!shouldRun && running) {
        running = false
        if (frame) window.cancelAnimationFrame(frame)
        frame = 0
        renderFrame(performance.now(), true)
      }
    }

    const onPointerMove = (event) => {
      const rect = stage.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      targetPx = ((event.clientX - rect.left) / rect.width - 0.5) * 2
      targetPy = ((event.clientY - rect.top) / rect.height - 0.5) * 2
    }

    const resetPointer = () => {
      targetPx = 0
      targetPy = 0
    }

    const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize)
    resizeObserver?.observe(stage)

    const intersectionObserver = typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        syncRunning()
      }, { threshold: 0.04 })
    intersectionObserver?.observe(stage)

    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', syncRunning)
    if (!reducedMotion && finePointer) {
      stage.addEventListener('pointermove', onPointerMove, { passive: true })
      stage.addEventListener('pointerleave', resetPointer)
    }

    resize()
    syncRunning()

    return () => {
      running = false
      if (frame) window.cancelAnimationFrame(frame)
      resizeObserver?.disconnect()
      intersectionObserver?.disconnect()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', syncRunning)
      if (!reducedMotion && finePointer) {
        stage.removeEventListener('pointermove', onPointerMove)
        stage.removeEventListener('pointerleave', resetPointer)
      }
    }
  }, [reducedMotion, services])

  return (
    <div className="services-ecosystem-stage" ref={stageRef}>
      <canvas className="services-ecosystem-backdrop" ref={canvasRef} aria-hidden="true" />

      <div className="services-ecosystem-center">
        <ServicesOrbitalScene />
      </div>

      <div className="services-orbit-cards" role="list" aria-label="12 LexionTech digital services orbiting the ecosystem core">
        {services.map((service, index) => {
          const isHovered = hoveredId === service.id
          const isSelected = activeId === service.id
          return (
            <button
              type="button"
              role="listitem"
              key={service.id}
              ref={(element) => { cardRefs.current[service.id] = element }}
              className={`services-orbit-card${isHovered ? ' is-hovered' : ''}${isSelected ? ' is-selected' : ''}`}
              aria-label={`View details for ${service.title}`}
              aria-haspopup="dialog"
              aria-expanded={isSelected}
              onPointerEnter={() => setHoveredId(service.id)}
              onPointerLeave={() => setHoveredId((current) => (current === service.id ? null : current))}
              onFocus={() => setHoveredId(service.id)}
              onBlur={() => setHoveredId((current) => (current === service.id ? null : current))}
              onClick={() => onSelectService(service.id)}
            >
              <motion.span
                className="services-orbit-card-surface"
                initial={reducedMotion ? false : { opacity: 0, scale: 0.86 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: reducedMotion ? 0 : 0.48, delay: reducedMotion ? 0 : 0.035 * index, ease: 'easeOut' }}
              >
                <span className="services-orbit-card-glow" aria-hidden="true" />
                <span className="services-orbit-card-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    <g dangerouslySetInnerHTML={{ __html: SERVICE_ICONS[service.id] || '' }} />
                  </svg>
                </span>
                <span className="services-orbit-card-title">{service.title}</span>
                <span className="services-orbit-card-arrow" aria-hidden="true">→</span>
              </motion.span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
