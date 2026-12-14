import * as THREE from 'three'

export function createHeroScene(canvas, reducedMotion, entered) {
  const isMobile = window.innerWidth <= 760
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !isMobile,
    powerPreference: 'low-power',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 100)
  let targetCameraZ = entered ? 9 : 14
  let enteredSite = entered
  let homeRouteActive = window.location.pathname === '/'
  let aboutRouteActive = window.location.pathname === '/about'
  let frame = 0
  camera.position.z = targetCameraZ

  const sceneGroup = new THREE.Group()
  sceneGroup.position.x = isMobile ? 0 : 4.1
  sceneGroup.scale.setScalar(isMobile ? 0.7 : 1)
  scene.add(sceneGroup)

  const globe = new THREE.Group()
  sceneGroup.add(globe)

  const globeRadius = 2.05
  const nodeCount = isMobile ? 58 : 124
  const nodePositions = new Float32Array(nodeCount * 3)
  const nodeColors = new Float32Array(nodeCount * 3)
  const connections = []
  const connectionLimit = isMobile ? 1.13 : 1.02
  const palette = [
    new THREE.Color(0xe5b7ff),
    new THREE.Color(0xd94fd9),
    new THREE.Color(0x9d73ff),
  ]
  const goldenAngle = Math.PI * (3 - Math.sqrt(5))

  for (let index = 0; index < nodeCount; index += 1) {
    const y = 1 - ((index + 0.5) / nodeCount) * 2
    const ringRadius = Math.sqrt(1 - y * y)
    const angle = goldenAngle * index
    const x = Math.cos(angle) * ringRadius
    const z = Math.sin(angle) * ringRadius
    const offset = index * 3
    nodePositions[offset] = x * globeRadius
    nodePositions[offset + 1] = y * globeRadius
    nodePositions[offset + 2] = z * globeRadius

    const color = palette[index % palette.length]
    nodeColors[offset] = color.r
    nodeColors[offset + 1] = color.g
    nodeColors[offset + 2] = color.b

    for (let other = 0; other < index; other += 1) {
      const otherOffset = other * 3
      const dx = nodePositions[offset] - nodePositions[otherOffset]
      const dy = nodePositions[offset + 1] - nodePositions[otherOffset + 1]
      const dz = nodePositions[offset + 2] - nodePositions[otherOffset + 2]
      if (dx * dx + dy * dy + dz * dz < connectionLimit * connectionLimit) {
        connections.push(
          nodePositions[offset], nodePositions[offset + 1], nodePositions[offset + 2],
          nodePositions[otherOffset], nodePositions[otherOffset + 1], nodePositions[otherOffset + 2],
        )
      }
    }
  }

  const networkGeometry = new THREE.BufferGeometry()
  networkGeometry.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3))
  networkGeometry.setAttribute('color', new THREE.BufferAttribute(nodeColors, 3))
  const network = new THREE.Points(
    networkGeometry,
    new THREE.PointsMaterial({
      size: isMobile ? 0.052 : 0.058,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      sizeAttenuation: true,
    }),
  )
  globe.add(network)

  const glow = new THREE.Points(
    networkGeometry,
    new THREE.PointsMaterial({
      color: 0xd94fd9,
      size: isMobile ? 0.12 : 0.14,
      transparent: true,
      opacity: 0.16,
      sizeAttenuation: true,
      depthWrite: false,
    }),
  )
  globe.add(glow)

  const connectionGeometry = new THREE.BufferGeometry()
  connectionGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(connections, 3),
  )
  const connectionLines = new THREE.LineSegments(
    connectionGeometry,
    new THREE.LineBasicMaterial({
      color: 0xb65cff,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    }),
  )
  globe.add(connectionLines)

  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(globeRadius * 0.985, 26, 18),
    new THREE.MeshBasicMaterial({
      color: 0x7b3ff2,
      wireframe: true,
      transparent: true,
      opacity: 0.075,
      depthWrite: false,
    }),
  )
  globe.add(shell)

  const orbitGroup = new THREE.Group()
  sceneGroup.add(orbitGroup)
  const orbitSpecs = [
    { radius: 2.9, tube: 0.009, color: 0xe9a8ff, opacity: 0.25, x: 0.42, y: 0.18 },
    { radius: 3.28, tube: 0.012, color: 0x9d73ff, opacity: 0.22, x: -0.5, y: -0.24 },
    { radius: 3.62, tube: 0.008, color: 0xd94fd9, opacity: 0.18, x: 0.2, y: 0.68 },
  ]
  orbitSpecs.forEach((spec) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(spec.radius, spec.tube, 8, 128),
      new THREE.MeshBasicMaterial({
        color: spec.color,
        transparent: true,
        opacity: spec.opacity,
        depthWrite: false,
      }),
    )
    ring.rotation.x = spec.x
    ring.rotation.y = spec.y
    orbitGroup.add(ring)
  })

  const floaterSpecs = [
    { geometry: new THREE.OctahedronGeometry(0.23, 0), color: 0xd94fd9, x: 3.45, y: 1.2, z: 0.1 },
    { geometry: new THREE.IcosahedronGeometry(0.2, 0), color: 0xb49aff, x: -3.2, y: -1.05, z: 0.55 },
    { geometry: new THREE.BoxGeometry(0.3, 0.3, 0.3), color: 0xe5b7ff, x: 0.6, y: 3.2, z: -0.35 },
    { geometry: new THREE.TorusGeometry(0.2, 0.035, 6, 24), color: 0x9d73ff, x: -0.65, y: -3.4, z: -0.5 },
  ]
  const floaters = floaterSpecs.map((spec, index) => {
    const material = new THREE.MeshBasicMaterial({
      color: spec.color,
      wireframe: true,
      transparent: true,
      opacity: 0.58,
    })
    const mesh = new THREE.Mesh(spec.geometry, material)
    mesh.position.set(spec.x, spec.y, spec.z)
    mesh.userData.floatOrigin = spec.y
    mesh.userData.floatPhase = index * 1.7
    mesh.userData.floatSpeed = 0.45 + index * 0.11
    sceneGroup.add(mesh)
    return mesh
  })

  const storyCubes = new THREE.Group()
  storyCubes.position.set(isMobile ? 0 : -7.2, 0.05, 0)
  storyCubes.visible = false
  sceneGroup.add(storyCubes)
  const storyCubeSpecs = [
    { size: 1.28, color: 0xc7a3ff, x: -0.5, y: 0.05, z: 0.05 },
    { size: 0.86, color: 0xd94fd9, x: 0.48, y: -0.33, z: 0.45 },
    { size: 0.7, color: 0x8c79ff, x: 0.03, y: 0.68, z: -0.52 },
  ]
  storyCubeSpecs.forEach((spec) => {
    const geometry = new THREE.BoxGeometry(spec.size, spec.size, spec.size)
    const cube = new THREE.Mesh(
      geometry,
      new THREE.MeshBasicMaterial({
        color: spec.color,
        transparent: true,
        opacity: 0.075,
        depthWrite: false,
      }),
    )
    cube.position.set(spec.x, spec.y, spec.z)
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(geometry),
      new THREE.LineBasicMaterial({
        color: spec.color,
        transparent: true,
        opacity: 0.8,
      }),
    )
    cube.add(edges)
    storyCubes.add(cube)
  })
  const storyOrbit = new THREE.Mesh(
    new THREE.TorusGeometry(2.05, 0.012, 8, 120),
    new THREE.MeshBasicMaterial({
      color: 0xd94fd9,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    }),
  )
  storyOrbit.rotation.set(0.82, 0.16, -0.28)
  storyCubes.add(storyOrbit)
  const storyParticles = new Float32Array((isMobile ? 18 : 32) * 3)
  for (let index = 0; index < storyParticles.length; index += 3) {
    const seed = index / 3
    storyParticles[index] = (Math.sin(seed * 12.9898) * 1.4)
    storyParticles[index + 1] = (Math.cos(seed * 7.233) * 1.55)
    storyParticles[index + 2] = (Math.sin(seed * 3.17) * 1.1) - 0.4
  }
  const storyParticleGeometry = new THREE.BufferGeometry()
  storyParticleGeometry.setAttribute('position', new THREE.BufferAttribute(storyParticles, 3))
  const storyParticleField = new THREE.Points(
    storyParticleGeometry,
    new THREE.PointsMaterial({
      color: 0xe9a8ff,
      size: 0.045,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    }),
  )
  storyCubes.add(storyParticleField)

  let targetRotationX = 0
  let targetRotationY = 0
  const onPointerMove = (event) => {
    targetRotationY = ((event.clientX / (window.innerWidth || 1)) * 2 - 1) * 0.26
    targetRotationX = ((event.clientY / (window.innerHeight || 1)) * 2 - 1) * 0.16
  }
  const onPortalEnter = () => {
    enteredSite = true
    targetCameraZ = 9
  }

  let aboutSceneMode = ''
  let lastAboutSceneCheck = 0
  let scrollFrame = 0
  const sectionIsInFocus = (id) => {
    const element = document.getElementById(id)
    if (!element) return false
    const rect = element.getBoundingClientRect()
    return rect.top < window.innerHeight * 0.82 && rect.bottom > window.innerHeight * 0.18
  }
  const updateAboutSceneMode = () => {
    const nextMode = aboutRouteActive
      ? (sectionIsInFocus('about-story') ? 'story' : sectionIsInFocus('about-hero') ? 'hero' : 'hidden')
      : 'global'
    if (nextMode === aboutSceneMode) return
    aboutSceneMode = nextMode
    const showGlobe = nextMode === 'global' || nextMode === 'hero'
    globe.visible = showGlobe
    orbitGroup.visible = showGlobe
    floaters.forEach((mesh) => { mesh.visible = showGlobe })
    storyCubes.visible = nextMode === 'story'
  }
  const shouldAnimate = () => (
    !reducedMotion && !document.hidden && (homeRouteActive || aboutRouteActive)
  )
  const renderStatic = () => renderer.render(scene, camera)
  const animate = () => {
    if (!shouldAnimate()) {
      frame = 0
      renderStatic()
      return
    }

    frame = requestAnimationFrame(animate)
    const now = performance.now()
    const elapsed = now * 0.001
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    const scrollProgress = Math.min(1, window.scrollY / maxScroll)
    if (aboutRouteActive && now - lastAboutSceneCheck > 100) {
      lastAboutSceneCheck = now
      updateAboutSceneMode()
    }

    globe.rotation.y += 0.0018
    globe.rotation.x += 0.00055
    orbitGroup.rotation.y += 0.0009
    orbitGroup.rotation.z -= 0.00045
    sceneGroup.rotation.y += (targetRotationY + scrollProgress * 0.22 - sceneGroup.rotation.y) * 0.035
    sceneGroup.rotation.x += (targetRotationX - scrollProgress * 0.12 - sceneGroup.rotation.x) * 0.035
    floaters.forEach((mesh) => {
      mesh.rotation.x += 0.002
      mesh.rotation.y += 0.003
      mesh.position.y = mesh.userData.floatOrigin
        + Math.sin(elapsed * mesh.userData.floatSpeed + mesh.userData.floatPhase) * 0.12
    })
    storyCubes.rotation.y += 0.0012
    storyCubes.rotation.x += 0.00045

    const depthOffset = enteredSite ? scrollProgress * 0.9 : 0
    camera.position.z += ((targetCameraZ - depthOffset - camera.position.z) * 0.035)
    camera.position.y += (-scrollProgress * 0.42 - camera.position.y) * 0.035
    renderer.render(scene, camera)
  }
  const syncAnimation = () => {
    updateAboutSceneMode()
    if (shouldAnimate()) {
      if (!frame) frame = requestAnimationFrame(animate)
      return
    }
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    renderStatic()
  }
  const resize = () => {
    const width = canvas.clientWidth || window.innerWidth
    const height = canvas.clientHeight || window.innerHeight
    if (!width || !height) return
    const mobileLayout = width <= 760
    const desktopScale = Math.min(1, 0.72 + ((width - 760) / 680) * 0.28)
    sceneGroup.position.x = mobileLayout ? 0 : Math.min(4.1, (width / 1440) * 4.1)
    sceneGroup.scale.setScalar(mobileLayout ? 0.7 : desktopScale)
    storyCubes.position.x = mobileLayout ? 0 : -7.2
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    syncAnimation()
  }
  const onRouteChange = (event) => {
    const route = event.detail?.route
    homeRouteActive = route === '/'
    aboutRouteActive = route === '/about'
    syncAnimation()
  }
  const onScroll = () => {
    if (!aboutRouteActive || shouldAnimate() || scrollFrame) return
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0
      updateAboutSceneMode()
      renderStatic()
    })
  }
  const onVisibilityChange = () => syncAnimation()

  window.addEventListener('resize', resize)
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('portal:enter', onPortalEnter)
  window.addEventListener('route:changed', onRouteChange)
  document.addEventListener('visibilitychange', onVisibilityChange)
  if (!reducedMotion && hasFinePointer) {
    window.addEventListener('pointermove', onPointerMove, { passive: true })
  }
  resize()

  return () => {
    if (frame) cancelAnimationFrame(frame)
    if (scrollFrame) cancelAnimationFrame(scrollFrame)
    window.removeEventListener('resize', resize)
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('portal:enter', onPortalEnter)
    window.removeEventListener('route:changed', onRouteChange)
    document.removeEventListener('visibilitychange', onVisibilityChange)
    if (!reducedMotion && hasFinePointer) {
      window.removeEventListener('pointermove', onPointerMove)
    }
    sceneGroup.traverse((object) => {
      if (object.geometry) object.geometry.dispose()
      if (object.material) {
        if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose())
        else object.material.dispose()
      }
    })
    renderer.dispose()
  }
}
