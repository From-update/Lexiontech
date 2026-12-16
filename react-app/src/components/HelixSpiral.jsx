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

function hexToRgba(hex, alpha) {
  const clean = String(hex || '').replace('#', '')
  if (clean.length !== 6) return `rgba(192, 38, 211, ${alpha})`
  const r = Number.parseInt(clean.slice(0, 2), 16)
  const g = Number.parseInt(clean.slice(2, 4), 16)
  const b = Number.parseInt(clean.slice(4, 6), 16)
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return `rgba(192, 38, 211, ${alpha})`
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function blendHex(hexA, hexB) {
  const parse = (hex) => {
    const clean = String(hex || '').replace('#', '')
    if (clean.length !== 6) return [192, 38, 211]
    return [
      Number.parseInt(clean.slice(0, 2), 16) || 0,
      Number.parseInt(clean.slice(2, 4), 16) || 0,
      Number.parseInt(clean.slice(4, 6), 16) || 0,
    ]
  }
  const a = parse(hexA)
  const b = parse(hexB)
  return `rgb(${Math.round((a[0] + b[0]) * 0.5)}, ${Math.round((a[1] + b[1]) * 0.5)}, ${Math.round((a[2] + b[2]) * 0.5)})`
}

function createNodeSprite(color) {
  const size = 64
  const sprite = document.createElement('canvas')
  sprite.width = size
  sprite.height = size
  const ctx = sprite.getContext('2d')
  if (!ctx) return sprite
  const center = size * 0.5
  const gradient = ctx.createRadialGradient(
    center - size * 0.08,
    center - size * 0.09,
    size * 0.02,
    center,
    center,
    center,
  )
  gradient.addColorStop(0, '#ffffff')
  gradient.addColorStop(0.16, color)
  gradient.addColorStop(0.42, hexToRgba(color, 0.52))
  gradient.addColorStop(0.75, hexToRgba(color, 0.14))
  gradient.addColorStop(1, hexToRgba(color, 0))
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
  return sprite
}

function createDustSprite() {
  const size = 24
  const sprite = document.createElement('canvas')
  sprite.width = size
  sprite.height = size
  const ctx = sprite.getContext('2d')
  if (!ctx) return sprite
  const half = size * 0.5
  const gradient = ctx.createRadialGradient(half, half, 0.5, half, half, half)
  gradient.addColorStop(0, '#ffffff')
  gradient.addColorStop(0.3, '#d8b4fe')
  gradient.addColorStop(0.65, 'rgba(192, 38, 211, 0.35)')
  gradient.addColorStop(1, 'rgba(192, 38, 211, 0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
  return sprite
}

function makeParticles(width, height) {
  return Array.from({ length: PARTICLE_COUNT }, (_, index) => ({
    x: ((index * 47 + 13) % 97) / 97 * width,
    y: ((index * 67 + 29) % 93) / 93 * height,
    size: (0.6 + (index % 4) * 0.22) * 5.2,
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
    const cosTilt = Math.cos(tiltRadians)
    const sinTilt = Math.sin(tiltRadians)

    // Pre-bake radial glow sprites & aura canvas once instead of allocating
    // ~108 gradient objects + ~198 shadowBlur passes per animation frame.
    const spriteA = createNodeSprite(colorA)
    const spriteB = createNodeSprite(colorB)
    const dustSprite = createDustSprite()
    const rungColor = blendHex(colorA, colorB)
    const auraCanvas = document.createElement('canvas')
    const auraCtx = auraCanvas.getContext('2d')

    let mobile = window.innerWidth < MOBILE_BREAKPOINT
    let rungCount = mobile ? Math.min(maxRungs, 22) : maxRungs
    let width = 0
    let height = 0
    let cachedRect = null
    let rectDirty = true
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
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5)

    const bakeAura = () => {
      if (!auraCtx || !width || !height) return
      const auraSize = Math.ceil(Math.max(width, height) * 1.1)
      auraCanvas.width = auraSize
      auraCanvas.height = auraSize
      const half = auraSize * 0.5
      const glow = auraCtx.createRadialGradient(half, half, 0, half, half, half * 0.96)
      glow.addColorStop(0, 'rgba(168, 85, 247, 0.2)')
      glow.addColorStop(0.52, 'rgba(139, 92, 246, 0.08)')
      glow.addColorStop(1, 'rgba(139, 92, 246, 0)')
      auraCtx.clearRect(0, 0, auraSize, auraSize)
      auraCtx.fillStyle = glow
      auraCtx.fillRect(0, 0, auraSize, auraSize)
    }

    const markRectDirty = () => {
      rectDirty = true
    }

    const resizeCanvas = () => {
      const bounds = canvas.getBoundingClientRect()
      cachedRect = bounds
      rectDirty = false
      if (!bounds.width || !bounds.height) return
      width = bounds.width
      height = bounds.height
      mobile = window.innerWidth < MOBILE_BREAKPOINT
      rungCount = mobile ? Math.min(maxRungs, 22) : maxRungs
      canvas.width = Math.round(width * pixelRatio)
      canvas.height = Math.round(height * pixelRatio)
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
      particles = makeParticles(width, height)
      bakeAura()
      if (prefersReducedMotion) drawFrame(0, true)
    }

    const project = (x, y, z, centerX, centerY, radius) => {
      const cameraDistance = radius * 5.2
      const perspective = cameraDistance / (cameraDistance - z)
      const rotatedX = x * cosTilt - y * sinTilt
      const rotatedY = x * sinTilt + y * cosTilt
      return {
        x: centerX + rotatedX * perspective,
        y: centerY + rotatedY * perspective,
        z,
        perspective,
      }
    }

    const drawParticles = (time) => {
      for (let i = 0; i < particles.length; i += 1) {
        const particle = particles[i]
        const x = (particle.x + time * particle.drift * 0.006) % width
        const y = particle.y + Math.sin(time * 0.0004 + particle.phase) * 4
        const size = particle.size
        context.globalAlpha = 0.2 + (Math.sin(time * 0.001 + particle.phase) + 1) * 0.08
        context.drawImage(dustSprite, x - size * 0.5, y - size * 0.5, size, size)
      }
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

      context.globalCompositeOperation = 'source-over'
      context.globalAlpha = 1
      if (auraCanvas.width) {
        context.drawImage(
          auraCanvas,
          centerX - auraCanvas.width * 0.5,
          centerY - auraCanvas.height * 0.5,
        )
      }

      context.globalCompositeOperation = 'lighter'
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
        })
        drawables.push({ kind: 'node', point: pointA, depth: pointA.z, sprite: spriteA })
        drawables.push({ kind: 'node', point: pointB, depth: pointB.z, sprite: spriteB })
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
      context.lineCap = 'round'

      for (let i = 0; i < drawables.length; i += 1) {
        const item = drawables[i]
        const front = item.depth >= 0
        const alpha = front ? 1 : 0.35
        const scale = front ? 1 : 0.55

        if (item.kind === 'node') {
          const diameter = 4.3 * scale * item.point.perspective * 4.4
          context.globalAlpha = alpha
          context.drawImage(
            item.sprite,
            item.point.x - diameter * 0.5,
            item.point.y - diameter * 0.5,
            diameter,
            diameter,
          )
        } else if (item.kind === 'rung') {
          context.strokeStyle = rungColor
          context.globalAlpha = alpha * 0.55
          context.lineWidth = 1.45 * scale
          context.beginPath()
          context.moveTo(item.first.x, item.first.y)
          context.lineTo(item.second.x, item.second.y)
          context.stroke()
        } else {
          context.strokeStyle = item.color
          // Dual-stroke glow replaces expensive per-segment shadowBlur
          if (front) {
            context.globalAlpha = alpha * 0.16
            context.lineWidth = 11 * scale
            context.beginPath()
            context.moveTo(item.first.x, item.first.y)
            context.lineTo(item.second.x, item.second.y)
            context.stroke()
          }
          context.globalAlpha = alpha * 0.65
          context.lineWidth = (front ? 4.8 : 3.2) * scale
          context.beginPath()
          context.moveTo(item.first.x, item.first.y)
          context.lineTo(item.second.x, item.second.y)
          context.stroke()
        }
      }
      context.globalAlpha = 1
      context.globalCompositeOperation = 'source-over'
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

    const hoverTarget = canvas.parentElement || canvas
    const onPointerMove = (event) => {
      if (mobile) return
      if (!cachedRect || rectDirty) {
        cachedRect = canvas.getBoundingClientRect()
        rectDirty = false
      }
      if (!cachedRect.width) return
      pointerTargetX = clamp((event.clientX - (cachedRect.left + cachedRect.width * 0.5)) * 0.025, -10, 10)
      pointerTargetY = clamp((event.clientY - (cachedRect.top + cachedRect.height * 0.5)) * 0.025, -10, 10)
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
        if (inView) {
          rectDirty = true
          startAnimation()
        } else {
          stopAnimation()
        }
      })
    if (intersectionObserver) intersectionObserver.observe(canvas)
    else inView = true

    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('scroll', markRectDirty, { passive: true })
    hoverTarget.addEventListener('pointermove', onPointerMove, { passive: true })
    hoverTarget.addEventListener('pointerleave', resetPointer)
    window.addEventListener('blur', resetPointer)

    if (prefersReducedMotion) drawFrame(0, true)
    else startAnimation()

    return () => {
      stopAnimation()
      resizeObserver?.disconnect()
      intersectionObserver?.disconnect()
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('scroll', markRectDirty)
      hoverTarget.removeEventListener('pointermove', onPointerMove)
      hoverTarget.removeEventListener('pointerleave', resetPointer)
      window.removeEventListener('blur', resetPointer)
      window.removeEventListener('resize', onWindowResize)
    }
  }, [rungs, turns, speed, colorA, colorB, tilt, prefersReducedMotion])

  return <canvas className={`helix-spiral ${className}`.trim()} ref={canvasRef} aria-hidden="true" />
}
