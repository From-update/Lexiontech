import { useEffect, useRef } from 'react'
import { createHeroScene } from '../animations/hero.js'

export default function HeroBackground({ reducedMotion, entered }) {
  const canvasRef = useRef(null)
  const enteredRef = useRef(entered)

  useEffect(() => {
    enteredRef.current = entered
  }, [entered])

  useEffect(() => createHeroScene(canvasRef.current, reducedMotion, enteredRef.current), [reducedMotion])

  return <canvas id="heroCanvas" ref={canvasRef} aria-hidden="true" />
}
