import { useCallback, useEffect, useRef } from 'react'
import usePrefersReducedMotion from './usePrefersReducedMotion.js'

const palette = ['#d94fd9', '#AB2CB3', '#f472b6', '#7B3FF2', '#F5F3F8', '#e879f9']

export default function useTimelineCelebration() {
  const engineRef = useRef(null)
  const timersRef = useRef([])
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    let canvas = null
    let context = null
    let frame = 0
    let resizeHandler = null
    const particles = []
    const rings = []

    const ensureCanvas = () => {
      if (canvas) return
      canvas = document.createElement('canvas')
      canvas.className = 'brand-pop-canvas'
      context = canvas.getContext('2d')
      resizeHandler = () => {
        const ratio = Math.min(window.devicePixelRatio || 1, 2)
        canvas.width = Math.round(window.innerWidth * ratio)
        canvas.height = Math.round(window.innerHeight * ratio)
        canvas.style.width = `${window.innerWidth}px`
        canvas.style.height = `${window.innerHeight}px`
        context.setTransform(ratio, 0, 0, ratio, 0, 0)
      }
      resizeHandler()
      window.addEventListener('resize', resizeHandler)
      document.body.appendChild(canvas)
    }

    const draw = () => {
      if (!context || !canvas) {
        frame = 0
        return
      }
      context.clearRect(0, 0, window.innerWidth, window.innerHeight)
      rings.forEach((ring, index) => {
        ring.radius += (ring.maxRadius - ring.radius) * 0.14 + 1.2
        ring.alpha *= 0.91
        if (ring.alpha <= 0.02 || ring.radius >= ring.maxRadius) {
          rings.splice(index, 1)
          return
        }
        context.beginPath()
        context.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2)
        context.strokeStyle = `rgba(217,79,217,${ring.alpha})`
        context.lineWidth = 2
        context.stroke()
      })
      particles.forEach((particle, index) => {
        particle.x += particle.vx
        particle.y += particle.vy
        particle.vy += particle.gravity
        particle.vx *= 0.978
        particle.alpha -= particle.decay
        if (particle.alpha <= 0.02 || particle.y > window.innerHeight + 40) {
          particles.splice(index, 1)
          return
        }
        context.save()
        context.globalAlpha = particle.alpha
        context.fillStyle = particle.color
        context.shadowColor = particle.color
        context.shadowBlur = 10
        if (particle.ribbon) {
          context.translate(particle.x, particle.y)
          context.rotate(particle.rotation)
          context.fillRect(-particle.size / 2, -particle.size / 5, particle.size, particle.size / 2.5)
        } else {
          context.beginPath()
          context.arc(particle.x, particle.y, particle.size / 2, 0, Math.PI * 2)
          context.fill()
        }
        context.restore()
      })
      if (particles.length || rings.length) frame = requestAnimationFrame(draw)
      else frame = 0
    }

    const addBurst = (x, y, options = {}) => {
      if (reducedMotion) return
      ensureCanvas()
      const count = window.innerWidth <= 760
        ? Math.max(10, Math.round((options.count || 24) * 0.6))
        : (options.count || 24)
      for (let index = 0; index < count; index += 1) {
        const angle = options.angleCenter === undefined
          ? (Math.PI * 2 * index) / count + (Math.random() - 0.5) * 0.45
          : options.angleCenter + (Math.random() - 0.5) * 0.75
        const speed = (options.speedMin || 2.5)
          + Math.random() * ((options.speedMax || 7.5) - (options.speedMin || 2.5))
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (options.upBias || 1.6),
          gravity: options.gravity || 0.14,
          size: 2 + Math.random() * 6,
          alpha: 1,
          decay: (options.decay || 0.015) * (0.8 + Math.random() * 0.45),
          color: palette[index % palette.length],
          rotation: Math.random() * Math.PI * 2,
          ribbon: index % 5 === 0,
        })
      }
      if (options.withRing !== false) {
        rings.push({ x, y, radius: 6, maxRadius: options.ringMax || 46, alpha: 0.9 })
      }
      if (!frame) frame = requestAnimationFrame(draw)
    }

    engineRef.current = {
      burstElement(element, options) {
        if (!element) return
        const rect = element.getBoundingClientRect()
        addBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, options)
      },
      launchFullScreen(growDot) {
        const width = window.innerWidth
        const height = window.innerHeight
        if (growDot) {
          const rect = growDot.getBoundingClientRect()
          addBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, {
            count: 52, speedMin: 3.5, speedMax: 10.5, gravity: 0.16, upBias: 2.5, decay: 0.011, ringMax: 85,
          })
        }
        const salvos = [
          { delay: 90, x: width * 0.1, y: height * 0.88, count: 65, angle: -Math.PI * 0.32 },
          { delay: 140, x: width * 0.9, y: height * 0.88, count: 65, angle: -Math.PI * 0.68 },
          { delay: 280, x: width * 0.26, y: height * 0.28, count: 55 },
          { delay: 360, x: width * 0.74, y: height * 0.26, count: 55 },
          { delay: 500, x: width * 0.5, y: height * 0.22, count: 70 },
        ]
        salvos.forEach((salvo) => {
          timersRef.current.push(window.setTimeout(() => {
            addBurst(salvo.x, salvo.y, {
              count: salvo.count,
              speedMin: 3,
              speedMax: 11,
              upBias: 2.4,
              angleCenter: salvo.angle,
            })
          }, salvo.delay))
        })
      },
    }

    return () => {
      timersRef.current.forEach(window.clearTimeout)
      timersRef.current = []
      if (frame) cancelAnimationFrame(frame)
      if (resizeHandler) window.removeEventListener('resize', resizeHandler)
      canvas?.remove()
      engineRef.current = null
    }
  }, [reducedMotion])

  const burstElement = useCallback((element, options) => {
    engineRef.current?.burstElement(element, options)
  }, [])
  const launchFullScreen = useCallback((element) => {
    engineRef.current?.launchFullScreen(element)
  }, [])

  return { burstElement, launchFullScreen, reducedMotion }
}
