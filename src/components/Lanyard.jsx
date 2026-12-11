import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const HALF_HEIGHT = 3
const CAMERA_Z = HALF_HEIGHT / Math.tan(THREE.MathUtils.degToRad(15))
const SEGMENTS = 9
const SEGMENT_LENGTH = (HALF_HEIGHT * 0.55) / SEGMENTS
const CARD_HEIGHT = HALF_HEIGHT * 0.98
const CARD_WIDTH = CARD_HEIGHT * 0.66
const STRAP_WIDTH = 0.26
const GRAVITY = 12
const DAMPING = 0.996
const STEP = 1 / 120
const ITERATIONS = 8
const INK = '#0b0d14'
const NAVY = '#1e3a8a'
const CREAM = '#ece6d6'
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function fitText(ctx, text, x, y, maxWidth, size, weight, align = 'left') {
  ctx.font = `${weight} ${size}px Inter, sans-serif`
  const scale = Math.min(1, maxWidth / ctx.measureText(text).width)
  ctx.font = `${weight} ${size * scale}px Inter, sans-serif`
  ctx.textAlign = align
  ctx.fillText(text, x, y)
}

function drawCover(ctx, image, x, y, w, h) {
  const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight)
  const sw = w / scale
  const sh = h / scale
  const sx = (image.naturalWidth - sw) / 2
  const sy = Math.max(0, (image.naturalHeight - sh) * 0.2)
  ctx.drawImage(image, sx, sy, sw, sh, x, y, w, h)
}

function paintCard(canvas, photo) {
  const ctx = canvas.getContext('2d')
  const { width: W, height: H } = canvas
  ctx.clearRect(0, 0, W, H)
  ctx.textBaseline = 'middle'

  roundRect(ctx, 0, 0, W, H, 56)
  ctx.fillStyle = INK
  ctx.fill()

  roundRect(ctx, 22, 22, W - 44, H - 44, 38)
  ctx.fillStyle = CREAM
  ctx.fill()

  roundRect(ctx, W / 2 - 80, 42, 160, 26, 13)
  ctx.fillStyle = INK
  ctx.fill()

  roundRect(ctx, 58, 104, 230, 54, 27)
  ctx.fillStyle = NAVY
  ctx.fill()
  ctx.fillStyle = '#f8fafc'
  ctx.font = '700 25px Inter, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('FULLSTACK', 173, 131)

  ctx.beginPath()
  ctx.arc(W - 100, 131, 38, 0, Math.PI * 2)
  ctx.fillStyle = NAVY
  ctx.fill()
  ctx.fillStyle = '#f8fafc'
  ctx.font = '800 26px Inter, sans-serif'
  ctx.fillText('AD', W - 100, 132)

  ctx.fillStyle = NAVY
  fitText(ctx, 'DEVELOPER', 58, 240, W - 116, 104, 900)

  roundRect(ctx, 58, 292, W - 116, 500, 22)
  const shade = ctx.createLinearGradient(0, 292, 0, 792)
  shade.addColorStop(0, '#1e40af')
  shade.addColorStop(1, '#0b1224')
  ctx.fillStyle = shade
  ctx.fill()

  ctx.save()
  roundRect(ctx, 58, 292, W - 116, 500, 22)
  ctx.clip()
  if (photo) {
    drawCover(ctx, photo, 58, 292, W - 116, 500)
  } else {
    ctx.fillStyle = 'rgba(248, 250, 252, 0.9)'
    ctx.font = '800 150px Inter, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('ADS', W / 2, 540)
  }
  ctx.restore()

  ctx.save()
  ctx.translate(W - 84, 540)
  ctx.rotate(-Math.PI / 2)
  ctx.fillStyle = '#f8fafc'
  ctx.font = '700 24px Inter, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('WEB & FULLSTACK', 0, 0)
  ctx.restore()

  roundRect(ctx, 58, 808, 470, 58, 10)
  ctx.fillStyle = '#f8fafc'
  ctx.fill()
  ctx.fillStyle = INK
  fitText(ctx, 'ADHIKA DWIKI SEPTIAN', 78, 837, 440, 28, 800)

  roundRect(ctx, 22, 888, W - 44, H - 910, 38)
  ctx.fillStyle = NAVY
  ctx.fill()
  ctx.fillStyle = '#f8fafc'
  fitText(ctx, 'PORTFOLIO', 58, 944, W - 116, 84, 900)
}

function paintStrap(canvas) {
  const ctx = canvas.getContext('2d')
  const { width: W, height: H } = canvas
  ctx.fillStyle = '#0c0f16'
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = '#334155'
  ctx.fillRect(0, 0, W, 8)
  ctx.fillRect(0, H - 8, W, 8)
  ctx.font = '700 50px Inter, sans-serif'
  ctx.fillStyle = '#e2e8f0'
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  const label = 'ADHIKA DWIKI SEPTIAN  •  WEB DEVELOPER  •  '
  const step = ctx.measureText(label).width
  for (let x = 0; x < W; x += step) {
    ctx.fillText(label, x, H / 2)
  }
}

export default function Lanyard() {
  const containerRef = useRef(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      return undefined
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(0x000000, 0)
    const canvas = renderer.domElement
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.display = 'block'
    container.appendChild(canvas)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
    camera.position.set(0, 0, CAMERA_Z)
    scene.add(new THREE.AmbientLight(0xffffff, 0.9))
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.2)
    keyLight.position.set(3, 5, 8)
    scene.add(keyLight)

    const anchor = new THREE.Vector3(0, HALF_HEIGHT, 0)
    const points = []
    const previous = []
    for (let i = 0; i <= SEGMENTS; i++) {
      const point = new THREE.Vector3(0, HALF_HEIGHT - i * SEGMENT_LENGTH, 0)
      points.push(point)
      previous.push(point.clone())
    }
    previous[SEGMENTS].x -= 0.004

    const cardCanvas = document.createElement('canvas')
    cardCanvas.width = 660
    cardCanvas.height = 1000
    const cardTexture = new THREE.CanvasTexture(cardCanvas)
    cardTexture.colorSpace = THREE.SRGBColorSpace
    cardTexture.anisotropy = renderer.capabilities.getMaxAnisotropy()

    const strapCanvas = document.createElement('canvas')
    strapCanvas.width = 1024
    strapCanvas.height = 128
    const strapTexture = new THREE.CanvasTexture(strapCanvas)
    strapTexture.colorSpace = THREE.SRGBColorSpace
    strapTexture.wrapS = THREE.RepeatWrapping

    const cardMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(CARD_WIDTH, CARD_HEIGHT),
      new THREE.MeshStandardMaterial({ map: cardTexture, roughness: 0.5, alphaTest: 0.5 }),
    )
    cardMesh.position.set(0, -CARD_HEIGHT / 2 - 0.06, 0.01)

    const clipGeometry = new THREE.BoxGeometry(0.34, 0.14, 0.08)
    const clipMaterial = new THREE.MeshStandardMaterial({ color: 0xc7ced9, metalness: 0.6, roughness: 0.3 })
    const clip = new THREE.Mesh(clipGeometry, clipMaterial)
    clip.position.set(0, -0.02, 0.04)

    const cardGroup = new THREE.Group()
    cardGroup.add(cardMesh, clip)
    scene.add(cardGroup)

    const strapGeometry = new THREE.BufferGeometry()
    const strapPositions = new Float32Array((SEGMENTS + 1) * 6)
    const strapUvs = new Float32Array((SEGMENTS + 1) * 4)
    const strapIndex = []
    for (let i = 0; i <= SEGMENTS; i++) {
      const u = (i / SEGMENTS) * 0.9
      strapUvs.set([u, 0, u, 1], i * 4)
    }
    for (let i = 0; i < SEGMENTS; i++) {
      const a = i * 2
      strapIndex.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
    strapGeometry.setAttribute('position', new THREE.BufferAttribute(strapPositions, 3))
    strapGeometry.setAttribute('uv', new THREE.BufferAttribute(strapUvs, 2))
    strapGeometry.setIndex(strapIndex)
    const strapMaterial = new THREE.MeshBasicMaterial({ map: strapTexture, side: THREE.DoubleSide })
    const strap = new THREE.Mesh(strapGeometry, strapMaterial)
    strap.frustumCulled = false
    scene.add(strap)

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    const hit = new THREE.Vector3()
    const dragTarget = new THREE.Vector3().copy(points[SEGMENTS])
    const tangent = new THREE.Vector3()
    const down = new THREE.Vector3()
    let dragging = false
    let pointerX = 0
    let tilt = 0
    let disposed = false
    let frameId = 0
    let accumulator = 0
    let last = performance.now()
    let inView = true
    let loadedPhoto = null

    const photo = new Image()
    photo.onload = () => {
      loadedPhoto = photo
      if (disposed) return
      paintCard(cardCanvas, loadedPhoto)
      cardTexture.needsUpdate = true
    }
    photo.src = '/profile.png'

    function simulate() {
      if (dragging) {
        const top = points[SEGMENTS]
        top.lerp(dragTarget, 0.2)
        previous[SEGMENTS].copy(top)
      }

      for (let i = 1; i <= SEGMENTS; i++) {
        const point = points[i]
        const prior = previous[i]
        const vx = (point.x - prior.x) * DAMPING
        const vy = (point.y - prior.y) * DAMPING
        prior.copy(point)
        point.x += vx
        point.y += vy - GRAVITY * STEP * STEP
      }

      for (let k = 0; k < ITERATIONS; k++) {
        points[0].copy(anchor)
        for (let i = 0; i < SEGMENTS; i++) {
          const a = points[i]
          const b = points[i + 1]
          const dx = b.x - a.x
          const dy = b.y - a.y
          const dist = Math.hypot(dx, dy) || 1e-6
          const diff = (dist - SEGMENT_LENGTH) / dist
          if (i === 0) {
            b.x -= dx * diff
            b.y -= dy * diff
          } else {
            const hx = dx * diff * 0.5
            const hy = dy * diff * 0.5
            a.x += hx
            a.y += hy
            b.x -= hx
            b.y -= hy
          }
        }
      }
    }

    function updateMeshes() {
      for (let i = 0; i <= SEGMENTS; i++) {
        const before = points[Math.max(i - 1, 0)]
        const after = points[Math.min(i + 1, SEGMENTS)]
        tangent.subVectors(after, before)
        const length = Math.hypot(tangent.x, tangent.y) || 1
        const sx = (-tangent.y / length) * (STRAP_WIDTH / 2)
        const sy = (tangent.x / length) * (STRAP_WIDTH / 2)
        const p = points[i]
        strapPositions.set([p.x + sx, p.y + sy, 0.02, p.x - sx, p.y - sy, 0.02], i * 6)
      }
      strapGeometry.attributes.position.needsUpdate = true

      const top = points[SEGMENTS]
      down.subVectors(top, points[SEGMENTS - 1]).normalize()
      cardGroup.position.copy(top)
      cardGroup.rotation.z = Math.atan2(down.x, -down.y)
      tilt += (pointerX * 0.25 - tilt) * 0.08
      cardGroup.rotation.y = tilt
    }

    function frame(now) {
      frameId = requestAnimationFrame(frame)
      if (!inView) {
        last = now
        return
      }
      const delta = Math.min((now - last) / 1000, 0.1)
      last = now
      if (!reduceMotion) {
        accumulator += delta
        while (accumulator >= STEP) {
          simulate()
          accumulator -= STEP
        }
      }
      updateMeshes()
      renderer.render(scene, camera)
    }

    function resize() {
      const width = container.clientWidth
      const height = container.clientHeight
      if (!width || !height) return
      const viewHalf = width < 640 ? HALF_HEIGHT * 0.87 : HALF_HEIGHT
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.position.z = viewHalf / Math.tan(THREE.MathUtils.degToRad(15))
      anchor.y = viewHalf
      camera.updateProjectionMatrix()
    }

    function updatePointer(event) {
      const rect = container.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width
      const y = (event.clientY - rect.top) / rect.height
      pointerX = x * 2 - 1
      pointer.set(x * 2 - 1, -(y * 2) + 1)
      raycaster.setFromCamera(pointer, camera)
    }

    function onPointerDown(event) {
      updatePointer(event)
      if (raycaster.intersectObject(cardMesh, false).length === 0) return
      dragging = true
      container.setPointerCapture(event.pointerId)
      container.style.cursor = 'grabbing'
    }

    function onPointerMove(event) {
      updatePointer(event)
      if (dragging) {
        if (raycaster.ray.intersectPlane(groundPlane, hit)) dragTarget.copy(hit)
        return
      }
      container.style.cursor = raycaster.intersectObject(cardMesh, false).length ? 'grab' : ''
    }

    function onPointerUp(event) {
      if (!dragging) return
      dragging = false
      container.style.cursor = ''
      if (container.hasPointerCapture(event.pointerId)) container.releasePointerCapture(event.pointerId)
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(container)
    resize()

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
    })
    visibilityObserver.observe(container)

    container.style.touchAction = 'pan-y'
    container.addEventListener('pointerdown', onPointerDown)
    container.addEventListener('pointermove', onPointerMove)
    container.addEventListener('pointerup', onPointerUp)
    container.addEventListener('pointercancel', onPointerUp)

    async function setup() {
      try {
        await Promise.all([document.fonts.load('800 40px Inter'), document.fonts.load('700 40px Inter')])
      } catch {
        // Texture tetap bisa dibuat dengan font cadangan.
      }
      if (disposed) return
      paintCard(cardCanvas, loadedPhoto)
      cardTexture.needsUpdate = true
      paintStrap(strapCanvas)
      strapTexture.needsUpdate = true
      frameId = requestAnimationFrame(frame)
    }
    setup()

    return () => {
      disposed = true
      cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      container.removeEventListener('pointerdown', onPointerDown)
      container.removeEventListener('pointermove', onPointerMove)
      container.removeEventListener('pointerup', onPointerUp)
      container.removeEventListener('pointercancel', onPointerUp)
      cardTexture.dispose()
      strapTexture.dispose()
      cardMesh.geometry.dispose()
      cardMesh.material.dispose()
      clipGeometry.dispose()
      clipMaterial.dispose()
      strapGeometry.dispose()
      strapMaterial.dispose()
      renderer.dispose()
      canvas.remove()
    }
  }, [])

  return <div ref={containerRef} aria-hidden="true" className="absolute inset-0 select-none" />
}
