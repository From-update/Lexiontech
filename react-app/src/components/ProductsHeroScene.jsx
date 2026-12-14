import { createElement, useEffect, useRef } from 'react'
import { BrainCircuit, Boxes, ChartNoAxesCombined, Workflow } from 'lucide-react'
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

    const onPointerMove = (event) => {
      if (event.pointerType === 'touch') return
      const bounds = scene.getBoundingClientRect()
      pointerX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 8
      pointerY = ((event.clientY - bounds.top) / bounds.height - 0.5) * -8
      if (!frame) {
        frame = requestAnimationFrame(() => {
          scene.style.setProperty('--scene-rotate-x', `${pointerY.toFixed(2)}deg`)
          scene.style.setProperty('--scene-rotate-y', `${pointerX.toFixed(2)}deg`)
          frame = 0
        })
      }
    }

    const reset = () => {
      scene.style.setProperty('--scene-rotate-x', '0deg')
      scene.style.setProperty('--scene-rotate-y', '0deg')
    }

    scene.addEventListener('pointermove', onPointerMove)
    scene.addEventListener('pointerleave', reset)
    return () => {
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
        <div className="products-cube">
          {['front', 'back', 'right', 'left', 'top', 'bottom'].map((side) => (
            <div className={`products-cube-face products-cube-face-${side}`} key={side}>
              {side === 'front' && <img src="/assets/logo-mark.png" alt="" />}
            </div>
          ))}
        </div>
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
