import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import QRCode from 'qrcode'
import { profile, socials } from '../data/profile.js'
import { siteState } from '../hooks.js'

const VIEW_ANGLE = 30
const HALF_HEIGHT = 3
const ANCHOR_ABOVE = 0.05
const ANCHOR_RIGHT = 0.73
const CARD_HEIGHT = HALF_HEIGHT * 0.98
const CARD_WIDTH = CARD_HEIGHT * 0.66
const CARD_THICKNESS = 0.032
const HANG_Y = CARD_HEIGHT / 2 + 0.04
const ROPE_LENGTH = 1.5
const STRAP_WIDTH = 0.3
const STRAP_SAMPLES = 72
const ROPE_SEGMENTS = 4
const NODE_INVERSE_MASS = 20
const SOLVER_ITERATIONS = 2
const MAX_SUBSTEP = 1 / 960
const INTRO_SLIDE_MS = 100
const INTRO_SLIDE_WIDTHS = 1.15
const AUTO_FLIP_START = [6, 12]
const AUTO_FLIP_GAP = [8, 20]
const SETTINGS = { gravity: 1.2, damping: 0.35, elasticity: 0.7, breeze: 0.1 }
const CLICK_DISTANCE = 6
const INK = '#07080c'
const NAVY = '#1a2440'
const TAG_NAVY = '#17213b'
const BAND_NAVY = '#131c35'
const CREAM = '#ece6d4'
const PAPER = '#f4efe0'
const DISPLAY = 'Anton, Impact, sans-serif'
const BODY = 'Inter, sans-serif'
const githubLink = socials.find((item) => item.id === 'github') || socials[0]
const qrCode = QRCode.create(githubLink.href, { errorCorrectionLevel: 'M' })

const Z_AXIS = new THREE.Vector3(0, 0, 1)
const qTmpA = new THREE.Quaternion()
const qTmpB = new THREE.Quaternion()
const v1 = new THREE.Vector3()
const v2 = new THREE.Vector3()
const v3 = new THREE.Vector3()
const v4 = new THREE.Vector3()
const v5 = new THREE.Vector3()
const v6 = new THREE.Vector3()
const v7 = new THREE.Vector3()
const v8 = new THREE.Vector3()
const v9 = new THREE.Vector3()
const v10 = new THREE.Vector3()
const v11 = new THREE.Vector3()
const v12 = new THREE.Vector3()
const v13 = new THREE.Vector3()
const v14 = new THREE.Vector3()
const v15 = new THREE.Vector3()
const v16 = new THREE.Vector3()
const v17 = new THREE.Vector3()
const v18 = new THREE.Vector3()
const v19 = new THREE.Vector3()
const v20 = new THREE.Vector3()
const v21 = new THREE.Vector3()
const v22 = new THREE.Vector3()
const pin = new THREE.Vector3()

function buildParams(breezeEnabled) {
  const gravity = 40 * THREE.MathUtils.clamp(SETTINGS.gravity, 0, 3)
  const n = Math.max(gravity, 20)
  const elasticity = THREE.MathUtils.clamp(SETTINGS.elasticity, 0, 1)
  const damping = THREE.MathUtils.clamp(SETTINGS.damping, 0, 1)
  const lerp = (a, b, t) => a + (b - a) * t
  return {
    gravity,
    hold: n * lerp(2.2, 5.5, elasticity),
    stiffness: n * 10 * ROPE_SEGMENTS,
    spring: n * lerp(0.1, 0.4, elasticity) * ROPE_SEGMENTS,
    bandDamping: n * lerp(0.3, 0.08, elasticity) * ROPE_SEGMENTS,
    linearDrag: 0.25 * Math.pow(16, damping),
    angularDrag: 0.5 * Math.pow(12, damping),
    air: 0.15,
    broadside: 0.5,
    spinAir: 0.03,
    nodeDrag: 2,
    nodeAir: 0.2,
    twist: 30,
    twistDamping: 3,
    grip: 40,
    gripDamping: 6,
    breeze: breezeEnabled ? THREE.MathUtils.clamp(SETTINGS.breeze, 0, 1) : 0,
  }
}

function createPendant() {
  return {
    nodes: Array.from({ length: ROPE_SEGMENTS + 1 }, () => new THREE.Vector3()),
    previous: Array.from({ length: ROPE_SEGMENTS + 1 }, () => new THREE.Vector3()),
    velocities: Array.from({ length: ROPE_SEGMENTS + 1 }, () => new THREE.Vector3()),
    lengths: new Float64Array(ROPE_SEGMENTS),
    impulses: new Float64Array(ROPE_SEGMENTS),
    rest: 0.3,
    anchor: new THREE.Vector3(),
    body: {
      position: new THREE.Vector3(),
      previous: new THREE.Vector3(),
      velocity: new THREE.Vector3(),
      quaternion: new THREE.Quaternion(),
      previousQuaternion: new THREE.Quaternion(),
      angular: new THREE.Vector3(),
      mass: 1,
      inverseInertia: new THREE.Vector3(),
      hang: new THREE.Vector3(),
    },
    grab: null,
    turn: 0,
    twist: 0,
    twistRaw: 0,
  }
}

function applyInvInertia(body, vec, out) {
  qTmpA.copy(body.quaternion).invert()
  out.copy(vec).applyQuaternion(qTmpA)
  out.set(out.x * body.inverseInertia.x, out.y * body.inverseInertia.y, out.z * body.inverseInertia.z)
  return out.applyQuaternion(body.quaternion)
}

function integrateQuat(q, rot) {
  const { x, y, z, w } = q
  q.x += 0.5 * (rot.x * w + rot.y * z - rot.z * y)
  q.y += 0.5 * (rot.y * w + rot.z * x - rot.x * z)
  q.z += 0.5 * (rot.z * w + rot.x * y - rot.y * x)
  q.w += 0.5 * (-rot.x * x - rot.y * y - rot.z * z)
  q.normalize()
}

function effectiveInverseMass(body, offset, dir) {
  const r = v1.crossVectors(offset, dir)
  const angular = applyInvInertia(body, r, v2)
  return 1 / body.mass + r.dot(angular)
}

function applyBodyImpulse(body, offset, impulse) {
  body.position.addScaledVector(impulse, 1 / body.mass)
  const torque = v3.crossVectors(offset, impulse)
  integrateQuat(body.quaternion, applyInvInertia(body, torque, v3))
}

function solveRopeConstraint(state, index, step, params) {
  const { nodes, body } = state
  const a = nodes[index]
  const isFirst = index === 0
  const isLast = index === ROPE_SEGMENTS - 1
  const invMassA = isFirst ? 0 : NODE_INVERSE_MASS
  let b = nodes[index + 1]
  const offset = v4
  if (isLast) {
    offset.copy(body.hang).applyQuaternion(body.quaternion)
    b = v5.copy(body.position).add(offset)
  }
  const delta = v6.subVectors(b, a)
  const dist = delta.length()
  const stretch = dist - state.rest
  if (stretch <= 0 || dist < 1e-9) return
  const dir = delta.divideScalar(dist)
  const invMassB = isLast ? effectiveInverseMass(body, offset, dir) : NODE_INVERSE_MASS
  const strainRate = (dist - state.lengths[index]) / step
  const impulseMax =
    (params.hold * Math.tanh((params.stiffness * stretch) / params.hold) +
      params.spring * stretch +
      params.bandDamping * Math.max(0, strainRate)) *
      step *
      step -
    state.impulses[index]
  if (impulseMax <= 0) return
  const impulse = Math.min(stretch / (invMassA + invMassB), impulseMax)
  state.impulses[index] += impulse
  if (invMassA) a.addScaledVector(dir, impulse * invMassA)
  if (isLast) {
    applyBodyImpulse(body, offset, v7.copy(dir).multiplyScalar(-impulse))
  } else {
    b.addScaledVector(dir, -impulse * invMassB)
  }
}

function solveGrabPoint(state, grab, target) {
  const { body } = state
  const r = v8.copy(grab.local).applyQuaternion(body.quaternion)
  const diff = v9.copy(target).sub(body.position).sub(r)
  const dist = diff.length()
  if (dist < 1e-9) return
  const dir = diff.divideScalar(dist)
  const factor = dist / effectiveInverseMass(body, r, dir)
  applyBodyImpulse(body, r, dir.multiplyScalar(factor))
}

function resetRope(state, intro) {
  const { nodes, previous, velocities, body, anchor } = state
  nodes[0].copy(anchor)
  for (let i = 1; i <= ROPE_SEGMENTS; i++) {
    nodes[i].copy(nodes[i - 1])
    if (intro) nodes[i].x += state.rest
    else nodes[i].y -= state.rest
  }
  body.quaternion.identity()
  if (intro) body.quaternion.setFromAxisAngle(Z_AXIS, Math.PI / 2)
  body.hang.set(0, HANG_Y, 0)
  const hangWorld = v10.copy(body.hang).applyQuaternion(body.quaternion)
  body.position.copy(nodes[ROPE_SEGMENTS]).sub(hangWorld)
  body.previous.copy(body.position)
  body.previousQuaternion.copy(body.quaternion)
  body.velocity.set(0, 0, 0)
  body.angular.set(0, 0, 0)
  if (intro) {
    body.velocity.set(-4.5, -1.5, 0)
    body.angular.z = -5.5
  }
  for (let i = 0; i <= ROPE_SEGMENTS; i++) {
    previous[i].copy(nodes[i])
    velocities[i].set(0, 0, 0)
  }
  state.lengths.fill(state.rest)
  state.turn = 0
  state.twist = 0
  state.twistRaw = 0
}

function stepPhysics(state, dt, params, time) {
  const { nodes, previous, velocities, body, grab } = state
  const substeps = Math.max(1, Math.ceil(dt / MAX_SUBSTEP - 1e-6))
  const step = dt / substeps
  const windX = params.breeze * (Math.sin(time * 0.53) * 0.7 + Math.sin(time * 1.31 + 1.7) * 0.3) * 3
  const windZ = params.breeze * Math.sin(time * 0.37 + 0.6) * 2
  const nodeRetention = Math.exp(-params.nodeDrag * step)
  const linearRetention = Math.exp(-params.linearDrag * step)
  const angularRetention = Math.exp(-params.angularDrag * step)
  for (let sub = 0; sub < substeps; sub++) {
    for (let i = 1; i < ROPE_SEGMENTS; i++) {
      const vel = velocities[i]
      vel.y -= params.gravity * step
      vel.x += windX * step
      vel.z += windZ * step
      previous[i].copy(nodes[i])
      nodes[i].addScaledVector(vel, step)
    }
    body.previous.copy(body.position)
    body.previousQuaternion.copy(body.quaternion)
    const q = body.quaternion
    if (grab) {
      const delta = qTmpA.copy(grab.rotation).multiply(qTmpB.copy(q).invert())
      if (delta.w < 0) delta.set(-delta.x, -delta.y, -delta.z, -delta.w)
      const torque = v11.set(delta.x, delta.y, delta.z).multiplyScalar(2 * params.grip)
      torque.addScaledVector(body.angular, -params.gripDamping)
      body.angular.addScaledVector(applyInvInertia(body, torque, v12), step)
    }
    const axis = v13.set(0, 1, 0).applyQuaternion(q)
    const facing = v14.set(0, 0, 1).applyQuaternion(q)
    const projected = v15.set(-axis.x * axis.z, -axis.y * axis.z, 1 - axis.z * axis.z)
    if (projected.lengthSq() > 0.001) {
      const angle = Math.atan2(v16.crossVectors(projected, facing).dot(axis), projected.dot(facing))
      let diff = angle - state.twistRaw
      if (diff > Math.PI) diff -= Math.PI * 2
      else if (diff < -Math.PI) diff += Math.PI * 2
      state.twist += diff
      state.twistRaw = angle
    }
    if (!grab) {
      const along = body.angular.dot(axis)
      body.angular.addScaledVector(axis, (params.twist * (state.turn - state.twist) - params.twistDamping * along) * step)
    }
    body.velocity.y -= params.gravity * step
    body.velocity.x += windX * 0.35 * step
    body.velocity.z += windZ * 0.35 * step
    body.position.addScaledVector(body.velocity, step)
    integrateQuat(q, v17.copy(body.angular).multiplyScalar(step))
    state.impulses.fill(0)
    if (grab) pin.lerpVectors(grab.from, grab.target, (sub + 1) / substeps)
    for (let iteration = 0; iteration < SOLVER_ITERATIONS; iteration++) {
      for (let i = 0; i < ROPE_SEGMENTS; i++) solveRopeConstraint(state, i, step, params)
      if (grab) solveGrabPoint(state, grab, pin)
    }
    for (let i = 1; i < ROPE_SEGMENTS; i++) {
      const vel = velocities[i].subVectors(nodes[i], previous[i]).divideScalar(step).multiplyScalar(nodeRetention)
      vel.multiplyScalar(1 / (1 + params.nodeAir * vel.length() * step))
    }
    body.velocity.subVectors(body.position, body.previous).divideScalar(step)
    const dq = qTmpA.copy(body.previousQuaternion).invert().premultiply(q)
    body.angular.set(dq.x, dq.y, dq.z).multiplyScalar((2 / step) * (dq.w < 0 ? -1 : 1))
    const localZ = v18.set(0, 0, 1).applyQuaternion(q)
    const alongZ = body.velocity.dot(localZ)
    const lateral = v19.copy(body.velocity).addScaledVector(localZ, -alongZ)
    lateral.multiplyScalar(1 / (1 + params.air * lateral.length() * step))
    body.velocity
      .copy(lateral)
      .addScaledVector(localZ, alongZ / (1 + params.broadside * Math.abs(alongZ) * step))
      .multiplyScalar(linearRetention)
    body.angular.multiplyScalar(angularRetention / (1 + params.spinAir * body.angular.length() * step))
    if (body.velocity.lengthSq() > 3600) body.velocity.setLength(60)
    if (body.angular.lengthSq() > 1600) body.angular.setLength(40)
    nodes[ROPE_SEGMENTS].copy(body.hang).applyQuaternion(q).add(body.position)
    for (let i = 0; i < ROPE_SEGMENTS; i++) state.lengths[i] = nodes[i].distanceTo(nodes[i + 1])
  }
  if (grab) grab.from.copy(grab.target)
}

function triggerFlip(state, point, camera, strength) {
  const { body } = state
  const up = v20.set(0, 1, 0).applyQuaternion(body.quaternion)
  let direction = state.turn > 0 ? -1 : 1
  if (state.turn === 0) {
    const toCamera = v21.subVectors(point, camera.position).normalize()
    direction = v22.subVectors(point, body.position).cross(toCamera).dot(up) < 0 ? -1 : 1
  }
  state.turn = state.turn === 0 ? Math.PI * direction : 0
  body.angular.addScaledVector(up, strength * direction)
}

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
    const desktopLayout = window.matchMedia('(min-width: 768px)')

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
    const camera = new THREE.PerspectiveCamera(VIEW_ANGLE, 1, 0.1, 100)
    camera.position.set(0, 0, HALF_HEIGHT / Math.tan(THREE.MathUtils.degToRad(VIEW_ANGLE / 2)))
    scene.add(new THREE.AmbientLight(0xffffff, 0.9))
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.2)
    keyLight.position.set(3, 5, 8)
    scene.add(keyLight)

    const state = createPendant()
    state.body.inverseInertia.set(
      12 / (CARD_HEIGHT * CARD_HEIGHT + CARD_THICKNESS * CARD_THICKNESS),
      12 / (CARD_WIDTH * CARD_WIDTH + CARD_THICKNESS * CARD_THICKNESS),
      12 / (CARD_WIDTH * CARD_WIDTH + CARD_HEIGHT * CARD_HEIGHT),
    )
    const params = buildParams(!reduceMotion)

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
    cardMesh.position.z = 0.01

    const backMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(CARD_WIDTH, CARD_HEIGHT),
      new THREE.MeshStandardMaterial({ map: backTexture, roughness: 0.5, alphaTest: 0.5 }),
    )
    backMesh.position.z = -0.01
    backMesh.rotation.y = Math.PI

    const clipGeometry = new THREE.BoxGeometry(0.34, 0.14, 0.08)
    const chromeMaterial = new THREE.MeshStandardMaterial({ color: 0xc7ced9, metalness: 0.6, roughness: 0.3 })
    const clip = new THREE.Mesh(clipGeometry, chromeMaterial)
    clip.position.set(0, HANG_Y, 0.04)

    const ringGeometry = new THREE.TorusGeometry(0.07, 0.018, 12, 32)
    const ring = new THREE.Mesh(ringGeometry, chromeMaterial)
    ring.position.set(0, CARD_HEIGHT / 2 - 0.1, 0.03)

    const cardGroup = new THREE.Group()
    cardGroup.add(cardMesh, backMesh, clip, ring)

    const strapGeometry = new THREE.BufferGeometry()
    const strapPositions = new Float32Array((STRAP_SAMPLES + 1) * 6)
    const strapUvs = new Float32Array((STRAP_SAMPLES + 1) * 4)
    const strapIndex = []
    for (let i = 0; i <= STRAP_SAMPLES; i++) {
      const u = (1 - i / STRAP_SAMPLES) * 0.9
      strapUvs.set([u, 0, u, 1], i * 4)
    }
    for (let i = 0; i < STRAP_SAMPLES; i++) {
      const a = i * 2
      strapIndex.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
    strapGeometry.setAttribute('position', new THREE.BufferAttribute(strapPositions, 3))
    strapGeometry.setAttribute('uv', new THREE.BufferAttribute(strapUvs, 2))
    strapGeometry.setIndex(strapIndex)
    const strapMaterial = new THREE.MeshBasicMaterial({ map: strapTexture, side: THREE.DoubleSide })
    const strap = new THREE.Mesh(strapGeometry, strapMaterial)
    strap.frustumCulled = false

    const world = new THREE.Group()
    world.add(cardGroup, strap)
    scene.add(world)

    const strapCurve = new THREE.CatmullRomCurve3(state.nodes, false, 'centripetal')
    const strapPoint = new THREE.Vector3()
    const strapTangent = new THREE.Vector3()

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    const cardTargets = [cardMesh, backMesh]
    let press = null
    let disposed = false
    let frameId = 0
    let last = performance.now()
    let inView = true
    let loadedPhoto = null
    let released = reduceMotion
    let introPending = !siteState.loaded
    let introOffset = 0
    let introStartedAt = null
    let simTime = 0
    let flipping = false
    let nextFlipAt = Infinity
    let lastVisibleWidth = 1

    const photo = new Image()
    photo.onload = () => {
      loadedPhoto = photo
      if (disposed) return
      paintCard(cardCanvas, loadedPhoto)
      cardTexture.needsUpdate = true
    }
    photo.src = '/profile.png'

    function release() {
      if (!introPending) return
      introPending = false
      released = true
      if (reduceMotion) return
      resetRope(state, true)
      introOffset = lastVisibleWidth * INTRO_SLIDE_WIDTHS
      introStartedAt = null
      world.position.x = introOffset
      nextFlipAt = simTime + AUTO_FLIP_START[0] + Math.random() * (AUTO_FLIP_START[1] - AUTO_FLIP_START[0])
    }
    if (siteState.loaded) release()
    else window.addEventListener('site:loaded', release, { once: true })
    const releaseTimer = setTimeout(release, 12000)

    function updateMeshes() {
      const body = state.body
      cardGroup.position.copy(body.position)
      cardGroup.quaternion.copy(body.quaternion)
      strapCurve.updateArcLengths()
      const half = STRAP_WIDTH / 2
      const twistTotal = reduceMotion ? 0 : state.twist
      for (let i = 0; i <= STRAP_SAMPLES; i++) {
        const u = i / STRAP_SAMPLES
        strapCurve.getPointAt(u, strapPoint)
        strapCurve.getTangentAt(u, strapTangent)
        const length = Math.hypot(strapTangent.x, strapTangent.y) || 1
        const sx = (-strapTangent.y / length) * half
        const sy = (strapTangent.x / length) * half
        const twist = -twistTotal * Math.pow(Math.min(1, u / 0.91), 1.3)
        const cos = Math.cos(twist)
        const sin = Math.sin(twist)
        const p = strapPoint
        strapPositions.set(
          [p.x + sx * cos, p.y + sy * cos, 0.02 + half * sin, p.x - sx * cos, p.y - sy * cos, 0.02 - half * sin],
          i * 6,
        )
      }
      strapGeometry.attributes.position.needsUpdate = true
    }

    function frame(now) {
      frameId = requestAnimationFrame(frame)
      if (!inView) {
        last = now
        return
      }
      const delta = Math.min(1 / 30, Math.max(1 / 240, (now - last) / 1000))
      last = now
      simTime += delta
      const body = state.body
      if (!reduceMotion && !state.grab) {
        if (flipping && state.twist * Math.sign(state.turn) >= Math.PI * 0.85) {
          flipping = false
          triggerFlip(state, body.position, camera, 3.5)
          nextFlipAt = simTime + AUTO_FLIP_GAP[0] + Math.random() * (AUTO_FLIP_GAP[1] - AUTO_FLIP_GAP[0])
        } else if (!flipping && state.turn === 0 && simTime >= nextFlipAt) {
          triggerFlip(state, body.position, camera, 3.5)
          flipping = state.turn !== 0
        }
      }
      if (introOffset > 0) {
        if (introStartedAt === null) introStartedAt = now
        const progress = THREE.MathUtils.clamp((now - introStartedAt) / INTRO_SLIDE_MS, 0, 1)
        const eased = 1 - Math.pow(1 - progress, 3)
        world.position.x = introOffset * (1 - eased)
        if (progress === 1) {
          introOffset = 0
          introStartedAt = null
          world.position.x = 0
        }
      }
      if (released) stepPhysics(state, delta, params, simTime)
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
      camera.position.z = viewHalf / Math.tan(THREE.MathUtils.degToRad(VIEW_ANGLE / 2))
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      const visibleHeight = viewHalf * 2
      const visibleWidth = visibleHeight * camera.aspect
      lastVisibleWidth = visibleWidth
      const rect = container.getBoundingClientRect()
      const windowWidth = window.innerWidth || width
      const fraction = desktopLayout.matches && rect.width > 0 ? (ANCHOR_RIGHT * windowWidth - rect.left) / rect.width : 0.5
      state.anchor.set((fraction - 0.5) * visibleWidth, viewHalf + ANCHOR_ABOVE, 0)
      state.rest = (ROPE_LENGTH * (viewHalf / HALF_HEIGHT)) / ROPE_SEGMENTS
      if (!released) {
        resetRope(state, false)
      } else {
        state.nodes[0].copy(state.anchor)
        state.previous[0].copy(state.anchor)
      }
    }

    function updatePointer(event) {
      const rect = container.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width
      const y = (event.clientY - rect.top) / rect.height
      pointer.set(x * 2 - 1, -(y * 2) + 1)
      raycaster.setFromCamera(pointer, camera)
    }

    function hitTest() {
      world.updateMatrixWorld(true)
      cardGroup.updateMatrixWorld(true)
      return raycaster.intersectObjects(cardTargets, false)[0] || null
    }

    function onPointerDown(event) {
      if (event.button > 0) return
      updatePointer(event)
      const target = hitTest()
      if (!target) return
      const body = state.body
      state.grab = {
        local: target.point.clone().sub(body.position).applyQuaternion(body.quaternion.clone().invert()),
        rotation: body.quaternion.clone(),
        reach: target.distance,
        from: target.point.clone(),
        target: target.point.clone(),
      }
      press = { x: event.clientX, y: event.clientY, time: performance.now(), point: target.point.clone() }
      if (container.setPointerCapture) container.setPointerCapture(event.pointerId)
      container.style.cursor = 'grabbing'
      event.preventDefault()
    }

    function onPointerMove(event) {
      updatePointer(event)
      if (state.grab) {
        if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > CLICK_DISTANCE) press = null
        raycaster.ray.at(state.grab.reach, state.grab.target)
        return
      }
      if (event.pointerType !== 'touch') {
        const hovering = !!hitTest()
        container.style.cursor = hovering ? 'grab' : ''
      }
    }

    function onPointerUp(event) {
      if (!state.grab) return
      if (press && event.type === 'pointerup' && performance.now() - press.time < 450) {
        triggerFlip(state, press.point, camera, 9)
      }
      state.grab = null
      press = null
      if (container.releasePointerCapture && container.hasPointerCapture?.(event.pointerId)) {
        container.releasePointerCapture(event.pointerId)
      }
      container.style.cursor = ''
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
    container.addEventListener('lostpointercapture', onPointerUp)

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
      window.removeEventListener('site:loaded', release)
      clearTimeout(releaseTimer)
      container.removeEventListener('pointerdown', onPointerDown)
      container.removeEventListener('pointermove', onPointerMove)
      container.removeEventListener('pointerup', onPointerUp)
      container.removeEventListener('pointercancel', onPointerUp)
      container.removeEventListener('lostpointercapture', onPointerUp)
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
