import { useEffect, useRef } from 'react'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js'
import './HelixSpiral.css'

const TAU = Math.PI * 2
const MOBILE_BREAKPOINT = 768
const MAX_RUNG_COUNT = 100
const PARTICLE_COUNT = 20
const FRAME_INTERVAL = 1000 / 30

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function makeParticles(width, height) {
  return Array.from({ length: PARTICLE_COUNT }, (_, index) => ({
    x: ((index * 47 + 13) % 97) / 97 * width,
    y: ((index * 67 + 29) % 93) / 93 * height,
    size: 0.6 + (index % 4) * 0.22,
    phase: index * 0.73,
    drift: 2 + (index % 3),
  }))
}

export default function HelixSpiral({
  rungs = 36,
  turns = 2.5,
  speed = 1,
  colorA = '#c026d3',
  colorB = '#8b7cf6',
  tilt = -4,
  className = '',
}) {
  const canvasRef = useRef(null)
  const prefersReducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return undefined

    const maxRungs = clamp(Math.floor(Number(rungs) || 36), 4, MAX_RUNG_COUNT)
    const turnCount = clamp(Number(turns) || 2.5, 0.5, 6)
    const rotationSpeed = Number.isFinite(Number(speed)) ? Number(speed) : 1
    const tiltRadians = (Number(tilt) || 0) * Math.PI / 180
    let mobile = window.innerWidth < MOBILE_BREAKPOINT
    let rungCount = mobile ? Math.min(maxRungs, 22) : maxRungs
    let width = 0
    let height = 0
    let particles = []
    let frameId = 0
    let running = false
    let inView = false
    let tabVisible = document.visibilityState === 'visible'
    let pointerTargetX = 0
    let pointerTargetY = 0
    let pointerX = 0
    let pointerY = 0
    let rotation = 0
    let lastTimestamp = 0
    let lastRenderTimestamp = 0
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)

    const resizeCanvas = () => {
      const bounds = canvas.getBoundingClientRect()
      if (!bounds.width || !bounds.height) return
      width = bounds.width
      height = bounds.height
      mobile = window.innerWidth < MOBILE_BREAKPOINT
      rungCount = mobile ? Math.min(maxRungs, 22) : maxRungs
      canvas.width = Math.round(width * pixelRatio)
      canvas.height = Math.round(height * pixelRatio)
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
      particles = makeParticles(width, height)
      if (prefersReducedMotion) drawFrame(0, true)
    }

    const project = (x, y, z, centerX, centerY, radius) => {
      const cameraDistance = radius * 5.2
      const perspective = cameraDistance / (cameraDistance - z)
      const rotatedX = x * Math.cos(tiltRadians) - y * Math.sin(tiltRadians)
      const rotatedY = x * Math.sin(tiltRadians) + y * Math.cos(tiltRadians)
      return {
        x: centerX + rotatedX * perspective,
        y: centerY + rotatedY * perspective,
        z,
        perspective,
      }
    }

    const drawAura = (centerX, centerY) => {
      const glowRadius = Math.max(width, height) * 0.53
      const glow = context.createRadialGradient(centerX, centerY, 0, centerX, centerY, glowRadius)
      glow.addColorStop(0, 'rgba(168,85,247,0.18)')
      glow.addColorStop(0.52, 'rgba(139,92,246,0.07)')
      glow.addColorStop(1, 'rgba(139,92,246,0)')
      context.fillStyle = glow
      context.fillRect(0, 0, width, height)
    }

    const drawParticles = (time) => {
      context.save()
      context.globalCompositeOperation = 'lighter'
      particles.forEach((particle) => {
        const x = (particle.x + time * particle.drift * 0.006) % width
        const y = particle.y + Math.sin(time * 0.0004 + particle.phase) * 4
        context.globalAlpha = 0.16 + (Math.sin(time * 0.001 + particle.phase) + 1) * 0.06
        context.fillStyle = '#d8b4fe'
        context.shadowColor = '#c026d3'
        context.shadowBlur = 7
        context.beginPath()
        context.arc(x, y, particle.size, 0, TAU)
        context.fill()
      })
      context.restore()
    }

    const drawSphere = (point, color, size, alpha) => {
      const radius = size * point.perspective
      const gradient = context.createRadialGradient(
        point.x - radius * 0.32,
        point.y - radius * 0.35,
        radius * 0.08,
        point.x,
        point.y,
        radius * 1.65,
      )
      gradient.addColorStop(0, '#fff')
      gradient.addColorStop(0.2, color)
      gradient.addColorStop(0.62, color)
      gradient.addColorStop(1, 'rgba(192,38,211,0)')
      context.save()
      context.globalAlpha = alpha
      context.globalCompositeOperation = 'lighter'
      context.fillStyle = gradient
      context.shadowColor = color
      context.shadowBlur = radius * 3.2
      context.beginPath()
      context.arc(point.x, point.y, radius * 1.65, 0, TAU)
      context.fill()
      context.restore()
    }

    function drawFrame(timestamp, isStatic = false) {
      if (!width || !height) return
      const time = isStatic ? 0 : timestamp
      const delta = lastTimestamp ? Math.min((timestamp - lastTimestamp) / 1000, 0.05) : 0
      lastTimestamp = isStatic ? 0 : timestamp
      if (!isStatic) rotation = (rotation + delta * (TAU / 14) * rotationSpeed) % TAU

      context.clearRect(0, 0, width, height)
      pointerX += (pointerTargetX - pointerX) * 0.055
      pointerY += (pointerTargetY - pointerY) * 0.055
      const centerX = width * 0.5 + pointerX
      const centerY = height * 0.5 + pointerY + Math.sin(time * 0.001) * 6
      const axisLength = width * 0.86
      const radius = Math.min(height * 0.25, 54)

      drawAura(centerX, centerY)
      drawParticles(time)

      const strandA = []
      const strandB = []
      const drawables = []
      for (let index = 0; index < rungCount; index += 1) {
        const progress = index / (rungCount - 1)
        const angle = progress * turnCount * TAU + rotation
        const x = (progress - 0.5) * axisLength
        const pointA = project(x, Math.sin(angle) * radius, Math.cos(angle) * radius, centerX, centerY, radius)
        const pointB = project(x, Math.sin(angle + Math.PI) * radius, Math.cos(angle + Math.PI) * radius, centerX, centerY, radius)
        strandA.push(pointA)
        strandB.push(pointB)

        drawables.push({
          kind: 'rung',
          first: pointA,
          second: pointB,
          depth: pointA.z,
          gradient: true,
        })
        drawables.push({ kind: 'node', point: pointA, depth: pointA.z, color: colorA })
        drawables.push({ kind: 'node', point: pointB, depth: pointB.z, color: colorB })
      }

      const addStrandSegments = (points, color) => {
        for (let index = 1; index < points.length; index += 1) {
          const first = points[index - 1]
          const second = points[index]
          drawables.push({
            kind: 'strand',
            first,
            second,
            color,
            depth: (first.z + second.z) * 0.5,
          })
        }
      }
      addStrandSegments(strandA, colorA)
      addStrandSegments(strandB, colorB)

      drawables.sort((first, second) => first.depth - second.depth)
      drawables.forEach((item) => {
        const front = item.depth >= 0
        const alpha = front ? 1 : 0.35
        const scale = front ? 1 : 0.55
        context.save()
        context.globalCompositeOperation = 'lighter'

        if (item.kind === 'node') {
          drawSphere(item.point, item.color, 4.3 * scale, alpha)
        } else if (item.kind === 'rung') {
          const gradient = context.createLinearGradient(item.first.x, item.first.y, item.second.x, item.second.y)
          gradient.addColorStop(0, colorA)
          gradient.addColorStop(1, colorB)
          context.globalAlpha = alpha * 0.6
          context.strokeStyle = gradient
          context.lineWidth = 1.5 * scale
          context.shadowColor = colorA
          context.shadowBlur = front ? 8 : 3
          context.beginPath()
          context.moveTo(item.first.x, item.first.y)
          context.lineTo(item.second.x, item.second.y)
          context.stroke()
        } else {
          context.globalAlpha = alpha * 0.62
          context.strokeStyle = item.color
          context.lineWidth = (front ? 5 : 3.4) * scale
          context.lineCap = 'round'
          context.shadowColor = item.color
          context.shadowBlur = front ? 13 : 4
          context.beginPath()
          context.moveTo(item.first.x, item.first.y)
          context.lineTo(item.second.x, item.second.y)
          context.stroke()
        }
        context.restore()
      })
    }

    const animate = (timestamp) => {
      if (!running) return
      if (timestamp - lastRenderTimestamp >= FRAME_INTERVAL) {
        drawFrame(timestamp)
        lastRenderTimestamp = timestamp
      }
      frameId = requestAnimationFrame(animate)
    }
    const startAnimation = () => {
      if (prefersReducedMotion || !inView || !tabVisible || running) return
      running = true
      lastRenderTimestamp = 0
      frameId = requestAnimationFrame(animate)
    }
    const stopAnimation = () => {
      running = false
      if (frameId) cancelAnimationFrame(frameId)
      frameId = 0
    }
    const onVisibilityChange = () => {
      tabVisible = document.visibilityState === 'visible'
      if (tabVisible) startAnimation()
      else stopAnimation()
    }
    const onPointerMove = (event) => {
      if (mobile) return
      const bounds = canvas.getBoundingClientRect()
      if (
        event.clientX < bounds.left || event.clientX > bounds.right
        || event.clientY < bounds.top || event.clientY > bounds.bottom
      ) {
        pointerTargetX = 0
        pointerTargetY = 0
        return
      }
      pointerTargetX = clamp((event.clientX - (bounds.left + bounds.width / 2)) * 0.025, -10, 10)
      pointerTargetY = clamp((event.clientY - (bounds.top + bounds.height / 2)) * 0.025, -10, 10)
    }
    const resetPointer = () => {
      pointerTargetX = 0
      pointerTargetY = 0
    }

    const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resizeCanvas)
    const onWindowResize = () => resizeCanvas()
    resizeObserver?.observe(canvas)
    if (!resizeObserver) window.addEventListener('resize', onWindowResize)
    resizeCanvas()

    const intersectionObserver = typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting
        if (inView) startAnimation()
        else stopAnimation()
      })
    if (intersectionObserver) intersectionObserver.observe(canvas)
    else inView = true
    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('blur', resetPointer)

    if (prefersReducedMotion) drawFrame(0, true)
    else startAnimation()

    return () => {
      stopAnimation()
      resizeObserver?.disconnect()
      intersectionObserver?.disconnect()
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('blur', resetPointer)
      window.removeEventListener('resize', onWindowResize)
    }
  }, [rungs, turns, speed, colorA, colorB, tilt, prefersReducedMotion])

  return <canvas className={`helix-spiral ${className}`.trim()} ref={canvasRef} aria-hidden="true" />
}
