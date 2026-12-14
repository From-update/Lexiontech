import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js'

function createNetworkGeometry(count) {
  const points = []
  for (let index = 0; index < count; index += 1) {
    const latitude = Math.acos(1 - (2 * (index + 0.5)) / count)
    const longitude = Math.PI * (1 + Math.sqrt(5)) * index
    points.push(new THREE.Vector3(
      1.48 * Math.sin(latitude) * Math.cos(longitude),
      1.48 * Math.sin(latitude) * Math.sin(longitude),
      1.48 * Math.cos(latitude),
    ))
  }

  const connections = []
  points.forEach((point, index) => {
    points.forEach((other, otherIndex) => {
      if (otherIndex > index && point.distanceTo(other) < 1.04) {
        connections.push(point.x, point.y, point.z, other.x, other.y, other.z)
      }
    })
  })

  const nodeGeometry = new THREE.BufferGeometry().setFromPoints(points)
  const lineGeometry = new THREE.BufferGeometry()
  lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(connections, 3))
  return { nodeGeometry, lineGeometry }
}

export default function ContactVisual() {
  const hostRef = useRef(null)
  const [webglUnavailable, setWebglUnavailable] = useState(false)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const host = hostRef.current
    if (!host) return undefined

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
      })
    } catch (error) {
      console.warn('[contact] WebGL unavailable; displaying the CSS fallback.', error)
      setWebglUnavailable(true)
      return undefined
    }

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40)
    camera.position.set(0, 0, 6.8)
    renderer.setClearColor(0x000000, 0)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 760 ? 1.1 : 1.5))
    renderer.domElement.className = 'contact-visual-canvas'
    renderer.domElement.setAttribute('aria-hidden', 'true')
    host.appendChild(renderer.domElement)

    const frameInterval = 1000 / 30
    let frame = 0
    let running = false
    let inView = false
    let tabVisible = document.visibilityState === 'visible'
    let contextLost = false
    let lastRenderTime = 0

    const root = new THREE.Group()
    scene.add(root)
    scene.add(new THREE.AmbientLight(0xcbb2ff, 1.1))

    const keyLight = new THREE.PointLight(0xf04eff, 34, 10)
    keyLight.position.set(-2.2, 2.8, 3)
    scene.add(keyLight)
    const rimLight = new THREE.PointLight(0x654bff, 24, 9)
    rimLight.position.set(2.4, -1.7, -2)
    scene.add(rimLight)

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.08, 48, 48),
      new THREE.MeshPhysicalMaterial({
        color: 0x7d35ce,
        roughness: 0.17,
        metalness: 0.18,
        transparent: true,
        opacity: 0.62,
        clearcoat: 1,
        clearcoatRoughness: 0.12,
      }),
    )
    root.add(sphere)

    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(1.13, 30, 30),
      new THREE.MeshBasicMaterial({
        color: 0xec62ff,
        wireframe: true,
        transparent: true,
        opacity: 0.13,
      }),
    )
    root.add(shell)

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.73, 0.008, 6, 160),
      new THREE.MeshBasicMaterial({ color: 0xd249ff, transparent: true, opacity: 0.72 }),
    )
    ring.rotation.set(0.9, 0.1, -0.32)
    root.add(ring)

    const secondRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.96, 0.004, 5, 160),
      new THREE.MeshBasicMaterial({ color: 0x8371ff, transparent: true, opacity: 0.38 }),
    )
    secondRing.rotation.set(1.1, 0.7, 0.2)
    root.add(secondRing)

    const { nodeGeometry, lineGeometry } = createNetworkGeometry(window.innerWidth < 760 ? 14 : 22)
    root.add(new THREE.LineSegments(
      lineGeometry,
      new THREE.LineBasicMaterial({ color: 0xd84fff, transparent: true, opacity: 0.47 }),
    ))
    root.add(new THREE.Points(
      nodeGeometry,
      new THREE.PointsMaterial({ color: 0xffc7ff, size: 0.045, transparent: true, opacity: 0.9 }),
    ))

    const geometry = new THREE.BufferGeometry()
    const particleCount = window.innerWidth < 760 ? 48 : 96
    const particlePositions = new Float32Array(particleCount * 3)
    for (let index = 0; index < particleCount; index += 1) {
      particlePositions[index * 3] = (Math.random() - 0.5) * 5.2
      particlePositions[index * 3 + 1] = (Math.random() - 0.5) * 4.2
      particlePositions[index * 3 + 2] = (Math.random() - 0.5) * 3.2
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3))
    const particles = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({ color: 0xe7a6ff, size: 0.022, transparent: true, opacity: 0.72 }),
    )
    scene.add(particles)

    const polyhedron = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.26, 0),
      new THREE.MeshStandardMaterial({ color: 0xd14cff, metalness: 0.35, roughness: 0.28, emissive: 0x541080 }),
    )
    polyhedron.position.set(-1.85, 1.05, 0.25)
    scene.add(polyhedron)
    const smallTorus = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.16, 0.045, 48, 6),
      new THREE.MeshStandardMaterial({ color: 0x9d73ff, metalness: 0.3, roughness: 0.25, emissive: 0x27105b }),
    )
    smallTorus.position.set(1.86, -0.96, 0.2)
    scene.add(smallTorus)

    const pointer = { x: 0, y: 0 }
    const onPointerMove = (event) => {
      if (event.pointerType === 'touch') return
      const bounds = host.getBoundingClientRect()
      pointer.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.24
      pointer.y = ((event.clientY - bounds.top) / bounds.height - 0.5) * -0.2
    }
    const resetPointer = () => {
      pointer.x = 0
      pointer.y = 0
    }
    const stopAnimation = () => {
      running = false
      cancelAnimationFrame(frame)
      frame = 0
    }
    const onContextLost = (event) => {
      event.preventDefault()
      contextLost = true
      stopAnimation()
      setWebglUnavailable(true)
    }
    host.addEventListener('pointermove', onPointerMove)
    host.addEventListener('pointerleave', resetPointer)
    renderer.domElement.addEventListener('webglcontextlost', onContextLost)

    const resize = () => {
      const { width, height } = host.getBoundingClientRect()
      if (!width || !height) return
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.render(scene, camera)
    }
    const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize)
    const onWindowResize = () => resize()
    resizeObserver?.observe(host)
    if (!resizeObserver) window.addEventListener('resize', onWindowResize)
    resize()

    const animate = (time) => {
      if (!running) return
      frame = requestAnimationFrame(animate)
      if (time - lastRenderTime < frameInterval) return
      lastRenderTime = time
      const elapsed = time * 0.00016
      if (!reducedMotion) {
        const targetRotationY = pointer.x + Math.sin(elapsed * 0.45) * 0.08
        const targetRotationX = pointer.y + Math.cos(elapsed * 0.34) * 0.05
        root.rotation.y += (targetRotationY - root.rotation.y) * 0.025
        root.rotation.x += (targetRotationX - root.rotation.x) * 0.025
        root.position.y = Math.sin(elapsed * 0.75) * 0.06
        ring.rotation.z = -0.32 + elapsed * 0.22
        secondRing.rotation.y = 0.7 + elapsed * 0.14
        particles.rotation.y = elapsed * 0.1
        polyhedron.rotation.x = elapsed * 1.7
        polyhedron.rotation.y = elapsed * 1.2
        smallTorus.rotation.x = elapsed * 1.4
        smallTorus.rotation.y = elapsed * 1.1
      }
      renderer.render(scene, camera)
    }
    const startAnimation = () => {
      if (reducedMotion || contextLost || !inView || !tabVisible || running) return
      running = true
      lastRenderTime = 0
      frame = requestAnimationFrame(animate)
    }
    const onVisibilityChange = () => {
      tabVisible = document.visibilityState === 'visible'
      if (tabVisible) startAnimation()
      else stopAnimation()
    }
    const intersectionObserver = typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting
        if (inView) startAnimation()
        else stopAnimation()
      })
    if (intersectionObserver) intersectionObserver.observe(host)
    else inView = true
    document.addEventListener('visibilitychange', onVisibilityChange)
    if (reducedMotion) renderer.render(scene, camera)
    else startAnimation()

    return () => {
      stopAnimation()
      resizeObserver?.disconnect()
      intersectionObserver?.disconnect()
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('resize', onWindowResize)
      host.removeEventListener('pointermove', onPointerMove)
      host.removeEventListener('pointerleave', resetPointer)
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost)
      root.traverse((object) => {
        if (object.geometry) object.geometry.dispose()
        if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose())
        else if (object.material) object.material.dispose()
      })
      geometry.dispose()
      particles.material.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [reducedMotion])

  return (
    <div
      className={`contact-visual${webglUnavailable ? ' is-fallback' : ''}`}
      ref={hostRef}
      aria-hidden="true"
    >
      <div className="contact-visual-fallback-orb" />
      <div className="contact-visual-fallback-ring contact-visual-fallback-ring-one" />
      <div className="contact-visual-fallback-ring contact-visual-fallback-ring-two" />
      <span className="contact-visual-fallback-node contact-visual-fallback-node-one" />
      <span className="contact-visual-fallback-node contact-visual-fallback-node-two" />
      <span className="contact-visual-fallback-node contact-visual-fallback-node-three" />
    </div>
  )
}
