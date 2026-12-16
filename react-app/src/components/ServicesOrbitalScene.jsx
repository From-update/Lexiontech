import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js'

const glassVertexShader = /* glsl */ `
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`

const glassFragmentShader = /* glsl */ `
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  uniform float uTime;

  void main() {
    vec3 normal = normalize(vNormalView);
    vec3 viewDir = normalize(vViewDir);
    float ndotv = clamp(dot(normal, viewDir), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 2.35);

    // Glossy upper specular crescent & crisp reflection arc
    vec3 keyDir = normalize(vec3(-0.28, 0.86, 0.43));
    vec3 halfVec = normalize(keyDir + viewDir);
    float specSharp = pow(max(dot(normal, halfVec), 0.0), 42.0);
    float specSoft = pow(max(dot(normal, keyDir), 0.0), 5.0) * (0.28 + 0.72 * fresnel);

    // Secondary rim & bottom caustic magenta bounce
    float bottomRim = pow(clamp(-normal.y, 0.0, 1.0), 1.8) * fresnel;
    float sideShimmer = 0.92 + 0.08 * sin(uTime * 1.4 + normal.x * 3.0);

    vec3 deepInterior = vec3(0.18, 0.05, 0.34);
    vec3 rimPurple = vec3(0.75, 0.25, 0.98);
    vec3 neonMagenta = vec3(0.95, 0.42, 0.98);
    vec3 highlight = vec3(1.0, 0.92, 1.0);

    vec3 color = deepInterior * (0.35 + 0.65 * fresnel);
    color += rimPurple * fresnel * 1.15 * sideShimmer;
    color += neonMagenta * bottomRim * 1.15;
    color += highlight * (specSharp * 0.95 + specSoft * 0.42);

    // Keep the center transparent so the LexionTech mark inside reads sharply
    float alpha = clamp(
      0.06 + fresnel * 0.86 + specSharp * 0.85 + specSoft * 0.28 + bottomRim * 0.45,
      0.06,
      0.96
    );

    gl_FragColor = vec4(color, alpha);
  }
`

const auraVertexShader = /* glsl */ `
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`

const auraFragmentShader = /* glsl */ `
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    float depthFacing = clamp(-dot(normalize(vNormalView), normalize(vViewDir)), 0.0, 1.0);
    float outerFade = smoothstep(0.0, 0.52, depthFacing);
    float centerHollow = mix(1.0, 0.16, smoothstep(0.52, 1.0, depthFacing));
    float intensity = pow(outerFade, 2.0) * centerHollow;
    vec3 glow = mix(vec3(0.55, 0.14, 0.92), vec3(0.92, 0.36, 0.98), outerFade);
    gl_FragColor = vec4(glow, clamp(intensity * 0.44, 0.0, 0.44));
  }
`

function createSoftGlowTexture(stops) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const gradient = ctx.createRadialGradient(128, 128, 4, 128, 128, 128)
  stops.forEach(([offset, color]) => gradient.addColorStop(offset, color))
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 256, 256)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export default function ServicesOrbitalScene() {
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
        powerPreference: 'high-performance',
      })
    } catch (error) {
      console.warn('[services] WebGL unavailable; displaying glass sphere fallback.', error)
      setWebglUnavailable(true)
      return undefined
    }

    const mobile = window.matchMedia('(max-width: 760px)').matches
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    renderer.setClearColor(0x000000, 0)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.35 : 2))
    renderer.domElement.className = 'services-orbital-canvas'
    renderer.domElement.setAttribute('aria-hidden', 'true')
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30)
    camera.position.set(0, 0, 4.95)

    const sphereRoot = new THREE.Group()
    scene.add(sphereRoot)

    // Backlight volumetric core aura (keeps center rich purple behind the symbol)
    const coreGlowTexture = createSoftGlowTexture([
      [0, 'rgba(218, 92, 255, 0.36)'],
      [0.42, 'rgba(138, 40, 212, 0.24)'],
      [0.78, 'rgba(72, 16, 128, 0.08)'],
      [1, 'rgba(20, 8, 36, 0)'],
    ])
    const coreHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: coreGlowTexture,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    coreHalo.scale.set(2.72, 2.72, 1)
    coreHalo.position.set(0, 0, -0.35)
    coreHalo.renderOrder = 1
    sphereRoot.add(coreHalo)

    // Subtle interior drifting particles inside the glass orb
    const particleCount = mobile ? 24 : 46
    const particlePositions = new Float32Array(particleCount * 3)
    const goldenAngle = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < particleCount; i += 1) {
      const t = (i + 0.5) / particleCount
      const radius = 0.46 + (i % 5) * 0.115
      const y = 1 - t * 2
      const rSlice = Math.sqrt(Math.max(0, 1 - y * y))
      const theta = goldenAngle * i
      particlePositions[i * 3] = Math.cos(theta) * rSlice * radius
      particlePositions[i * 3 + 1] = y * radius
      particlePositions[i * 3 + 2] = Math.sin(theta) * rSlice * radius
    }
    const particleGeo = new THREE.BufferGeometry()
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3))
    const dotTexture = createSoftGlowTexture([
      [0, 'rgba(255, 240, 255, 1)'],
      [0.35, 'rgba(229, 108, 255, 0.85)'],
      [1, 'rgba(171, 44, 179, 0)'],
    ])
    const innerParticles = new THREE.Points(
      particleGeo,
      new THREE.PointsMaterial({
        map: dotTexture,
        color: 0xf4b6ff,
        size: mobile ? 0.085 : 0.095,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    innerParticles.renderOrder = 2
    sphereRoot.add(innerParticles)

    // Original LexionTech symbol logo strictly locked to natural proportions
    const logoGroup = new THREE.Group()
    logoGroup.renderOrder = 3
    sphereRoot.add(logoGroup)

    const logoMaterial = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
    const logoMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.18), logoMaterial)
    logoMesh.renderOrder = 3
    logoGroup.add(logoMesh)

    const logoBacklight = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: coreGlowTexture,
        color: 0xe66bff,
        transparent: true,
        opacity: 0.34,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    logoBacklight.scale.set(1.65, 1.65, 1)
    logoBacklight.position.set(0, 0, -0.06)
    logoBacklight.renderOrder = 2
    logoGroup.add(logoBacklight)

    // Inner subtle orbital equator filament inside the glass shell
    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.96, 0.0055, 8, 96),
      new THREE.MeshBasicMaterial({
        color: 0xdf7cff,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    innerRing.rotation.set(1.18, 0.32, 0.14)
    innerRing.renderOrder = 2
    sphereRoot.add(innerRing)

    // Translucent refractive-style purple Fresnel glass sphere
    const glassUniforms = { uTime: { value: 0 } }
    const glassMaterial = new THREE.ShaderMaterial({
      vertexShader: glassVertexShader,
      fragmentShader: glassFragmentShader,
      uniforms: glassUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
    })
    const glassSphere = new THREE.Mesh(new THREE.SphereGeometry(1.06, 64, 48), glassMaterial)
    glassSphere.renderOrder = 4
    sphereRoot.add(glassSphere)

    // Outer glowing neon violet atmospheric aura
    const outerAura = new THREE.Mesh(
      new THREE.SphereGeometry(1.22, 48, 36),
      new THREE.ShaderMaterial({
        vertexShader: auraVertexShader,
        fragmentShader: auraFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
      }),
    )
    outerAura.renderOrder = 1
    sphereRoot.add(outerAura)

    let disposed = false
    const textureLoader = new THREE.TextureLoader()
    textureLoader.load(
      '/assets/logo-mark.png',
      (texture) => {
        if (disposed) {
          texture.dispose()
          return
        }
        texture.colorSpace = THREE.SRGBColorSpace
        texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
        const imgWidth = texture.image?.naturalWidth || texture.image?.width || 1
        const imgHeight = texture.image?.naturalHeight || texture.image?.height || 1
        const aspect = imgWidth / imgHeight
        const baseHeight = 1.14
        logoMesh.geometry.dispose()
        logoMesh.geometry = new THREE.PlaneGeometry(baseHeight * aspect, baseHeight)
        logoMaterial.map = texture
        logoMaterial.opacity = 1
        logoMaterial.needsUpdate = true
        renderer.render(scene, camera)
      },
      undefined,
      (error) => console.error('Unable to load the LexionTech symbol logo for Services.', error),
    )

    let frame = 0
    let visible = true
    let contextLost = false
    let targetX = 0
    let targetY = 0
    let rotX = 0
    let rotY = 0
    const canAnimate = () => !reducedMotion && !contextLost && !document.hidden && visible

    const draw = (time = 0) => {
      const elapsed = time * 0.001
      glassUniforms.uTime.value = elapsed
      rotY += (targetX - rotY) * 0.055
      rotX += (targetY - rotX) * 0.055

      innerParticles.rotation.y = elapsed * 0.16
      innerParticles.rotation.x = Math.sin(elapsed * 0.35) * 0.14
      innerRing.rotation.z = elapsed * 0.22
      innerRing.rotation.y = 0.32 + rotY * 0.35

      // Keep the original symbol logo clean, front-readable & responsive in 3D
      logoGroup.position.y = reducedMotion ? 0 : Math.sin(elapsed * 1.35) * 0.032
      logoGroup.rotation.y = reducedMotion ? 0 : Math.sin(elapsed * 0.58) * 0.11 + rotY * 0.42
      logoGroup.rotation.x = reducedMotion ? 0 : rotX * 0.32
      sphereRoot.rotation.y = rotY * 0.22
      sphereRoot.rotation.x = rotX * 0.16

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
      if (!contextLost) draw(performance.now())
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
      const normX = (event.clientX / (window.innerWidth || 1) - 0.5) * 2
      const normY = (event.clientY / (window.innerHeight || 1) - 0.5) * 2
      targetX = normX * 0.32
      targetY = normY * 0.22
    }

    const resetPointer = () => {
      targetX = 0
      targetY = 0
    }

    const onContextLost = (event) => {
      event.preventDefault()
      contextLost = true
      if (frame) window.cancelAnimationFrame(frame)
      frame = 0
      setWebglUnavailable(true)
    }

    const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize)
    resizeObserver?.observe(host)

    const intersectionObserver = typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        syncAnimation()
      }, { threshold: 0.05 })
    intersectionObserver?.observe(host)

    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', syncAnimation)
    renderer.domElement.addEventListener('webglcontextlost', onContextLost)
    if (!reducedMotion && finePointer) {
      window.addEventListener('pointermove', onPointerMove, { passive: true })
      window.addEventListener('blur', resetPointer)
    }
    resize()
    syncAnimation()

    return () => {
      disposed = true
      if (frame) window.cancelAnimationFrame(frame)
      resizeObserver?.disconnect()
      intersectionObserver?.disconnect()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', syncAnimation)
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost)
      if (!reducedMotion && finePointer) {
        window.removeEventListener('pointermove', onPointerMove)
        window.removeEventListener('blur', resetPointer)
      }
      const geometries = new Set()
      const materials = new Set()
      const textures = new Set()
      scene.traverse((object) => {
        if (object.geometry) geometries.add(object.geometry)
        if (object.material) {
          for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
            materials.add(material)
            if (material.map) textures.add(material.map)
          }
        }
      })
      geometries.forEach((geometry) => geometry.dispose())
      materials.forEach((material) => material.dispose())
      textures.forEach((texture) => texture.dispose())
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [reducedMotion])

  return (
    <div
      className={`services-sphere-mount${webglUnavailable ? ' is-fallback' : ''}`}
      ref={hostRef}
      role="img"
      aria-label="Glowing transparent purple 3D glass sphere containing the LexionTech symbol logo"
    >
      <div className="services-sphere-fallback" aria-hidden="true">
        <span className="services-sphere-fallback-glow" />
        <span className="services-sphere-fallback-rim" />
        <img src="/assets/logo-mark.png" alt="" />
      </div>
    </div>
  )
}
