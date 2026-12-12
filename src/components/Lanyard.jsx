import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import QRCode from 'qrcode'
import { profile, socials } from '../data/profile.js'

const HALF_HEIGHT = 3
const CAMERA_Z = HALF_HEIGHT / Math.tan(THREE.MathUtils.degToRad(15))
const SEGMENTS = 9
const SEGMENT_LENGTH = (HALF_HEIGHT * 0.55) / SEGMENTS
const CARD_HEIGHT = HALF_HEIGHT * 0.98
const CARD_WIDTH = CARD_HEIGHT * 0.66
const STRAP_WIDTH = 0.3
const GRAVITY = 12
const DAMPING = 0.996
const STEP = 1 / 120
const ITERATIONS = 8
const FLIP_STIFFNESS = 44
const FLIP_DAMPING = 7.5
const CLICK_DISTANCE = 6
const INK = '#07080c'
const NAVY = '#1a2440'
const TAG_NAVY = '#17213b'
const BAND_NAVY = '#131c35'
const CREAM = '#ece6d4'
const PAPER = '#f4efe0'
const DISPLAY = 'Anton, Impact, sans-serif'
const BODY = 'Inter, sans-serif'
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
const githubLink = socials.find((item) => item.id === 'github')
const qrCode = QRCode.create(githubLink.href, { errorCorrectionLevel: 'M' })

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function setFont(ctx, size, family, weight = 400) {
  ctx.font = `${weight} ${size}px ${family}`
}

function fitText(ctx, text, x, y, maxWidth, size, family, { align = 'left', weight = 400, fill = false } = {}) {
  setFont(ctx, size, family, weight)
  const ratio = maxWidth / ctx.measureText(text).width
  setFont(ctx, size * (fill ? ratio : Math.min(1, ratio)), family, weight)
  ctx.textAlign = align
  ctx.fillText(text, x, y)
}

function paintShell(ctx, W, H) {
  roundRect(ctx, 0, 0, W, H, 58)
  const shell = ctx.createLinearGradient(0, 0, W, H)
  shell.addColorStop(0, '#2a2e3a')
  shell.addColorStop(0.5, INK)
  shell.addColorStop(1, '#171a23')
  ctx.fillStyle = shell
  ctx.fill()

  roundRect(ctx, 20, 20, W - 40, H - 40, 40)
  ctx.fillStyle = CREAM
  ctx.fill()

  ctx.save()
  roundRect(ctx, 20, 20, W - 40, H - 40, 40)
  ctx.clip()
  ctx.strokeStyle = 'rgba(26, 36, 64, 0.08)'
  ctx.lineWidth = 1
  for (let x = 20; x < W; x += 26) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, H)
    ctx.stroke()
  }
  for (let y = 20; y < H; y += 26) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(W, y)
    ctx.stroke()
  }
  ctx.restore()

  roundRect(ctx, W / 2 - 95, 34, 190, 30, 15)
  ctx.fillStyle = INK
  ctx.fill()
}

function paintSheen(ctx, W, H) {
  ctx.save()
  roundRect(ctx, 20, 20, W - 40, H - 40, 40)
  ctx.clip()
  const sheen = ctx.createLinearGradient(0, 0, W, H * 0.6)
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.18)')
  sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = sheen
  ctx.fillRect(0, 0, W, H)
  ctx.restore()
}

function cornerFrame(ctx, x, y, w, h) {
  ctx.strokeStyle = NAVY
  ctx.lineWidth = 2
  ctx.strokeRect(x, y, w, h)
  ctx.fillStyle = INK
  for (const [cx, cy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) {
    ctx.beginPath()
    ctx.arc(cx, cy, 6, 0, Math.PI * 2)
    ctx.fill()
  }
}

function drawOcean(ctx, x, y, w, h) {
  ctx.save()
  roundRect(ctx, x, y, w, h, 4)
  ctx.clip()
  const sea = ctx.createLinearGradient(0, y, 0, y + h)
  sea.addColorStop(0, '#2c5577')
  sea.addColorStop(1, '#0d1b2b')
  ctx.fillStyle = sea
  ctx.fillRect(x, y, w, h)
  ctx.strokeStyle = 'rgba(190, 220, 245, 0.22)'
  ctx.lineWidth = 3
  for (let row = 0; row * 34 < h; row++) {
    const baseY = y + 20 + row * 34
    ctx.beginPath()
    for (let i = 0; i <= 24; i++) {
      const px = x + (w * i) / 24
      const py = baseY + Math.sin((i / 24) * Math.PI * 4 + row * 0.7) * 9
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.stroke()
  }
  ctx.restore()
}

function drawSilhouette(ctx, x, y, w, h) {
  const cx = x + w / 2
  ctx.save()
  roundRect(ctx, x, y, w, h, 4)
  ctx.clip()
  ctx.fillStyle = 'rgba(12, 20, 36, 0.55)'
  ctx.beginPath()
  ctx.arc(cx, y + h * 0.36, w * 0.19, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(cx, y + h * 1.02, w * 0.42, h * 0.5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawContain(ctx, image, x, y, w, h) {
  const scale = Math.min(w / image.naturalWidth, h / image.naturalHeight)
  const dw = image.naturalWidth * scale
  const dh = image.naturalHeight * scale
  ctx.drawImage(image, x + (w - dw) / 2, y + h - dh, dw, dh)
}

function drawChromeLoop(ctx, cx, cy, r, startAngle, endAngle) {
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineWidth = 16
  const chrome = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r)
  chrome.addColorStop(0, '#f8fafc')
  chrome.addColorStop(0.45, '#8b93a1')
  chrome.addColorStop(0.7, '#e2e8f0')
  chrome.addColorStop(1, '#4b5563')
  ctx.strokeStyle = chrome
  ctx.beginPath()
  ctx.arc(cx, cy, r, startAngle, endAngle)
  ctx.stroke()
  ctx.restore()
}

function drawStripes(ctx, x, y, w, h) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()
  ctx.fillStyle = PAPER
  ctx.fillRect(x, y, w, h)
  ctx.fillStyle = INK
  for (let offset = -h; offset < w + h; offset += 24) {
    ctx.beginPath()
    ctx.moveTo(x + offset, y + h)
    ctx.lineTo(x + offset + h, y)
    ctx.lineTo(x + offset + h + 12, y)
    ctx.lineTo(x + offset + 12, y + h)
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()
}

function drawQr(ctx, qr, x, y, size) {
  const count = qr.modules.size
  const quiet = 2
  const cell = size / (count + quiet * 2)
  ctx.fillStyle = NAVY
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (qr.modules.get(row, col)) {
        ctx.fillRect(x + (col + quiet) * cell, y + (row + quiet) * cell, cell + 0.3, cell + 0.3)
      }
    }
  }
}

function paintCard(canvas, photo) {
  const ctx = canvas.getContext('2d')
  const { width: W, height: H } = canvas
  ctx.clearRect(0, 0, W, H)
  ctx.textBaseline = 'middle'
  paintShell(ctx, W, H)

  roundRect(ctx, 48, 96, 214, 60, 6)
  ctx.fillStyle = TAG_NAVY
  ctx.fill()
  ctx.fillStyle = PAPER
  fitText(ctx, 'FULLSTACK', 155, 127, 180, 40, DISPLAY, { align: 'center' })

  ctx.beginPath()
  ctx.arc(W - 252, 126, 36, 0, Math.PI * 2)
  ctx.fillStyle = TAG_NAVY
  ctx.fill()
  ctx.fillStyle = PAPER
  setFont(ctx, 24, BODY, 800)
  ctx.textAlign = 'center'
  ctx.fillText('AD', W - 252, 127)

  ctx.fillStyle = NAVY
  setFont(ctx, 19, BODY, 800)
  ctx.textAlign = 'right'
  ctx.fillText('UNIVERSITAS', W - 52, 104)
  ctx.fillText('AMIKOM', W - 52, 126)
  ctx.fillText('YOGYAKARTA', W - 52, 148)

  ctx.save()
  ctx.translate(48, 260)
  ctx.scale(1, 1.05)
  ctx.fillStyle = NAVY
  fitText(ctx, 'DEVELOPER', 0, 0, W - 96, 180, DISPLAY, { fill: true })
  ctx.restore()

  cornerFrame(ctx, 46, 300, 462, 540)
  cornerFrame(ctx, W - 134, 300, 84, 540)
  drawOcean(ctx, 66, 430, 250, 380)

  if (photo) {
    drawContain(ctx, photo, 60, 250, 450, 580)
  } else {
    drawSilhouette(ctx, 60, 250, 450, 580)
  }

  ctx.save()
  ctx.translate(W - 92, 570)
  ctx.rotate(-Math.PI / 2)
  ctx.fillStyle = NAVY
  fitText(ctx, 'SISTEM INFORMASI', 0, 0, 500, 74, DISPLAY, { align: 'center' })
  ctx.restore()

  ctx.save()
  ctx.shadowColor = 'rgba(0, 0, 0, 0.35)'
  ctx.shadowBlur = 10
  ctx.shadowOffsetY = 4
  roundRect(ctx, 70, 782, 430, 58, 4)
  ctx.fillStyle = PAPER
  ctx.fill()
  ctx.restore()
  ctx.fillStyle = INK
  fitText(ctx, profile.name.toUpperCase(), 90, 811, 392, 40, DISPLAY)

  roundRect(ctx, 22, 866, W - 44, 114, 40)
  ctx.fillStyle = BAND_NAVY
  ctx.fill()
  ctx.fillStyle = PAPER
  fitText(ctx, 'PORTFOLIO', 88, 928, 300, 92, DISPLAY)
  setFont(ctx, 20, BODY, 600)
  ctx.textAlign = 'right'
  ctx.fillText('Klaten,', W - 112, 910)
  ctx.fillText('Indonesia', W - 112, 936)

  drawChromeLoop(ctx, 40, 896, 42, Math.PI * 0.35, Math.PI * 1.85)
  drawChromeLoop(ctx, W - 40, 896, 42, Math.PI * 1.15, Math.PI * 2.65)

  paintSheen(ctx, W, H)
}

function paintCardBack(canvas) {
  const ctx = canvas.getContext('2d')
  const { width: W, height: H } = canvas
  ctx.clearRect(0, 0, W, H)
  ctx.textBaseline = 'middle'
  paintShell(ctx, W, H)

  drawStripes(ctx, 44, 96, 40, 62)
  roundRect(ctx, 84, 96, 230, 62, 4)
  ctx.fillStyle = PAPER
  ctx.fill()
  ctx.fillStyle = NAVY
  fitText(ctx, 'SCAN HERE', 199, 127, 200, 42, DISPLAY, { align: 'center' })

  ctx.beginPath()
  ctx.arc(W - 100, 126, 36, 0, Math.PI * 2)
  ctx.fillStyle = TAG_NAVY
  ctx.fill()
  ctx.fillStyle = PAPER
  setFont(ctx, 24, BODY, 800)
  ctx.textAlign = 'center'
  ctx.fillText('AD', W - 100, 127)
  ctx.fillStyle = NAVY
  setFont(ctx, 17, BODY, 800)
  ctx.textAlign = 'right'
  ctx.fillText('UNIVERSITAS', W - 150, 104)
  ctx.fillText('AMIKOM', W - 150, 126)
  ctx.fillText('YOGYAKARTA', W - 150, 148)

  roundRect(ctx, 96, 230, 440, 560, 18)
  ctx.fillStyle = TAG_NAVY
  ctx.fill()
  roundRect(ctx, 110, 244, 412, 532, 12)
  ctx.strokeStyle = 'rgba(244, 239, 224, 0.28)'
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.fillStyle = PAPER
  fitText(ctx, 'HUBUNGI SAYA', 316, 300, 380, 58, DISPLAY, { align: 'center' })
  roundRect(ctx, 166, 350, 300, 300, 10)
  ctx.fillStyle = PAPER
  ctx.fill()
  drawQr(ctx, qrCode, 166, 350, 300)
  fitText(ctx, githubLink.value, 316, 698, 380, 26, BODY, { align: 'center', weight: 700 })

  drawStripes(ctx, 48, 230, 34, 560)

  ctx.save()
  ctx.translate(W - 80, 510)
  ctx.rotate(-Math.PI / 2)
  ctx.fillStyle = NAVY
  fitText(ctx, 'CREATIVE WEB DEVELOPER', 0, 0, 540, 58, DISPLAY, { align: 'center' })
  ctx.restore()

  roundRect(ctx, 22, 826, W - 44, 154, 40)
  ctx.fillStyle = BAND_NAVY
  ctx.fill()
  ctx.fillStyle = PAPER
  fitText(ctx, profile.name.toUpperCase(), W / 2, 884, 560, 58, DISPLAY, { align: 'center' })
  setFont(ctx, 24, BODY, 600)
  ctx.textAlign = 'center'
  ctx.fillText(profile.roles[1], W / 2, 936)

  paintSheen(ctx, W, H)
}

function paintStrap(canvas) {
  const ctx = canvas.getContext('2d')
  const { width: W, height: H } = canvas
  ctx.fillStyle = '#101218'
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = '#2a2d36'
  ctx.fillRect(0, 0, W, 10)
  ctx.fillRect(0, H - 10, W, 10)
  ctx.fillStyle = '#f1f5f9'
  ctx.textBaseline = 'middle'
  fitText(ctx, profile.name.toUpperCase(), 30, H / 2, 860, 84, BODY, { weight: 800 })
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

    const backCanvas = document.createElement('canvas')
    backCanvas.width = 660
    backCanvas.height = 1000
    const backTexture = new THREE.CanvasTexture(backCanvas)
    backTexture.colorSpace = THREE.SRGBColorSpace
    backTexture.anisotropy = renderer.capabilities.getMaxAnisotropy()

    const strapCanvas = document.createElement('canvas')
    strapCanvas.width = 1024
    strapCanvas.height = 192
    const strapTexture = new THREE.CanvasTexture(strapCanvas)
    strapTexture.colorSpace = THREE.SRGBColorSpace
    strapTexture.wrapS = THREE.RepeatWrapping

    const cardMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(CARD_WIDTH, CARD_HEIGHT),
      new THREE.MeshStandardMaterial({ map: cardTexture, roughness: 0.5, alphaTest: 0.5 }),
    )
    cardMesh.position.set(0, -CARD_HEIGHT / 2 - 0.06, 0.01)

    const backMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(CARD_WIDTH, CARD_HEIGHT),
      new THREE.MeshStandardMaterial({ map: backTexture, roughness: 0.5, alphaTest: 0.5 }),
    )
    backMesh.position.set(0, -CARD_HEIGHT / 2 - 0.06, -0.01)
    backMesh.rotation.y = Math.PI

    const flipper = new THREE.Group()
    flipper.add(cardMesh, backMesh)

    const clipGeometry = new THREE.BoxGeometry(0.34, 0.14, 0.08)
    const chromeMaterial = new THREE.MeshStandardMaterial({ color: 0xc7ced9, metalness: 0.6, roughness: 0.3 })
    const clip = new THREE.Mesh(clipGeometry, chromeMaterial)
    clip.position.set(0, -0.02, 0.04)

    const ringGeometry = new THREE.TorusGeometry(0.07, 0.018, 12, 32)
    const ring = new THREE.Mesh(ringGeometry, chromeMaterial)
    ring.position.set(0, -0.16, 0.03)

    const cardGroup = new THREE.Group()
    cardGroup.add(flipper, clip, ring)
    scene.add(cardGroup)

    const strapGeometry = new THREE.BufferGeometry()
    const strapPositions = new Float32Array((SEGMENTS + 1) * 6)
    const strapUvs = new Float32Array((SEGMENTS + 1) * 4)
    const strapIndex = []
    for (let i = 0; i <= SEGMENTS; i++) {
      const u = (1 - i / SEGMENTS) * 0.9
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
    const cardTargets = [cardMesh, backMesh]
    let dragging = false
    let pressStart = null
    let pointerX = 0
    let tilt = 0
    let flipAngle = 0
    let flipVelocity = 0
    let flipTarget = 0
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
      const half = STRAP_WIDTH / 2
      for (let i = 0; i <= SEGMENTS; i++) {
        const before = points[Math.max(i - 1, 0)]
        const after = points[Math.min(i + 1, SEGMENTS)]
        tangent.subVectors(after, before)
        const length = Math.hypot(tangent.x, tangent.y) || 1
        const sx = (-tangent.y / length) * half
        const sy = (tangent.x / length) * half
        const twist = flipAngle * (i / SEGMENTS)
        const cos = Math.cos(twist)
        const sin = Math.sin(twist)
        const p = points[i]
        strapPositions.set(
          [p.x + sx * cos, p.y + sy * cos, 0.02 + half * sin, p.x - sx * cos, p.y - sy * cos, 0.02 - half * sin],
          i * 6,
        )
      }
      strapGeometry.attributes.position.needsUpdate = true

      const top = points[SEGMENTS]
      down.subVectors(top, points[SEGMENTS - 1]).normalize()
      cardGroup.position.copy(top)
      cardGroup.rotation.z = Math.atan2(down.x, -down.y)
      tilt += (pointerX * 0.25 - tilt) * 0.08
      cardGroup.rotation.y = tilt
      flipper.rotation.y = flipAngle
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
        const acceleration = FLIP_STIFFNESS * (flipTarget - flipAngle) - FLIP_DAMPING * flipVelocity
        flipVelocity += acceleration * delta
        flipAngle += flipVelocity * delta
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
      if (raycaster.intersectObjects(cardTargets, false).length === 0) return
      dragging = true
      pressStart = { x: event.clientX, y: event.clientY }
      dragTarget.copy(points[SEGMENTS])
      container.setPointerCapture(event.pointerId)
      container.style.cursor = 'grabbing'
    }

    function onPointerMove(event) {
      updatePointer(event)
      if (dragging) {
        if (raycaster.ray.intersectPlane(groundPlane, hit)) dragTarget.copy(hit)
        return
      }
      container.style.cursor = raycaster.intersectObjects(cardTargets, false).length ? 'grab' : ''
    }

    function onPointerUp(event) {
      if (!dragging) return
      dragging = false
      container.style.cursor = ''
      if (container.hasPointerCapture(event.pointerId)) container.releasePointerCapture(event.pointerId)
      if (pressStart && Math.hypot(event.clientX - pressStart.x, event.clientY - pressStart.y) < CLICK_DISTANCE) {
        flipTarget = flipTarget === 0 ? Math.PI : 0
        if (reduceMotion) {
          flipAngle = flipTarget
          flipVelocity = 0
        }
      }
      pressStart = null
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
        await Promise.all([
          document.fonts.load('400 100px Anton'),
          document.fonts.load('800 40px Inter'),
          document.fonts.load('600 40px Inter'),
          document.fonts.load('700 40px Inter'),
        ])
      } catch {
        // Tekstur tetap bisa dibuat dengan font cadangan.
      }
      if (disposed) return
      paintCard(cardCanvas, loadedPhoto)
      cardTexture.needsUpdate = true
      paintCardBack(backCanvas)
      backTexture.needsUpdate = true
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
      backTexture.dispose()
      strapTexture.dispose()
      cardMesh.geometry.dispose()
      cardMesh.material.dispose()
      backMesh.geometry.dispose()
      backMesh.material.dispose()
      clipGeometry.dispose()
      ringGeometry.dispose()
      chromeMaterial.dispose()
      strapGeometry.dispose()
      strapMaterial.dispose()
      renderer.dispose()
      canvas.remove()
    }
  }, [])

  return <div ref={containerRef} aria-hidden="true" className="absolute inset-0 select-none" />
}
