import { useEffect, useRef, useState } from 'react'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js'

const TAU = Math.PI * 2
const smoothStep = (start, end, value) => {
  const x = Math.min(1, Math.max(0, (value - start) / (end - start)))
  return x * x * (3 - 2 * x)
}

export default function Preloader({ onComplete }) {
  const loaderRef = useRef(null)
  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const coreRef = useRef(null)
  const [progress, setProgress] = useState(0)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const loader = loaderRef.current
    const canvas = canvasRef.current
    const stage = stageRef.current
    const core = coreRef.current
    const context = canvas.getContext('2d')
    const startedAt = performance.now()
    const longitudeLines = 34
    const latitudeSteps = 74
    const colorBuckets = 6
    const depthBuckets = 3
    const colors = []
    const buckets = Array.from({ length: colorBuckets * depthBuckets }, () => [])
    const dots = []
    let size
    let ratio
    let radius
    let center
    let frame = 0
    let doneLoading = document.readyState === 'complete'
    let finishStartedAt = null
    let finishStartValue = 0
    let finished = false
    let lastProgressUpdate = 0
    let completionTimer = 0
    let fallbackTimer = 0

    for (let row = 0; row < colorBuckets; row += 1) {
      const mix = row / (colorBuckets - 1)
      const hue = 308 - (308 - 262) * mix
      const saturation = 82 + 12 * mix
      const lightness = 60 - 4 * mix
      colors[row] = [0.28, 0.55, 0.95].map((alpha) => (
        `hsla(${hue},${saturation}%,${lightness}%,${alpha})`
      ))
    }

    const resize = () => {
      ratio = Math.min(window.devicePixelRatio || 1, 2)
      size = Math.round(Math.max(260, Math.min(Math.min(window.innerWidth, window.innerHeight) * 0.66, 470)))
      stage.style.setProperty('--s', `${size}px`)
      canvas.width = canvas.height = Math.round(size * ratio)
      canvas.style.width = canvas.style.height = `${size}px`
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      radius = size * 0.3
      center = size / 2
    }
    const onLoad = () => {
      doneLoading = true
      if (reducedMotion) draw(performance.now())
    }
    const draw = (now) => {
      const elapsed = (now - startedAt) / 1000
      const age = now - startedAt

      let value
      if (reducedMotion) {
        value = 1
      } else {
        const readyToComplete = (doneLoading && age >= 1400) || age >= 3200
        if (readyToComplete && finishStartedAt === null) {
          finishStartedAt = now
          finishStartValue = Math.min(0.88, 0.88 * (1 - Math.exp(-age / 850)))
        }
        if (finishStartedAt !== null) {
          const ramp = smoothStep(0, 550, now - finishStartedAt)
          value = finishStartValue + (1 - finishStartValue) * ramp
        } else {
          value = Math.min(0.88, 0.88 * (1 - Math.exp(-age / 850)))
        }
      }

      const front = 1.5 - 3 * value
      const rotationY = reducedMotion ? 0 : elapsed * 0.55
      const tilt = 0.28
      const cosTilt = Math.cos(tilt)
      const sinTilt = Math.sin(tilt)

      buckets.forEach((bucket) => { bucket.length = 0 })
      dots.length = 0
      for (let i = 0; i < longitudeLines; i += 1) {
        const longitude0 = (i / longitudeLines) * TAU
        let previousX = 0
        let previousY = 0
        for (let j = 0; j <= latitudeSteps; j += 1) {
          const latitude0 = -Math.PI / 2 + (Math.PI * j) / latitudeSteps
          const longitudeRotated = longitude0 + rotationY
          const cosLatitude = Math.cos(latitude0)
          const baseX = cosLatitude * Math.sin(longitudeRotated)
          const resolved = smoothStep(front - 0.25, front + 0.25, baseX)
          const chaos = 1 - resolved
          const longitude = longitude0 + chaos * 0.3 * Math.sin(latitude0 * 5 + elapsed * 1.5 + longitude0 * 2)
          const latitude = latitude0 + chaos * 0.05 * Math.sin(longitude0 * 4 + elapsed)
          const radial = 1 + chaos * (
            0.16 * Math.sin(latitude0 * 4 - elapsed * 1.1 + longitude0 * 3)
            + 0.09 * Math.sin(latitude0 * 8 + elapsed * 2.1 + longitude0 * 5)
            + 0.06 * Math.sin(longitude0 * 7 - elapsed * 1.7)
          )
          const rotatedLongitude = longitude + rotationY
          const cosLatitude2 = Math.cos(latitude)
          const x = cosLatitude2 * Math.sin(rotatedLongitude)
          const y0 = Math.sin(latitude)
          const z0 = cosLatitude2 * Math.cos(rotatedLongitude)
          const y = y0 * cosTilt - z0 * sinTilt
          const z = y0 * sinTilt + z0 * cosTilt
          const perspective = 1 / (1 - z * 0.16)
          const screenX = center + radius * radial * x * perspective
          const screenY = center - radius * radial * y * perspective

          if (j > 0) {
            const row = Math.round(resolved * (colorBuckets - 1))
            const depth = z > 0.35 ? 2 : z > -0.2 ? 1 : 0
            buckets[row * depthBuckets + depth].push(previousX, previousY, screenX, screenY)
          }
          if (chaos > 0.35 && (j + i) % 2 === 0) dots.push(screenX, screenY, z > 0 ? 1 : 0.5)
          previousX = screenX
          previousY = screenY
        }
      }

      context.clearRect(0, 0, size, size)
      context.globalCompositeOperation = 'lighter'
      context.lineCap = 'round'
      for (let row = 0; row < colorBuckets; row += 1) {
        for (let depth = 0; depth < depthBuckets; depth += 1) {
          const segments = buckets[row * depthBuckets + depth]
          if (!segments.length) continue
          context.beginPath()
          for (let i = 0; i < segments.length; i += 4) {
            context.moveTo(segments[i], segments[i + 1])
            context.lineTo(segments[i + 2], segments[i + 3])
          }
          context.strokeStyle = colors[row][depth]
          context.lineWidth = [0.7, 0.95, 1.2][depth]
          context.stroke()
        }
      }
      context.fillStyle = 'rgba(217,79,217,.92)'
      for (let i = 0; i < dots.length; i += 3) {
        context.globalAlpha = 0.55 * dots[i + 2]
        context.fillRect(dots[i] - 0.6, dots[i + 1] - 0.6, 1.3, 1.3)
      }
      context.globalAlpha = 1

      const logoOpacity = smoothStep(0.42, 0.88, value)
      core.style.opacity = logoOpacity
      core.style.transform = `scale(${0.7 + 0.3 * logoOpacity})`
      if (reducedMotion || value >= 1 || now - lastProgressUpdate > 90) {
        setProgress(Math.round(value * 100))
        lastProgressUpdate = now
      }
      if (!finished && value >= 1) {
        finished = true
        if (!reducedMotion) loader?.classList.add('hide')
        completionTimer = window.setTimeout(onComplete, reducedMotion ? 0 : 420)
      }
      if (reducedMotion || finished) {
        frame = 0
        return
      }
      frame = requestAnimationFrame(draw)
    }
    const onVisibilityChange = () => {
      if (document.hidden && frame) {
        cancelAnimationFrame(frame)
        frame = 0
      } else if (!document.hidden && !frame && !finished) {
        if (reducedMotion) draw(performance.now())
        else frame = requestAnimationFrame(draw)
      }
    }

    resize()
    document.body.classList.add('lx-loading')
    // Never leave live visitors stuck on the preloader if an external resource delays window.load
    fallbackTimer = window.setTimeout(() => { doneLoading = true }, 3200)
    if (reducedMotion) draw(performance.now())
    else if (!document.hidden) frame = requestAnimationFrame(draw)
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisibilityChange)
    if (!doneLoading) window.addEventListener('load', onLoad, { once: true })
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(completionTimer)
      window.clearTimeout(fallbackTimer)
      window.removeEventListener('resize', resize)
      window.removeEventListener('load', onLoad)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      document.body.classList.remove('lx-loading')
    }
  }, [onComplete, reducedMotion])

  return (
    <div id="lxLoader" ref={loaderRef} role="status" aria-live="polite" aria-label="Loading LexionTech">
      <div className="lx-stage" ref={stageRef}>
        <div className="lx-glow" />
        <canvas id="lxCanvas" ref={canvasRef} aria-hidden="true" />
        <div className="lx-core" ref={coreRef}>
          <img src="/assets/logo-mark.png" alt="" />
        </div>
      </div>
      <div className="lx-foot show">
        <img src="/assets/logo-wordmark.png" alt="LexionTech" />
        <div className="lx-pct">{progress}%</div>
      </div>
    </div>
  )
}
