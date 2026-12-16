import { createElement, useEffect, useRef } from 'react'
import { BrainCircuit, Boxes, ChartNoAxesCombined, Workflow } from 'lucide-react'
import HelixSpiral from './HelixSpiral.jsx'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js'

const orbitItems = [
  { className: 'products-orbit-item-food', Icon: ChartNoAxesCombined, label: 'Operations analytics' },
  { className: 'products-orbit-item-ai', Icon: BrainCircuit, label: 'AI assistance' },
  { className: 'products-orbit-item-workflow', Icon: Workflow, label: 'Workflow management' },
  { className: 'products-orbit-item-modules', Icon: Boxes, label: 'Connected products' },
]

export default function ProductsHeroScene() {
  const sceneRef = useRef(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const scene = sceneRef.current
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (reducedMotion || !finePointer) return undefined

    let frame = 0
    let pointerX = 0
    let pointerY = 0
    let cachedBounds = null
    let boundsDirty = true

    const refreshBounds = () => {
      cachedBounds = scene.getBoundingClientRect()
      boundsDirty = false
    }

    const markDirty = () => {
      boundsDirty = true
    }

    const onPointerMove = (event) => {
      if (event.pointerType === 'touch') return
      if (!cachedBounds || boundsDirty) refreshBounds()
      if (!cachedBounds.width || !cachedBounds.height) return
      pointerX = ((event.clientX - cachedBounds.left) / cachedBounds.width - 0.5) * 8
      pointerY = ((event.clientY - cachedBounds.top) / cachedBounds.height - 0.5) * -8
      if (!frame) {
        frame = requestAnimationFrame(() => {
          scene.style.setProperty('--scene-shift-x', `${(pointerX * 1.4).toFixed(1)}px`)
          scene.style.setProperty('--scene-shift-y', `${(-pointerY * 1.1).toFixed(1)}px`)
          frame = 0
        })
      }
    }

    const reset = () => {
      scene.style.setProperty('--scene-shift-x', '0px')
      scene.style.setProperty('--scene-shift-y', '0px')
    }

    const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(markDirty)
    resizeObserver?.observe(scene)
    window.addEventListener('scroll', markDirty, { passive: true })
    scene.addEventListener('pointerenter', refreshBounds, { passive: true })
    scene.addEventListener('pointermove', onPointerMove, { passive: true })
    scene.addEventListener('pointerleave', reset)
    return () => {
      resizeObserver?.disconnect()
      window.removeEventListener('scroll', markDirty)
      scene.removeEventListener('pointerenter', refreshBounds)
      scene.removeEventListener('pointermove', onPointerMove)
      scene.removeEventListener('pointerleave', reset)
      if (frame) cancelAnimationFrame(frame)
      reset()
    }
  }, [reducedMotion])

  return (
    <div className="products-hero-art" ref={sceneRef} aria-hidden="true">
      <div className="products-scene-glow" />
      <div className="products-scene-grid" />
      <div className="products-orbit products-orbit-one" />
      <div className="products-orbit products-orbit-two" />
      <div className="products-orbit products-orbit-three" />
      <div className="products-orbit-core">
        <HelixSpiral className="products-hero-helix" />
      </div>
      {orbitItems.map(({ className, Icon, label }) => (
        <div className={`products-orbit-item ${className}`} key={className}>
          {createElement(Icon, { size: 24, strokeWidth: 1.6 })}
          <span>{label}</span>
        </div>
      ))}
      {Array.from({ length: 14 }, (_, index) => (
        <span
          className="products-scene-particle"
          key={index}
          style={{
            '--particle-x': `${(index * 47 + 13) % 100}%`,
            '--particle-y': `${(index * 67 + 9) % 100}%`,
            '--particle-delay': `${(index % 7) * -0.8}s`,
          }}
        />
      ))}
      <div className="products-scene-platform" />
    </div>
  )
}
