import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js'

const serviceColors = [0xe8a0ff, 0xcb65ff, 0x9b82ff, 0xf06fd1]

export default function ServicesOrbitalScene() {
  const canvasRef = useRef(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement
    if (!canvas || !host) return undefined

    const mobile = window.matchMedia('(max-width: 760px)').matches
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !mobile,
      powerPreference: 'low-power',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1 : 1.35))

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60)
    camera.position.set(0, 0, 9.4)

    const stage = new THREE.Group()
    scene.add(stage)

    const core = new THREE.Group()
    stage.add(core)
    const cubeGeometry = new THREE.BoxGeometry(2.05, 2.05, 2.05)
    core.add(new THREE.Mesh(
      cubeGeometry,
      new THREE.MeshBasicMaterial({
        color: 0x47166a,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    ))
    core.add(new THREE.LineSegments(
      new THREE.EdgesGeometry(cubeGeometry),
      new THREE.LineBasicMaterial({ color: 0xe7a6ff, transparent: true, opacity: 0.86 }),
    ))
    core.add(new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.72, 1.72, 1.72)),
      new THREE.LineBasicMaterial({ color: 0x9b66ff, transparent: true, opacity: 0.34 }),
    ))

    const logoMaterial = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0.98,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    const logoPanel = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 0.52), logoMaterial)
    logoPanel.position.set(0, 0, 1.045)
    core.add(logoPanel)

    let disposed = false
    const textureLoader = new THREE.TextureLoader()
    textureLoader.load(
      '/assets/logo-wordmark.png',
      (texture) => {
        if (disposed) {
          texture.dispose()
          return
        }
        texture.colorSpace = THREE.SRGBColorSpace
        logoMaterial.map = texture
        logoMaterial.needsUpdate = true
        renderer.render(scene, camera)
      },
      undefined,
      (error) => console.error('Unable to load the LexionTech wordmark for the services scene.', error),
    )

    const orbit = new THREE.Group()
    stage.add(orbit)
    const orbitSpecs = [
      { radius: 2.72, rotation: [1.12, 0.2, 0.08], color: 0xc36dff, opacity: 0.33 },
      { radius: 3.12, rotation: [0.6, -0.5, 0.45], color: 0xe48cff, opacity: 0.23 },
      { radius: 3.42, rotation: [1.42, 0.75, -0.16], color: 0x8c73ff, opacity: 0.17 },
    ]
    orbitSpecs.forEach(({ radius, rotation, color, opacity }) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.008, 6, 144),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }),
      )
      ring.rotation.set(...rotation)
      orbit.add(ring)
    })

    const nodes = []
    const links = []
    const nodeGeometry = new THREE.OctahedronGeometry(mobile ? 0.085 : 0.095, 0)
    for (let index = 0; index < 12; index += 1) {
      const angle = (index / 12) * Math.PI * 2
      const x = Math.cos(angle) * 3.12
      const y = Math.sin(angle) * 2.15
      const z = Math.sin(angle * 2 + 0.55) * 0.62
      const node = new THREE.Mesh(
        nodeGeometry,
        new THREE.MeshBasicMaterial({
          color: serviceColors[index % serviceColors.length],
          transparent: true,
          opacity: 0.88,
        }),
      )
      node.position.set(x, y, z)
      node.userData.baseZ = z
      node.userData.phase = index * 0.62
      nodes.push(node)
      orbit.add(node)
      links.push(0, 0, 0, x, y, z)
    }
    const linkGeometry = new THREE.BufferGeometry()
    linkGeometry.setAttribute('position', new THREE.Float32BufferAttribute(links, 3))
    stage.add(new THREE.LineSegments(
      linkGeometry,
      new THREE.LineBasicMaterial({ color: 0xb879ff, transparent: true, opacity: 0.16 }),
    ))

    const particleCount = mobile ? 28 : 56
    const particlePositions = new Float32Array(particleCount * 3)
    for (let index = 0; index < particleCount; index += 1) {
      const angle = index * 2.39996
      const radius = 2.25 + (index % 7) * 0.16
      const offset = index * 3
      particlePositions[offset] = Math.cos(angle) * radius
      particlePositions[offset + 1] = Math.sin(angle) * radius * 0.72
      particlePositions[offset + 2] = Math.sin(angle * 1.7) * 0.92
    }
    const particleGeometry = new THREE.BufferGeometry()
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3))
    stage.add(new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({
        color: 0xd890ff,
        size: mobile ? 0.035 : 0.042,
        transparent: true,
        opacity: 0.68,
        depthWrite: false,
      }),
    ))

    const floaters = [
      { geometry: new THREE.IcosahedronGeometry(0.24, 0), position: [-3.35, 1.3, -0.3] },
      { geometry: new THREE.TetrahedronGeometry(0.2, 0), position: [3.3, -1.32, 0.25] },
      { geometry: new THREE.TorusGeometry(0.19, 0.035, 6, 24), position: [-2.7, -2.05, 0.15] },
    ].map(({ geometry, position }, index) => {
      const object = new THREE.Mesh(
        geometry,
        new THREE.MeshBasicMaterial({
          color: serviceColors[(index + 1) % serviceColors.length],
          wireframe: true,
          transparent: true,
          opacity: 0.57,
        }),
      )
      object.position.set(...position)
      object.userData.phase = index * 1.8
      object.userData.baseY = position[1]
      stage.add(object)
      return object
    })

    let frame = 0
    let visible = true
    let pointerX = 0
    let pointerY = 0
    let targetX = 0
    let targetY = 0
    const canAnimate = () => !reducedMotion && !document.hidden && visible
    const draw = (time = 0) => {
      const elapsed = time * 0.001
      core.rotation.y += 0.0024
      core.rotation.x += 0.0007
      orbit.rotation.z += 0.00032
      orbit.rotation.y -= 0.00024
      stage.rotation.y += (targetX + Math.min(window.scrollY * 0.000035, 0.08) - stage.rotation.y) * 0.035
      stage.rotation.x += (targetY - stage.rotation.x) * 0.035
      nodes.forEach((node) => {
        node.position.z = node.userData.baseZ + Math.sin(elapsed * 1.2 + node.userData.phase) * 0.055
      })
      floaters.forEach((object) => {
        object.rotation.x += 0.003
        object.rotation.y += 0.004
        object.position.y = object.userData.baseY
          + Math.sin(elapsed * 0.8 + object.userData.phase) * 0.1
      })
      renderer.render(scene, camera)
    }
    const animate = (time) => {
      frame = 0
      if (!canAnimate()) {
        draw(time)
        return
      }
      draw(time)
      frame = window.requestAnimationFrame(animate)
    }
    const syncAnimation = () => {
      if (canAnimate()) {
        if (!frame) frame = window.requestAnimationFrame(animate)
        return
      }
      if (frame) window.cancelAnimationFrame(frame)
      frame = 0
      renderer.render(scene, camera)
    }
    const resize = () => {
      const { width, height } = host.getBoundingClientRect()
      if (!width || !height) return
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      syncAnimation()
    }
    const onPointerMove = (event) => {
      pointerX = (event.clientX / window.innerWidth - 0.5) * 2
      pointerY = (event.clientY / window.innerHeight - 0.5) * 2
      targetX = pointerX * 0.12
      targetY = -pointerY * 0.08
    }
    const onVisibilityChange = () => syncAnimation()

    const observer = 'IntersectionObserver' in window
      ? new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        syncAnimation()
      }, { threshold: 0.05 })
      : null
    observer?.observe(host)
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisibilityChange)
    if (!reducedMotion && finePointer) window.addEventListener('pointermove', onPointerMove, { passive: true })
    resize()
    syncAnimation()

    return () => {
      disposed = true
      if (frame) window.cancelAnimationFrame(frame)
      observer?.disconnect()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      if (!reducedMotion && finePointer) window.removeEventListener('pointermove', onPointerMove)
      const geometries = new Set()
      const materials = new Set()
      scene.traverse((object) => {
        if (object.geometry) geometries.add(object.geometry)
        if (object.material) {
          for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
            materials.add(material)
            if (material.map) material.map.dispose()
          }
        }
      })
      geometries.forEach((geometry) => geometry.dispose())
      materials.forEach((material) => material.dispose())
      renderer.dispose()
    }
  }, [reducedMotion])

  return <canvas className="services-orbital-canvas" ref={canvasRef} aria-hidden="true" />
}
