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
const CARD_SCALE = CARD_HEIGHT / 2.4
const CARD_RADIUS = 0.117 * CARD_SCALE
const CARD_THICKNESS = 0.032 * CARD_SCALE
const HANG_Y = CARD_HEIGHT / 2 + 0.04 * CARD_SCALE
const RING_Y = CARD_HEIGHT / 2 - 0.055 * CARD_SCALE
const SLOT_Y = CARD_HEIGHT / 2 - 0.13 * CARD_SCALE
const SLOT_WIDTH = 0.34 * CARD_SCALE
const SLOT_HEIGHT = 0.07 * CARD_SCALE
const ROPE_LENGTH = 1.5
const STRAP_BASE_WIDTH = 0.34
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
const RIBBON_SAMPLES = 72
const RIBBON_COLS = 4
const RIBBON_ACROSS = [0, 0.07, 0.93, 1]
const RIBBON_NORMALS = [-0.95, -0.28, 0.28, 0.95].map((angle) => [Math.cos(angle), Math.sin(angle)])

const NAVY = '#0a1838'
const NAVY_DEEP = '#081431'
const PAPER = '#e5ddc6'
const PAPER_LIGHT = '#f0ead7'
const DISPLAY = 'Anton, Impact, sans-serif'
const BODY = 'Inter, sans-serif'
const PAINT_SCALE = 1.5
const FRONT_W = 660
const FRONT_H = 1000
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

function createRng(seed) {
  let t = seed >>> 0
  return () => {
    t = (t + 0x6d2b79f5) >>> 0
    let e = Math.imul(t ^ (t >>> 15), t | 1)
    e ^= e + Math.imul(e ^ (e >>> 7), e | 61)
    return ((e ^ (e >>> 14)) >>> 0) / 4294967296
  }
}

function setFont(ctx, size, family, weight = 400) {
  ctx.font = `${weight} ${size}px ${family}`
}

function fitText(ctx, text, x, y, maxWidth, size, family, { align = 'left', weight = 400, fill = false } = {}) {
  setFont(ctx, size, family, weight)
  const measured = ctx.measureText(text).width
  const ratio = maxWidth / measured
  setFont(ctx, size * (fill ? ratio : Math.min(1, ratio)), family, weight)
  ctx.textAlign = align
  ctx.fillText(text, x, y)
}

function paintPaper(ctx, W, H, rng, heavy) {
  const base = ctx.createLinearGradient(0, 0, W, H)
  base.addColorStop(0, '#ebe3cd')
  base.addColorStop(0.5, '#e3dbc2')
  base.addColorStop(1, '#d3cab0')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, W, H)

  ctx.save()
  ctx.lineCap = 'round'
  for (let i = 0; i < 34; i++) {
    const x = rng() * W * 1.1 - W * 0.05
    const wobble = 6 + rng() * 16
    ctx.strokeStyle = `rgba(122, 142, 168, ${(0.07 + rng() * 0.1).toFixed(3)})`
    ctx.lineWidth = 0.8 + rng() * 0.9
    ctx.beginPath()
    ctx.moveTo(x + (rng() - 0.5) * 20, -10)
    ctx.bezierCurveTo(x + wobble, H * 0.33, x - wobble, H * 0.66, x + (rng() - 0.5) * 24, H + 10)
    ctx.stroke()
  }
  for (let i = 0; i < 20; i++) {
    const y = rng() * H * 1.1 - H * 0.05
    const wobble = 5 + rng() * 13
    ctx.strokeStyle = `rgba(122, 142, 168, ${(0.06 + rng() * 0.09).toFixed(3)})`
    ctx.lineWidth = 0.7 + rng() * 0.8
    ctx.beginPath()
    ctx.moveTo(-10, y + (rng() - 0.5) * 16)
    ctx.bezierCurveTo(W * 0.33, y + wobble, W * 0.66, y - wobble, W + 10, y + (rng() - 0.5) * 18)
    ctx.stroke()
  }
  for (let i = 0; i < 14; i++) {
    const x0 = rng() * W
    const y0 = rng() * H
    const len = 60 + rng() * 150
    const angle = (rng() < 0.5 ? 1 : -1) * (0.5 + rng() * 0.5)
    ctx.strokeStyle = `rgba(122, 142, 168, ${(0.05 + rng() * 0.08).toFixed(3)})`
    ctx.lineWidth = 0.7 + rng() * 0.7
    ctx.beginPath()
    ctx.moveTo(x0, y0)
    ctx.quadraticCurveTo(
      x0 + Math.cos(angle) * len * 0.5 + (rng() - 0.5) * 22,
      y0 + Math.sin(angle) * len * 0.5 + (rng() - 0.5) * 22,
      x0 + Math.cos(angle) * len,
      y0 + Math.sin(angle) * len,
    )
    ctx.stroke()
  }
  ctx.restore()

  const dots = heavy ? 15000 : 7000
  for (let i = 0; i < dots; i++) {
    const x = rng() * W
    const y = rng() * H
    const radius = 0.35 + rng() * 1.05
    ctx.fillStyle = rng() < 0.45
      ? `rgba(255, 252, 240, ${(0.05 + rng() * 0.12).toFixed(3)})`
      : `rgba(92, 82, 60, ${(0.03 + rng() * 0.1).toFixed(3)})`
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fill()
  }

  if (heavy) {
    for (let i = 0; i < 22; i++) {
      const x = rng() * W
      const y = rng() * H
      const radius = 30 + rng() * 80
      const blot = ctx.createRadialGradient(x, y, 0, x, y, radius)
      const light = rng() < 0.5
      blot.addColorStop(0, light ? 'rgba(250,246,234,0.35)' : 'rgba(96,86,64,0.14)')
      blot.addColorStop(1, 'rgba(240,235,220,0)')
      ctx.fillStyle = blot
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
    }
  }

  const scratches = heavy ? 110 : 40
  ctx.save()
  ctx.lineCap = 'round'
  for (let i = 0; i < scratches; i++) {
    const x = rng() * W
    const y = rng() * H
    const len = 8 + rng() * 34
    const angle = rng() * Math.PI
    ctx.strokeStyle = rng() < 0.5 ? `rgba(255,252,242,${(0.12 + rng() * 0.2).toFixed(3)})` : `rgba(88,78,58,${(0.08 + rng() * 0.16).toFixed(3)})`
    ctx.lineWidth = 0.5 + rng() * 0.9
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len)
    ctx.stroke()
  }
  ctx.restore()

  const vignette = ctx.createRadialGradient(W * 0.5, H * 0.45, H * 0.25, W * 0.5, H * 0.5, H * 0.78)
  vignette.addColorStop(0, 'rgba(80,70,45,0)')
  vignette.addColorStop(1, 'rgba(70,60,40,0.16)')
  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, W, H)
}

function distressRegion(ctx, rng, x, y, w, h, amount, rgb = '236,230,212') {
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()
  for (let i = 0; i < amount; i++) {
    const px = x + rng() * w
    const py = y + rng() * h
    ctx.fillStyle = `rgba(${rgb},${(0.06 + rng() * 0.34).toFixed(3)})`
    ctx.beginPath()
    ctx.arc(px, py, 0.4 + rng() * 1.25, 0, Math.PI * 2)
    ctx.fill()
  }
  const lines = Math.max(4, Math.round(amount / 45))
  ctx.lineCap = 'round'
  for (let i = 0; i < lines; i++) {
    const px = x + rng() * w
    const py = y + rng() * h
    ctx.strokeStyle = `rgba(${rgb},${(0.12 + rng() * 0.28).toFixed(3)})`
    ctx.lineWidth = 0.6 + rng() * 0.9
    ctx.beginPath()
    ctx.moveTo(px, py)
    ctx.lineTo(px + (rng() - 0.5) * 26, py + (rng() - 0.5) * 10)
    ctx.stroke()
  }
  ctx.restore()
}

function drawSeal(ctx, cx, cy, radius) {
  ctx.save()
  ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2)
  ctx.fillStyle = NAVY
  ctx.fill()
  ctx.beginPath(); ctx.arc(cx, cy, radius - 4.5, 0, Math.PI * 2)
  ctx.strokeStyle = PAPER_LIGHT
  ctx.lineWidth = 1.6
  ctx.stroke()
  ctx.fillStyle = PAPER_LIGHT
  setFont(ctx, radius * 0.8, DISPLAY)
  ctx.textAlign = 'center'
  ctx.fillText('AD', cx, cy + 1)
  ctx.restore()
}

function cornerFrame(ctx, x, y, w, h, dot = 5) {
  ctx.strokeStyle = NAVY
  ctx.lineWidth = 1.5
  ctx.strokeRect(x, y, w, h)
  ctx.fillStyle = NAVY
  for (const [cx, cy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) {
    ctx.beginPath()
    ctx.arc(cx, cy, dot, 0, Math.PI * 2)
    ctx.fill()
  }
}

function paintOcean(ctx, x, y, w, h, rng) {
  ctx.save()
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip()
  const sea = ctx.createLinearGradient(0, y, 0, y + h)
  sea.addColorStop(0, '#1f3f59')
  sea.addColorStop(0.35, '#123043')
  sea.addColorStop(0.75, '#0a1f2f')
  sea.addColorStop(1, '#06141f')
  ctx.fillStyle = sea
  ctx.fillRect(x, y, w, h)
  for (let i = 0; i < 170; i++) {
    const py = y + rng() * h
    const len = 30 + rng() * 150
    const px = x - 40 + rng() * (w + 40)
    const amp = 2 + rng() * 7
    const thick = 0.8 + rng() * 2.6
    const light = rng() < 0.55
    ctx.strokeStyle = light
      ? `rgba(190, 215, 234, ${(0.04 + rng() * 0.18).toFixed(3)})`
      : `rgba(5, 18, 33, ${(0.1 + rng() * 0.22).toFixed(3)})`
    ctx.lineWidth = thick
    ctx.beginPath()
    ctx.moveTo(px, py)
    ctx.bezierCurveTo(px + len * 0.3, py - amp, px + len * 0.65, py + amp, px + len, py + (rng() - 0.5) * 6)
    ctx.stroke()
  }
  for (let i = 0; i < 280; i++) {
    const px = x + rng() * w
    const py = y + rng() * rng() * h
    ctx.fillStyle = `rgba(219, 233, 244, ${(0.06 + rng() * 0.26).toFixed(3)})`
    ctx.beginPath()
    ctx.arc(px, py, 0.4 + rng() * 1.2, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

function drawSilhouette(ctx) {
  ctx.save()
  const jacket = ctx.createLinearGradient(0, 180, 0, 880)
  jacket.addColorStop(0, '#25364f')
  jacket.addColorStop(0.45, '#182640')
  jacket.addColorStop(1, '#0b1322')
  ctx.fillStyle = jacket
  ctx.beginPath()
  ctx.moveTo(128, 862)
  ctx.bezierCurveTo(132, 620, 170, 440, 268, 382)
  ctx.quadraticCurveTo(330, 356, 392, 382)
  ctx.bezierCurveTo(490, 440, 528, 620, 532, 862)
  ctx.closePath()
  ctx.fill()
  ctx.beginPath()
  ctx.rect(302, 292, 56, 74)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(330, 244, 70, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#cbc3ae'
  ctx.beginPath()
  ctx.moveTo(306, 380)
  ctx.lineTo(330, 424)
  ctx.lineTo(354, 380)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = 'rgba(7, 13, 24, 0.85)'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(292, 388)
  ctx.lineTo(330, 470)
  ctx.lineTo(304, 540)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(368, 388)
  ctx.lineTo(330, 470)
  ctx.lineTo(356, 540)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(186, 205, 226, 0.22)'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(148, 800)
  ctx.bezierCurveTo(150, 610, 182, 448, 264, 388)
  ctx.stroke()
  ctx.restore()
}

function drawContain(ctx, image, x, y, w, h) {
  const scale = Math.min(w / image.naturalWidth, h / image.naturalHeight)
  const dw = image.naturalWidth * scale
  const dh = image.naturalHeight * scale
  ctx.drawImage(image, x + (w - dw) / 2, y + h - dh, dw, dh)
}

function paintChrome(ctx, width, pathFn, gradient) {
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath(); pathFn(ctx)
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)'
  ctx.shadowBlur = 10
  ctx.shadowOffsetY = 5
  ctx.strokeStyle = '#161d2b'
  ctx.lineWidth = width + 5
  ctx.stroke()
  ctx.shadowColor = 'transparent'
  ctx.shadowBlur = 0
  ctx.shadowOffsetY = 0
  const fill = ctx.createLinearGradient(gradient[0], gradient[1], gradient[2], gradient[3])
  fill.addColorStop(0, '#f8fafc')
  fill.addColorStop(0.2, '#cdd6e2')
  fill.addColorStop(0.42, '#7c8798')
  fill.addColorStop(0.58, '#f1f5f9')
  fill.addColorStop(0.78, '#8e99aa')
  fill.addColorStop(1, '#2c3648')
  ctx.beginPath(); pathFn(ctx)
  ctx.strokeStyle = fill
  ctx.lineWidth = width
  ctx.stroke()
  ctx.save()
  ctx.translate(-width * 0.16, -width * 0.2)
  ctx.beginPath(); pathFn(ctx)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)'
  ctx.lineWidth = Math.max(2, width * 0.2)
  ctx.stroke()
  ctx.restore()
  ctx.save()
  ctx.translate(width * 0.2, width * 0.24)
  ctx.beginPath(); pathFn(ctx)
  ctx.strokeStyle = 'rgba(12, 18, 30, 0.35)'
  ctx.lineWidth = Math.max(2, width * 0.16)
  ctx.stroke()
  ctx.restore()
  ctx.restore()
}

function paintCard(canvas, photo) {
  const ctx = canvas.getContext('2d')
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.setTransform(PAINT_SCALE, 0, 0, PAINT_SCALE, 0, 0)
  const W = FRONT_W
  const H = FRONT_H
  ctx.textBaseline = 'middle'
  const rng = createRng(11)
  paintPaper(ctx, W, H, rng, false)

  paintOcean(ctx, 54, 292, 440, 556, rng)

  ctx.fillStyle = NAVY
  ctx.fillRect(50, 36, 172, 46)
  ctx.fillStyle = PAPER_LIGHT
  fitText(ctx, 'FULLSTACK', 136, 60, 152, 34, DISPLAY, { align: 'center' })

  ctx.strokeStyle = NAVY
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(222, 59)
  ctx.lineTo(256, 59)
  ctx.lineTo(256, 94)
  ctx.stroke()

  drawSeal(ctx, 462, 60, 29)
  ctx.fillStyle = NAVY
  setFont(ctx, 15, BODY, 800)
  ctx.textAlign = 'left'
  ctx.fillText('UNIVERSITAS', 504, 42)
  ctx.fillText('AMIKOM', 504, 62)
  ctx.fillText('YOGYAKARTA', 504, 82)

  cornerFrame(ctx, 22, 94, 616, 150)
  ctx.fillStyle = NAVY
  fitText(ctx, 'DEVELOPER', 46, 170, 560, 176, DISPLAY, { fill: true })

  cornerFrame(ctx, 486, 288, 138, 540)
  ctx.save()
  ctx.translate(562, 558)
  ctx.rotate(-Math.PI / 2)
  ctx.fillStyle = NAVY
  fitText(ctx, 'SISTEM INFORMASI', 0, 0, 486, 92, DISPLAY, { align: 'center', fill: true })
  ctx.restore()

  ctx.save()
  ctx.translate(226, 180)
  ctx.rotate(-0.19)
  ctx.shadowColor = 'rgba(0, 0, 0, 0.28)'
  ctx.shadowBlur = 5
  ctx.shadowOffsetY = 2
  ctx.fillStyle = PAPER_LIGHT
  ctx.fillRect(-52, -23, 104, 46)
  ctx.shadowColor = 'transparent'
  ctx.shadowBlur = 0
  ctx.shadowOffsetY = 0
  ctx.fillStyle = NAVY
  ctx.save()
  ctx.transform(1, 0, -0.16, 1, 0, 0)
  fitText(ctx, 'CREATIVE', -43, -7, 88, 19, BODY, { align: 'left', weight: 900 })
  ctx.restore()
  ctx.save()
  ctx.beginPath(); ctx.rect(-48, 3, 96, 16); ctx.clip()
  ctx.fillStyle = NAVY
  for (let x = -72; x < 60; x += 17) {
    ctx.beginPath()
    ctx.moveTo(x + 12, 19)
    ctx.lineTo(x + 26, 3)
    ctx.lineTo(x + 34, 3)
    ctx.lineTo(x + 20, 19)
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()
  ctx.restore()

  if (photo) {
    drawContain(ctx, photo, 24, 40, 552, 810)
  } else {
    drawSilhouette(ctx)
  }

  ctx.save()
  ctx.translate(262, 704)
  ctx.rotate(-0.045)
  ctx.shadowColor = 'rgba(0, 0, 0, 0.38)'
  ctx.shadowBlur = 9
  ctx.shadowOffsetY = 4
  ctx.fillStyle = PAPER_LIGHT
  ctx.fillRect(-182, -33, 364, 66)
  ctx.shadowColor = 'transparent'
  ctx.shadowBlur = 0
  ctx.shadowOffsetY = 0
  ctx.fillStyle = NAVY_DEEP
  fitText(ctx, profile.name.toUpperCase(), 0, 2, 336, 40, DISPLAY, { align: 'center' })
  ctx.restore()

  ctx.fillStyle = NAVY_DEEP
  ctx.beginPath()
  ctx.moveTo(0, 846)
  ctx.lineTo(W, 844)
  ctx.lineTo(W, H)
  ctx.lineTo(0, H)
  ctx.closePath()
  ctx.fill()
  distressRegion(ctx, rng, 0, 844, W, H - 844, 420)

  ctx.fillStyle = PAPER_LIGHT
  fitText(ctx, 'PORTFOLIO', 34, 928, 268, 84, DISPLAY, { fill: true })

  ctx.strokeStyle = 'rgba(240, 235, 220, 0.85)'
  ctx.lineWidth = 1.5
  for (let i = 0; i < 5; i++) {
    ctx.beginPath()
    ctx.arc(346 + i * 12, 928, 16, 0, Math.PI * 2)
    ctx.stroke()
  }

  ctx.fillStyle = PAPER_LIGHT
  ctx.textAlign = 'left'
  setFont(ctx, 17, BODY, 500)
  ctx.fillText('Klaten,', 432, 918)
  ctx.fillText('Indonesia', 432, 944)

  paintChrome(ctx, 24, (c) => c.ellipse(-25, 868, 115, 118, 0, -1.32, 1.32), [0, 745, 95, 990])
  paintChrome(ctx, 20, (c) => c.ellipse(120, 1035, 95, 62, 0, -2.7, -0.45), [30, 970, 220, 1000])
  paintChrome(ctx, 24, (c) => c.ellipse(650, 879, 118, 110, 0, 2.0, 4.28), [535, 775, 655, 985])
  paintChrome(ctx, 20, (c) => c.ellipse(640, 1040, 78, 58, 0, -2.6, -0.55), [560, 975, 660, 1000])

  ctx.setTransform(1, 0, 0, 1, 0, 0)
}

function roughRectPath(ctx, x, y, w, h, jitter, rng, step = 16) {
  ctx.beginPath()
  const edge = (x0, y0, x1, y1, nx, ny) => {
    const len = Math.hypot(x1 - x0, y1 - y0)
    const count = Math.max(2, Math.round(len / step))
    for (let i = 0; i <= count; i++) {
      const t = i / count
      const j = i === 0 || i === count ? 0 : (rng() - 0.5) * 2 * jitter
      const px = x0 + (x1 - x0) * t + nx * j
      const py = y0 + (y1 - y0) * t + ny * j
      if (x0 === x && y0 === y && i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
  }
  edge(x, y, x + w, y, 0, -1)
  edge(x + w, y, x + w, y + h, 1, 0)
  edge(x + w, y + h, x, y + h, 0, 1)
  edge(x, y + h, x, y, -1, 0)
  ctx.closePath()
}

function drawQr(ctx, qr, x, y, size, color) {
  const count = qr.modules.size
  const quiet = 2
  const cell = size / (count + quiet * 2)
  ctx.fillStyle = color
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (qr.modules.get(row, col)) {
        ctx.fillRect(x + (col + quiet) * cell, y + (row + quiet) * cell, cell + 0.35, cell + 0.35)
      }
    }
  }
}

function paintFlourish(ctx) {
  ctx.save()
  ctx.fillStyle = NAVY_DEEP
  ctx.strokeStyle = NAVY_DEEP
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  const stroke = (width, fn) => {
    ctx.lineWidth = width
    ctx.beginPath()
    fn(ctx)
    ctx.stroke()
  }
  stroke(5, (c) => {
    c.moveTo(-10, 1008)
    c.bezierCurveTo(18, 962, 46, 934, 84, 930)
    c.bezierCurveTo(114, 927, 130, 946, 116, 962)
    c.bezierCurveTo(104, 974, 86, 962, 94, 948)
  })
  stroke(4, (c) => {
    c.moveTo(-8, 982)
    c.bezierCurveTo(10, 938, 34, 896, 68, 872)
    c.bezierCurveTo(92, 855, 114, 864, 104, 884)
    c.bezierCurveTo(95, 898, 78, 892, 80, 878)
  })
  stroke(3.5, (c) => {
    c.moveTo(-8, 954)
    c.bezierCurveTo(4, 906, 10, 864, 34, 836)
    c.bezierCurveTo(50, 816, 74, 824, 66, 846)
    c.bezierCurveTo(59, 862, 42, 852, 48, 840)
  })
  stroke(3, (c) => {
    c.moveTo(-6, 920)
    c.bezierCurveTo(-2, 888, 8, 862, 20, 846)
    c.bezierCurveTo(24, 866, 14, 890, 4, 906)
  })
  const leaf = (cx, cy, rx, ry, rot) => {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(rot)
    ctx.beginPath()
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  leaf(48, 918, 22, 8, -0.72)
  leaf(82, 896, 21, 7.5, -0.52)
  leaf(28, 890, 18, 7, -1.02)
  leaf(56, 850, 20, 7.5, -0.82)
  leaf(14, 938, 17, 7, -1.18)
  leaf(104, 936, 16, 6, 0.42)
  leaf(28, 976, 18, 7, -0.45)
  ctx.restore()
}

function paintCardBack(canvas) {
  const ctx = canvas.getContext('2d')
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.setTransform(PAINT_SCALE, 0, 0, PAINT_SCALE, 0, 0)
  const W = FRONT_W
  const H = FRONT_H
  ctx.textBaseline = 'middle'
  const rng = createRng(29)
  paintPaper(ctx, W, H, rng, true)

  ctx.fillStyle = NAVY_DEEP
  ctx.fillRect(546, 0, W - 546, H)
  distressRegion(ctx, rng, 546, 0, W - 546, H, 520)

  ctx.fillStyle = PAPER
  for (let i = 0; i < 3; i++) {
    const bx = 560 + i * 26
    ctx.beginPath()
    ctx.moveTo(bx, 92)
    ctx.lineTo(bx + 16, 92)
    ctx.lineTo(bx + 48, 16)
    ctx.lineTo(bx + 32, 16)
    ctx.closePath()
    ctx.fill()
  }

  ctx.save()
  ctx.translate(602, 520)
  ctx.rotate(Math.PI / 2)
  ctx.fillStyle = PAPER
  fitText(ctx, 'SISTEM INFORMASI', 0, 0, 600, 80, DISPLAY, { align: 'center', fill: true })
  ctx.restore()

  drawSeal(ctx, 348, 86, 35)
  ctx.fillStyle = NAVY
  setFont(ctx, 20, BODY, 800)
  ctx.textAlign = 'left'
  ctx.fillText('UNIVERSITAS', 396, 64)
  ctx.fillText('AMIKOM', 396, 88)
  ctx.fillText('YOGYAKARTA', 396, 112)

  ctx.save()
  ctx.translate(150, 100)
  ctx.rotate(-0.16)
  ctx.shadowColor = 'rgba(0, 0, 0, 0.32)'
  ctx.shadowBlur = 7
  ctx.shadowOffsetY = 3
  ctx.fillStyle = PAPER_LIGHT
  ctx.beginPath()
  ctx.moveTo(-126, -48)
  ctx.lineTo(126, -48)
  ctx.lineTo(106, -4)
  ctx.lineTo(118, 46)
  ctx.lineTo(-118, 46)
  ctx.lineTo(-106, -4)
  ctx.closePath()
  ctx.fill()
  ctx.shadowColor = 'transparent'
  ctx.shadowBlur = 0
  ctx.shadowOffsetY = 0
  ctx.save()
  ctx.transform(1, 0, -0.14, 1, 0, 0)
  ctx.fillStyle = NAVY_DEEP
  fitText(ctx, 'SCAN HERE', 4, -17, 204, 48, DISPLAY, { align: 'center', fill: true })
  ctx.restore()
  ctx.save()
  ctx.beginPath(); ctx.rect(-110, 6, 220, 30); ctx.clip()
  ctx.fillStyle = NAVY_DEEP
  for (let x = -136; x < 130; x += 42) {
    ctx.beginPath()
    ctx.moveTo(x + 30, 40)
    ctx.lineTo(x + 46, 4)
    ctx.lineTo(x + 70, 4)
    ctx.lineTo(x + 54, 40)
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()
  ctx.restore()

  // Panel kertas sobek di belakang panel navy
  ctx.fillStyle = 'rgba(246, 241, 228, 0.92)'
  roughRectPath(ctx, 44, 176, 486, 590, 5, rng)
  ctx.fill()

  ctx.fillStyle = NAVY_DEEP
  roughRectPath(ctx, 58, 190, 460, 560, 3, rng)
  ctx.fill()
  ctx.save()
  ctx.beginPath()
  ctx.rect(58, 190, 460, 560)
  ctx.clip()
  distressRegion(ctx, rng, 58, 190, 460, 560, 1100)
  ctx.fillStyle = PAPER
  for (let i = 0; i < 5; i++) {
    const bx = 88 + i * 6
    const by = 258 + i * 64
    ctx.beginPath()
    ctx.moveTo(bx + 20, by)
    ctx.lineTo(bx + 50, by)
    ctx.lineTo(bx + 34, by + 44)
    ctx.lineTo(bx + 4, by + 44)
    ctx.closePath()
    ctx.fill()
  }
  ctx.fillStyle = PAPER_LIGHT
  fitText(ctx, 'HUBUNGI SAYA', 288, 252, 390, 52, DISPLAY, { align: 'center', fill: true })
  ctx.fillStyle = PAPER_LIGHT
  setFont(ctx, 22, BODY, 600)
  ctx.textAlign = 'center'
  ctx.fillText('LEWAT GITHUB', 288, 304)
  ctx.fillRect(112, 304, 42, 1.8)
  ctx.fillRect(422, 304, 42, 1.8)
  drawQr(ctx, qrCode, 148, 346, 334, PAPER_LIGHT)
  setFont(ctx, 16, BODY, 700)
  ctx.fillStyle = PAPER_LIGHT
  ctx.fillText(githubLink.value, 315, 710)
  ctx.restore()

  paintFlourish(ctx)

  ctx.fillStyle = NAVY_DEEP
  roughRectPath(ctx, 58, 840, 492, 118, 4, rng)
  ctx.fill()
  ctx.save()
  ctx.beginPath()
  ctx.rect(58, 840, 492, 118)
  ctx.clip()
  distressRegion(ctx, rng, 58, 840, 492, 118, 320)
  ctx.fillStyle = PAPER_LIGHT
  fitText(ctx, profile.name.toUpperCase(), 304, 878, 430, 44, DISPLAY, { align: 'center', fill: true })
  setFont(ctx, 24, BODY, 600)
  ctx.textAlign = 'center'
  ctx.fillText(profile.roles[1], 304, 920)
  ctx.fillRect(120, 920, 46, 1.8)
  ctx.fillRect(442, 920, 46, 1.8)
  ctx.restore()

  ctx.setTransform(1, 0, 0, 1, 0, 0)
}

function paintStrap(canvas) {
  const ctx = canvas.getContext('2d')
  const W = canvas.width
  const H = canvas.height
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.fillStyle = '#010102'
  ctx.fillRect(0, 0, W, H)
  for (let y = 0; y < H; y += 5) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.02)'
    ctx.fillRect(0, y, W, 1)
  }
  ctx.textBaseline = 'middle'
  ctx.strokeStyle = '#f4f4f2'
  ctx.lineWidth = 14
  ctx.beginPath()
  ctx.arc(W / 2, 178, 58, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = '#f4f4f2'
  ctx.save()
  ctx.translate(W / 2, 182)
  ctx.transform(1, 0, -0.14, 1, 0, 0)
  setFont(ctx, 88, BODY, 900)
  ctx.textAlign = 'center'
  ctx.fillText('A', 0, 0)
  ctx.restore()

  const name = profile.name
  const top = 268
  const bottom = 908
  const maxLength = bottom - top
  const fontSize = 98
  ctx.save()
  ctx.translate(W / 2, (top + bottom) / 2)
  ctx.rotate(Math.PI / 2)
  ctx.fillStyle = '#f4f4f2'
  setFont(ctx, fontSize, DISPLAY, 400)
  const naturalWidth = ctx.measureText(name).width
  const scaleAlong = Math.min(1, maxLength / naturalWidth)
  ctx.scale(scaleAlong, 1)
  ctx.textAlign = 'center'
  ctx.fillText(name, 0, 0)
  ctx.restore()
}

function roundedRectShape(path, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2))
  const s = radius * 0.4477
  path.moveTo(x + radius, y)
  path.lineTo(x + w - radius, y)
  path.bezierCurveTo(x + w - s, y, x + w, y + s, x + w, y + radius)
  path.lineTo(x + w, y + h - radius)
  path.bezierCurveTo(x + w, y + h - s, x + w - s, y + h, x + w - radius, y + h)
  path.lineTo(x + radius, y + h)
  path.bezierCurveTo(x + s, y + h, x, y + h - s, x, y + h - radius)
  path.lineTo(x, y + radius)
  path.bezierCurveTo(x, y + s, x + s, y, x + radius, y)
  path.closePath()
}

function makeNoiseNormalTexture(size, seed, repeatX, repeatY) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const rng = createRng(seed)
  const field = new Float32Array(size * size)
  for (let i = 0; i < field.length; i++) field[i] = rng()
  const sample = (x, y) => field[((y + size) % size) * size + ((x + size) % size)]
  const img = ctx.createImageData(size, size)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (sample(x - 1, y) - sample(x + 1, y)) * 1.6
      const dy = (sample(x, y - 1) - sample(x, y + 1)) * 1.6
      const len = Math.hypot(dx, dy, 1)
      const idx = (y * size + x) * 4
      img.data[idx] = (dx / len * 0.5 + 0.5) * 255
      img.data[idx + 1] = (dy / len * 0.5 + 0.5) * 255
      img.data[idx + 2] = (1 / len * 0.5 + 0.5) * 255
      img.data[idx + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(repeatX, repeatY)
  return texture
}

function createStudioEnvironment(renderer) {
  const envScene = new THREE.Scene()
  envScene.background = new THREE.Color(0.035, 0.035, 0.04)
  const plane = new THREE.PlaneGeometry(1, 1)
  const materials = []
  const addLightPanel = (gray, position, scale, rotationZ = 0) => {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(gray, gray, gray), side: THREE.DoubleSide })
    materials.push(material)
    const mesh = new THREE.Mesh(plane, material)
    mesh.position.set(...position)
    mesh.scale.set(scale[0], scale[1], 1)
    mesh.lookAt(0, 0, 0)
    mesh.rotateZ(rotationZ)
    envScene.add(mesh)
  }
  addLightPanel(2.6, [0, 4.5, 8], [9, 4])
  addLightPanel(6, [-5.5, 0.5, 7], [0.9, 14])
  addLightPanel(4, [5, -0.5, 8], [0.6, 14])
  addLightPanel(3.5, [0, -1, 9], [24, 0.35], Math.PI / 3)
  addLightPanel(2.5, [1, 2.5, 9], [24, 0.2], Math.PI / 3)
  addLightPanel(1.4, [0, 6, -6], [12, 4])
  addLightPanel(0.5, [0, -7, 1], [16, 6])
  addLightPanel(0.9, [8, 0, -2], [4, 10])
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTexture = pmrem.fromScene(envScene, 0.035)
  pmrem.dispose()
  plane.dispose()
  materials.forEach((material) => material.dispose())
  return envTexture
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
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    } catch {
      return undefined
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(0x000000, 0)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1
    const canvas = renderer.domElement
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.display = 'block'
    container.appendChild(canvas)

    const scene = new THREE.Scene()
    const environment = createStudioEnvironment(renderer)
    scene.environment = environment.texture
    const camera = new THREE.PerspectiveCamera(VIEW_ANGLE, 1, 0.1, 100)
    camera.position.set(0, 0, HALF_HEIGHT / Math.tan(THREE.MathUtils.degToRad(VIEW_ANGLE / 2)))
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.05)
    keyLight.position.set(-2.5, 4, 6)
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.22)
    fillLight.position.set(3, -1, 4)
    scene.add(keyLight, fillLight)

    const state = createPendant()
    state.body.inverseInertia.set(
      12 / (CARD_HEIGHT * CARD_HEIGHT + CARD_THICKNESS * CARD_THICKNESS),
      12 / (CARD_WIDTH * CARD_WIDTH + CARD_THICKNESS * CARD_THICKNESS),
      12 / (CARD_WIDTH * CARD_WIDTH + CARD_HEIGHT * CARD_HEIGHT),
    )
    const params = buildParams(!reduceMotion)

    const cardCanvas = document.createElement('canvas')
    cardCanvas.width = Math.round(FRONT_W * PAINT_SCALE)
    cardCanvas.height = Math.round(FRONT_H * PAINT_SCALE)
    const cardTexture = new THREE.CanvasTexture(cardCanvas)
    cardTexture.colorSpace = THREE.SRGBColorSpace
    cardTexture.anisotropy = renderer.capabilities.getMaxAnisotropy()

    const backCanvas = document.createElement('canvas')
    backCanvas.width = Math.round(FRONT_W * PAINT_SCALE)
    backCanvas.height = Math.round(FRONT_H * PAINT_SCALE)
    const backTexture = new THREE.CanvasTexture(backCanvas)
    backTexture.colorSpace = THREE.SRGBColorSpace
    backTexture.anisotropy = renderer.capabilities.getMaxAnisotropy()

    const strapCanvas = document.createElement('canvas')
    strapCanvas.width = 256
    strapCanvas.height = 1024
    const strapTexture = new THREE.CanvasTexture(strapCanvas)
    strapTexture.colorSpace = THREE.SRGBColorSpace
    strapTexture.anisotropy = renderer.capabilities.getMaxAnisotropy()

    const paperNormal = makeNoiseNormalTexture(128, 19, 5, 7)
    const fabricNormal = makeNoiseNormalTexture(128, 7, 3, 16)

    const metalMaterial = new THREE.MeshStandardMaterial({ color: 0xd8dde5, metalness: 1, roughness: 0.18 })
    const bodyMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x03040a,
      roughness: 0.35,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    })
    const faceMaterial = new THREE.MeshPhysicalMaterial({
      map: cardTexture,
      normalMap: paperNormal,
      normalScale: new THREE.Vector2(0.06, 0.06),
      roughness: 0.45,
      metalness: 0,
      clearcoat: 0.7,
      clearcoatRoughness: 0.1,
      envMapIntensity: 0.35,
    })
    const backMaterial = new THREE.MeshPhysicalMaterial({
      map: backTexture,
      normalMap: paperNormal,
      normalScale: new THREE.Vector2(0.06, 0.06),
      roughness: 0.45,
      metalness: 0,
      clearcoat: 0.7,
      clearcoatRoughness: 0.1,
      envMapIntensity: 0.35,
    })
    const strapMaterial = new THREE.MeshPhysicalMaterial({
      map: strapTexture,
      normalMap: fabricNormal,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughness: 0.82,
      sheen: 0.35,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color(0.18, 0.18, 0.2),
      envMapIntensity: 0.25,
      side: THREE.DoubleSide,
    })

    const cardShape = new THREE.Shape()
    roundedRectShape(cardShape, -CARD_WIDTH / 2, -CARD_HEIGHT / 2, CARD_WIDTH, CARD_HEIGHT, CARD_RADIUS)
    const slotPath = new THREE.Path()
    roundedRectShape(slotPath, -SLOT_WIDTH / 2, SLOT_Y - SLOT_HEIGHT / 2, SLOT_WIDTH, SLOT_HEIGHT, SLOT_HEIGHT / 2)
    cardShape.holes.push(slotPath)

    const bodyDepth = 0.018 * CARD_SCALE
    const bevel = 0.007 * CARD_SCALE
    const bodyGeometry = new THREE.ExtrudeGeometry(cardShape, {
      depth: bodyDepth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 5,
      curveSegments: 24,
    })
    bodyGeometry.translate(0, 0, -bodyDepth / 2)
    const faceGeometry = new THREE.ShapeGeometry(cardShape, 24)
    const facePositions = faceGeometry.attributes.position
    const faceUvs = faceGeometry.attributes.uv
    for (let i = 0; i < facePositions.count; i++) {
      faceUvs.setXY(i, (facePositions.getX(i) + CARD_WIDTH / 2) / CARD_WIDTH, (facePositions.getY(i) + CARD_HEIGHT / 2) / CARD_HEIGHT)
    }
    faceUvs.needsUpdate = true
    const backGeometry = faceGeometry.clone()
    const faceZ = (bodyDepth / 2 + bevel) * 1.03

    const bodyMesh = new THREE.Mesh(bodyGeometry, bodyMaterial)
    const frontMesh = new THREE.Mesh(faceGeometry, faceMaterial)
    frontMesh.position.z = faceZ
    const backMesh = new THREE.Mesh(backGeometry, backMaterial)
    backMesh.position.z = -faceZ
    backMesh.rotation.y = Math.PI
    const cardRing = new THREE.Mesh(new THREE.TorusGeometry(0.095 * CARD_SCALE, 0.0135 * CARD_SCALE, 18, 72), metalMaterial)
    cardRing.position.set(0, RING_Y, 0)
    cardRing.rotation.y = Math.PI / 2 - 0.7

    const cardGroup = new THREE.Group()
    cardGroup.add(bodyMesh, frontMesh, backMesh, cardRing)

    const clipWidth = 0.2309 * CARD_SCALE
    const clipHeight = 0.122 * CARD_SCALE
    const clipShape = new THREE.Shape()
    roundedRectShape(clipShape, -clipWidth / 2, -clipHeight / 2, clipWidth, clipHeight, 0.024 * CARD_SCALE)
    const clipGeometry = new THREE.ExtrudeGeometry(clipShape, {
      depth: 0.02 * CARD_SCALE,
      bevelEnabled: true,
      bevelThickness: 0.014 * CARD_SCALE,
      bevelSize: 0.014 * CARD_SCALE,
      bevelSegments: 6,
      curveSegments: 10,
    })
    clipGeometry.translate(0, 0, -0.01 * CARD_SCALE)
    const clipMesh = new THREE.Mesh(clipGeometry, metalMaterial)
    clipMesh.position.set(0, 0.107 * CARD_SCALE, 0)
    const linkGeometry = new THREE.TorusGeometry(0.036 * CARD_SCALE, 0.0105 * CARD_SCALE, 14, 40)
    const linkMesh = new THREE.Mesh(linkGeometry, metalMaterial)
    const clipGroup = new THREE.Group()
    clipGroup.add(clipMesh, linkMesh)
    scene.add(clipGroup)

    const strapGeometry = new THREE.BufferGeometry()
    const ribbonVertexCount = RIBBON_SAMPLES * RIBBON_COLS
    const strapPositions = new Float32Array(ribbonVertexCount * 3)
    const strapNormals = new Float32Array(ribbonVertexCount * 3)
    const strapUvs = new Float32Array(ribbonVertexCount * 2)
    const strapIndex = []
    for (let e = 0; e < RIBBON_SAMPLES; e++) {
      for (let c = 0; c < RIBBON_COLS; c++) {
        const idx = e * RIBBON_COLS + c
        strapUvs[idx * 2] = RIBBON_ACROSS[c]
        strapUvs[idx * 2 + 1] = 1 - e / (RIBBON_SAMPLES - 1)
      }
    }
    for (let e = 0; e < RIBBON_SAMPLES - 1; e++) {
      for (let c = 0; c < RIBBON_COLS - 1; c++) {
        const a = e * RIBBON_COLS + c
        const b = a + RIBBON_COLS
        strapIndex.push(a, b, a + 1, a + 1, b, b + 1)
      }
    }
    strapGeometry.setAttribute('position', new THREE.BufferAttribute(strapPositions, 3))
    strapGeometry.setAttribute('normal', new THREE.BufferAttribute(strapNormals, 3))
    strapGeometry.setAttribute('uv', new THREE.BufferAttribute(strapUvs, 2))
    strapGeometry.setIndex(strapIndex)
    const strap = new THREE.Mesh(strapGeometry, strapMaterial)
    strap.frustumCulled = false

    const world = new THREE.Group()
    world.add(cardGroup, strap)
    scene.add(world)

    const ribbonPoints = Array.from({ length: RIBBON_SAMPLES }, () => new THREE.Vector3())
    const ribbonPreviousAcross = new THREE.Vector3(1, 0, 0)
    const curvePoints = Array.from({ length: ROPE_SEGMENTS + 2 }, () => new THREE.Vector3())
    let curve = null
    let curvePointCount = 0
    const upDir = new THREE.Vector3()
    const acrossEnd = new THREE.Vector3()
    const clipFacing = new THREE.Vector3()
    const clipBasis = new THREE.Matrix4()
    const tangent = new THREE.Vector3()
    const toCamera = new THREE.Vector3()
    const across = new THREE.Vector3()
    const facing = new THREE.Vector3()
    const acrossTwisted = new THREE.Vector3()
    const facingFinal = new THREE.Vector3()
    const tipEnd = new THREE.Vector3()
    const tuckEnd = new THREE.Vector3()
    const endPoint = new THREE.Vector3()

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    const cardTargets = [frontMesh, backMesh]
    let press = null
    let disposed = false
    let frameId = 0
    let last = performance.now()
    let inView = true
    let loadedPhoto = null
    let released = false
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
      if (reduceMotion) {
        resetRope(state, false)
        return
      }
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

      endPoint.copy(state.nodes[ROPE_SEGMENTS])
      let lastNode = ROPE_SEGMENTS - 1
      const tipLength = 0.236 * CARD_SCALE
      while (lastNode > 0 && state.nodes[lastNode].distanceTo(endPoint) < tipLength * 1.1) lastNode--
      const pointCount = lastNode + 3
      if (!curve || pointCount !== curvePointCount) {
        curvePointCount = pointCount
        curve = new THREE.CatmullRomCurve3(curvePoints.slice(0, pointCount), false, 'centripetal')
      }
      for (let i = 0; i <= lastNode; i++) curvePoints[i].copy(state.nodes[i])
      upDir.subVectors(state.nodes[lastNode], endPoint)
      if (upDir.lengthSq() < 1e-8) upDir.set(0, 1, 0).applyQuaternion(body.quaternion)
      upDir.normalize()
      tipEnd.copy(endPoint).addScaledVector(upDir, tipLength)
      tuckEnd.copy(endPoint).addScaledVector(upDir, 0.0885 * CARD_SCALE)
      curvePoints[lastNode + 1].copy(tipEnd)
      curvePoints[lastNode + 2].copy(tuckEnd)
      curve.updateArcLengths()

      for (let e = 0; e < RIBBON_SAMPLES; e++) curve.getPointAt(e / (RIBBON_SAMPLES - 1), ribbonPoints[e])
      const curveLength = curve.getLength()
      const tipFactor = 1 - tipEnd.distanceTo(tuckEnd) / Math.max(curveLength, 0.001)
      const ropeLength = state.rest * ROPE_SEGMENTS
      const ribbonWidth = STRAP_BASE_WIDTH / Math.pow(Math.max(1, curveLength / Math.max(ropeLength, 0.001)), 0.35)
      const twistTotal = reduceMotion ? 0 : state.twist
      for (let e = 0; e < RIBBON_SAMPLES; e++) {
        const before = ribbonPoints[Math.max(0, e - 1)]
        const after = ribbonPoints[Math.min(RIBBON_SAMPLES - 1, e + 1)]
        tangent.subVectors(after, before)
        if (tangent.lengthSq() < 1e-12) tangent.set(0, -1, 0)
        tangent.normalize()
        toCamera.subVectors(camera.position, ribbonPoints[e]).normalize()
        across.crossVectors(toCamera, tangent)
        if (across.lengthSq() < 1e-10) across.copy(e > 0 ? ribbonPreviousAcross : v1.set(1, 0, 0))
        across.normalize()
        if (e > 0 && across.dot(ribbonPreviousAcross) < 0) across.negate()
        ribbonPreviousAcross.copy(across)
        const twist = -twistTotal * Math.pow(Math.min(1, e / (RIBBON_SAMPLES - 1) / tipFactor), 1.3)
        facing.crossVectors(tangent, across)
        acrossTwisted.copy(across).multiplyScalar(Math.cos(twist)).addScaledVector(facing, Math.sin(twist))
        facingFinal.crossVectors(tangent, acrossTwisted)
        const p = ribbonPoints[e]
        for (let c = 0; c < RIBBON_COLS; c++) {
          const offset = (RIBBON_ACROSS[c] - 0.5) * ribbonWidth
          const idx = (e * RIBBON_COLS + c) * 3
          strapPositions[idx] = p.x + acrossTwisted.x * offset
          strapPositions[idx + 1] = p.y + acrossTwisted.y * offset
          strapPositions[idx + 2] = p.z + acrossTwisted.z * offset
          const [cosN, sinN] = RIBBON_NORMALS[c]
          strapNormals[idx] = facingFinal.x * cosN + acrossTwisted.x * sinN
          strapNormals[idx + 1] = facingFinal.y * cosN + acrossTwisted.y * sinN
          strapNormals[idx + 2] = facingFinal.z * cosN + acrossTwisted.z * sinN
        }
        if (e === RIBBON_SAMPLES - 1) acrossEnd.copy(acrossTwisted)
      }
      strapGeometry.attributes.position.needsUpdate = true
      strapGeometry.attributes.normal.needsUpdate = true

      acrossEnd.addScaledVector(upDir, -acrossEnd.dot(upDir))
      if (acrossEnd.lengthSq() < 1e-8) acrossEnd.set(1, 0, 0)
      acrossEnd.normalize()
      clipFacing.crossVectors(acrossEnd, upDir).normalize()
      clipBasis.makeBasis(acrossEnd, upDir, clipFacing)
      clipGroup.quaternion.setFromRotationMatrix(clipBasis)
      clipGroup.position.copy(endPoint)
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
          document.fonts.load('500 20px Inter'),
          document.fonts.load('900 40px Inter'),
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
      paperNormal.dispose()
      fabricNormal.dispose()
      environment.dispose()
      bodyGeometry.dispose()
      faceGeometry.dispose()
      backGeometry.dispose()
      clipGeometry.dispose()
      linkGeometry.dispose()
      cardRing.geometry.dispose()
      bodyMaterial.dispose()
      faceMaterial.dispose()
      backMaterial.dispose()
      strapMaterial.dispose()
      metalMaterial.dispose()
      strapGeometry.dispose()
      renderer.dispose()
      canvas.remove()
    }
  }, [])

  return <div ref={containerRef} aria-hidden="true" className="absolute inset-0 select-none" />
}
