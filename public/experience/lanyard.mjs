// The badge, ribbon and elastic chain are drawn locally for the experience.
const BADGE_WIDTH = 1.72
const BADGE_HEIGHT = 2.31
const JOINT_TO_TOP = .29
const VIEW_HEIGHT = 5.25
const STRAP_LINKS = 12
const STRAP_STEPS = 40
const STEP = 1 / 90
const REST_LENGTH = 2.34
const PORTRAIT_UV = { left: 29 / 480, right: 451 / 480, bottom: 130 / 644, top: 553 / 644 }
const portraitUrl = new URL('../assets/junior-lanyard-portrait.webp', import.meta.url).href

const COLORS = {
  front: ['#d7e9fa', '#8daacd'], back: ['#f1f8ff', '#afc9e5'], ink: '#1d334f', panel: '#314f75',
  shell: '#57779c', metal: '#b9c9da', slot: '#456180', detail: '#9abde4', highlight: '#e8f5ff',
  strap: ['#3e587b', '#a5c3e0', '#567398', '#8baacb', '#4f6e92', '#9fb9d5', '#374e70'],
  light: ['#eaf4ff', '#435e85', '#f2f9ff'], pixels: ['#2b4f78', '#5f9cda', '#c7e7ff'],
}

const clamp = (value, low, high) => Math.max(low, Math.min(high, value))

function rounded(context, x, y, width, height, radius) {
  context.beginPath()
  context.roundRect(x, y, width, height, radius)
}

function cardTexture(THREE, back) {
  const canvas = document.createElement('canvas')
  canvas.width = 480
  canvas.height = 644
  const context = canvas.getContext('2d')
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4

  const paint = portrait => {
    context.clearRect(0, 0, 480, 644)
    context.save()
    rounded(context, 2, 2, 476, 640, 30)
    context.clip()
    const card = context.createLinearGradient(0, 0, 460, 640)
    const [surface, shade] = back ? COLORS.back : COLORS.front
    card.addColorStop(0, surface)
    card.addColorStop(1, shade)
    context.fillStyle = card
    context.fillRect(0, 0, 480, 644)
    context.strokeStyle = '#fff9'
    context.lineWidth = 3
    rounded(context, 12, 12, 456, 620, 22)
    context.stroke()
    context.font = '700 18px monospace'
    context.fillStyle = COLORS.ink
    context.fillText('PROJECT PAGE', 35, 54)

    // The oblong cutout and darker inset make the metal clip legible.
    context.fillStyle = COLORS.slot
    rounded(context, 202, 18, 76, 18, 9)
    context.fill()
    context.strokeStyle = COLORS.highlight
    context.lineWidth = 2
    context.stroke()

    if (back) {
      context.fillStyle = COLORS.panel
      rounded(context, 34, 112, 412, 258, 20)
      context.fill()
      context.save()
      context.clip()
      const step = 1.32
      for (let line = 0; line < 11; line++) {
        context.beginPath()
        for (let x = 0; x <= 412; x += 3) {
          const frequency = (x / 39) + line * .35
          const envelope = Math.sin(Math.PI * x / 412) ** .85
          const y = 241 + (line - 5) * 12 + Math.sin(frequency) * (11 + line * step) * envelope
          if (x === 0) context.moveTo(x + 34, y)
          else context.lineTo(x + 34, y)
        }
        context.strokeStyle = line === 5 ? COLORS.highlight : `${COLORS.detail}99`
        context.lineWidth = line === 5 ? 3.2 : 1.4
        context.stroke()
      }
      context.restore()
      context.fillStyle = COLORS.ink
      context.font = '700 34px monospace'
      context.fillText('MULTIMODAL', 35, 436)
      context.fillText('AUDIO INTELLIGENCE', 35, 478)
      context.font = '700 26px monospace'
      context.fillText('& AI ENGINEERING', 35, 521)
    } else {
      context.save()
      rounded(context, 29, 91, 422, 423, 23)
      context.clip()
      const photoMat = context.createLinearGradient(50, 91, 460, 507)
      photoMat.addColorStop(0, COLORS.shell)
      photoMat.addColorStop(1, COLORS.ink)
      context.fillStyle = photoMat
      context.fillRect(29, 91, 422, 423)
      if (portrait) {
        const side = Math.min(portrait.naturalWidth, portrait.naturalHeight)
        const startX = (portrait.naturalWidth - side) / 2
        const startY = (portrait.naturalHeight - side) * .20
        context.drawImage(portrait, startX, startY, side, side, 29, 91, 422, 423)
      }
      context.restore()
      context.fillStyle = COLORS.ink
      context.font = '700 33px monospace'
      context.fillText('JUNIOR HU', 35, 564)
      context.font = '700 18px monospace'
      context.fillText('AI ENGINEERING', 35, 602)
      for (let i = 0; i < 5; i++) {
        context.fillStyle = i % 2 ? COLORS.shell : COLORS.ink
        context.fillRect(378 + i * 12, 571 + (i % 3) * 3, 5, 25 - (i % 3) * 6)
      }
    }
    context.restore()
    texture.needsUpdate = true
  }
  paint()
  return { texture, paint }
}

function ribbonTexture(THREE) {
  const canvas = document.createElement('canvas')
  canvas.width = 96
  canvas.height = 640
  const context = canvas.getContext('2d')
  const thread = context.createLinearGradient(0, 0, 96, 0)
  for (const [index, position] of [0, .08, .13, .5, .87, .93, 1].entries()) {
    thread.addColorStop(position, COLORS.strap[index])
  }
  context.fillStyle = thread
  context.fillRect(0, 0, 96, 640)
  for (let y = 0; y < 640; y += 4) {
    const offset = y % 8 === 0 ? 0 : 3
    for (let x = offset; x < 96; x += 6) {
      context.fillStyle = ((x - offset) / 6 + y / 4) % 2 === 0 ? `${COLORS.highlight}50` : `${COLORS.ink}63`
      context.fillRect(x, y, 3, 2)
    }
    context.fillStyle = `${COLORS.ink}47`
    context.fillRect(0, y + 3, 96, 1)
  }
  for (const x of [8, 85]) {
    context.fillStyle = `${COLORS.highlight}5e`
    context.fillRect(x, 0, 2, 640)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function badgeShell(THREE) {
  const x = -BADGE_WIDTH / 2
  const y = -BADGE_HEIGHT / 2
  const right = x + BADGE_WIDTH
  const top = y + BADGE_HEIGHT
  const radius = .1
  const shape = new THREE.Shape()
  shape.moveTo(x + radius, y)
  shape.lineTo(right - radius, y)
  shape.quadraticCurveTo(right, y, right, y + radius)
  shape.lineTo(right, top - radius)
  shape.quadraticCurveTo(right, top, right - radius, top)
  shape.lineTo(x + radius, top)
  shape.quadraticCurveTo(x, top, x, top - radius)
  shape.lineTo(x, y + radius)
  shape.quadraticCurveTo(x, y, x + radius, y)
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: .041, bevelEnabled: true, bevelThickness: .012, bevelSize: .018, bevelSegments: 3,
  })
  geometry.translate(0, 0, -.021)
  return geometry
}

function portraitPixels(THREE, texture) {
  const cube = new THREE.BoxGeometry(1, 1, 1)
  const geometry = new THREE.InstancedBufferGeometry()
  geometry.copy(cube)
  cube.dispose()
  const cells = []
  const columns = 40
  const rows = 40
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const u = PORTRAIT_UV.left + (PORTRAIT_UV.right - PORTRAIT_UV.left) * (column + .5) / columns
      const v = PORTRAIT_UV.bottom + (PORTRAIT_UV.top - PORTRAIT_UV.bottom) * (row + .5) / rows
      const seed = ((row * 1031 + column * 4259) % 643) / 643
      cells.push(u, v, seed)
    }
  }
  geometry.setAttribute('aCell', new THREE.InstancedBufferAttribute(new Float32Array(cells), 3))
  geometry.instanceCount = cells.length / 3
  const uniforms = {
    uPortrait: { value: texture },
    uCardSize: { value: new THREE.Vector2(BADGE_WIDTH, BADGE_HEIGHT) },
    uPointer: { value: new THREE.Vector2() },
    uTrail: { value: new THREE.Vector2() },
    uPulse: { value: new THREE.Vector2() },
    uPulseAge: { value: 1 },
    uStrength: { value: 0 },
    uDarkColor: { value: new THREE.Color(COLORS.pixels[0]) },
    uMidColor: { value: new THREE.Color(COLORS.pixels[1]) },
    uGlowColor: { value: new THREE.Color(COLORS.pixels[2]) },
  }
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    vertexShader: `
      attribute vec3 aCell;
      uniform vec2 uCardSize, uPointer, uTrail, uPulse;
      uniform float uStrength, uPulseAge;
      varying vec2 vCellUV;
      varying vec3 vNormal;
      varying float vEnergy, vRing, vSeed;
      void main() {
        vec2 center = (aCell.xy - .5) * uCardSize;
        vec2 stroke = uPointer - uTrail;
        vec2 offset = center - uTrail;
        vec2 nearest = uTrail + stroke * clamp(dot(offset, stroke) / max(.0001, dot(stroke, stroke)), 0.0, 1.0);
        vec2 local = center - nearest;
        float wake = (1.0 - smoothstep(.017, .25, length(local))) * uStrength;
        vec2 pulseRay = center - uPulse;
        float radius = uPulseAge * .91;
        float ring = (1.0 - smoothstep(.014, .067, abs(length(pulseRay) - radius))) * (1.0 - uPulseAge);
        float energy = max(wake, ring * .9);
        vec2 drift = local / (length(local) + .025) * wake * (.043 + .038 * aCell.z);
        drift += pulseRay / (length(pulseRay) + .025) * ring * .022;
        vec3 lift = vec3(center + drift, .038 + wake * (.034 + .064 * aCell.z) + ring * .023);
        vCellUV = aCell.xy;
        vNormal = normalize(normalMatrix * normal);
        vEnergy = energy;
        vRing = ring;
        vSeed = aCell.z;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(lift + position * .035 * (.72 + energy * .42), 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uPortrait;
      uniform vec3 uDarkColor, uMidColor, uGlowColor;
      varying vec2 vCellUV;
      varying vec3 vNormal;
      varying float vEnergy, vRing, vSeed;
      void main() {
        if (vEnergy < .065) discard;
        float tone = dot(texture2D(uPortrait, vCellUV).rgb, vec3(.2126, .7152, .0722));
        vec3 color = mix(uDarkColor, uMidColor, smoothstep(.05, .52, tone));
        color = mix(color, uGlowColor, smoothstep(.45, 1.0, tone) * (.68 + vSeed * .30));
        color *= .64 + .36 * max(0.0, dot(vNormal, normalize(vec3(-.42, .67, 1.0))));
        color = mix(color, uGlowColor, vRing * .57);
        gl_FragColor = vec4(color, min(.89, vEnergy * .94));
        #include <colorspace_fragment>
      }
    `,
  })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.frustumCulled = false
  mesh.visible = false
  mesh.renderOrder = 1
  return { mesh, uniforms }
}

function makeWorld(THREE, canvas) {
  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  } catch {
    return null
  }
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7))
  const scene = new THREE.Scene()
  scene.add(new THREE.HemisphereLight(COLORS.light[0], COLORS.light[1], 2.1))
  const key = new THREE.DirectionalLight(COLORS.light[2], 2.6)
  key.position.set(-3, 4, 7)
  scene.add(key)
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 22)
  camera.position.z = VIEW_HEIGHT / (2 * Math.tan(camera.fov * Math.PI / 360))
  camera.updateMatrixWorld()

  const badge = new THREE.Group()
  const card = new THREE.Group()
  card.position.y = -BADGE_HEIGHT / 2 - JOINT_TO_TOP
  badge.add(card)
  const shell = new THREE.Mesh(
    badgeShell(THREE),
    new THREE.MeshStandardMaterial({ color: COLORS.shell, roughness: .43, metalness: .24 }),
  )
  card.add(shell)

  const front = cardTexture(THREE, false)
  const back = cardTexture(THREE, true)
  const faceGeometry = new THREE.PlaneGeometry(BADGE_WIDTH, BADGE_HEIGHT)
  let frontFace
  for (const [texture, side] of [[front.texture, 1], [back.texture, -1]]) {
    const face = new THREE.Mesh(faceGeometry, new THREE.MeshBasicMaterial({ map: texture, transparent: true, alphaTest: .35 }))
    face.position.z = side * .036
    if (side < 0) face.rotation.y = Math.PI
    else frontFace = face
    card.add(face)
  }
  const pixels = portraitPixels(THREE, front.texture)
  card.add(pixels.mesh)

  const steel = new THREE.MeshStandardMaterial({ color: COLORS.metal, roughness: .25, metalness: .62 })
  const clip = new THREE.Mesh(new THREE.TorusGeometry(.083, .018, 10, 28), steel)
  clip.position.set(0, -.095, .016)
  clip.scale.y = 1.28
  const stem = new THREE.Mesh(new THREE.CapsuleGeometry(.043, .11, 4, 12), steel)
  stem.position.set(0, -.203, .026)
  const rider = new THREE.Mesh(new THREE.BoxGeometry(.19, .06, .079), steel)
  rider.position.y = -.281
  badge.add(clip, stem, rider)
  scene.add(badge)

  const ribbonGeometry = new THREE.BufferGeometry()
  const positions = new Float32Array((STRAP_STEPS + 1) * 6)
  const uv = new Float32Array((STRAP_STEPS + 1) * 4)
  const indices = []
  for (let i = 0; i <= STRAP_STEPS; i++) {
    const v = 1 - i / STRAP_STEPS
    uv.set([0, v, 1, v], i * 4)
    if (i === STRAP_STEPS) continue
    const a = i * 2
    indices.push(a, a + 1, a + 2, a + 2, a + 1, a + 3)
  }
  const position = new THREE.BufferAttribute(positions, 3)
  position.setUsage(THREE.DynamicDrawUsage)
  ribbonGeometry.setAttribute('position', position)
  ribbonGeometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  ribbonGeometry.setIndex(indices)
  const ribbon = new THREE.Mesh(
    ribbonGeometry,
    new THREE.MeshStandardMaterial({ map: ribbonTexture(THREE), roughness: .83, side: THREE.DoubleSide }),
  )
  ribbon.frustumCulled = false
  scene.add(ribbon)

  const anchor = new THREE.Vector3(0, VIEW_HEIGHT * .52, 0)
  const points = Array.from({ length: STRAP_LINKS + 1 }, (_, i) => {
    const point = new THREE.Vector3(0, anchor.y - i * REST_LENGTH / STRAP_LINKS, 0)
    return { point, previous: point.clone(), mass: i === 0 ? 0 : i === STRAP_LINKS ? .37 : 1 }
  })
  const curve = new THREE.CatmullRomCurve3(points.map(item => item.point))
  const end = points[STRAP_LINKS]
  const motion = new THREE.Vector3()
  const separation = new THREE.Vector3()
  const tangent = new THREE.Vector3()
  const normal = new THREE.Vector3(0, 0, 1)
  const across = new THREE.Vector3()
  const at = new THREE.Vector3()
  const corners = [
    new THREE.Vector3(-BADGE_WIDTH / 2, 0, 0), new THREE.Vector3(BADGE_WIDTH / 2, 0, 0),
    new THREE.Vector3(BADGE_WIDTH / 2, BADGE_HEIGHT, 0), new THREE.Vector3(-BADGE_WIDTH / 2, BADGE_HEIGHT, 0),
  ]
  let width = 1
  let height = 1
  let time = 0
  let stretch = 1
  let roll = 0
  let pitch = 0
  let turn = 0
  let turnTarget = 0
  let turnSpeed = 0
  const turnWithDrag = new THREE.Vector3()
  const ray = new THREE.Raycaster()
  const device = new THREE.Vector2()
  const touched = new THREE.Vector2()
  let wasOverPortrait = false
  let lastPixelUpdate = 0

  function updatePortrait(pointer, animated) {
    const { mesh, uniforms } = pixels
    if (!animated) {
      uniforms.uStrength.value = 0
      uniforms.uPulseAge.value = 1
      wasOverPortrait = false
      lastPixelUpdate = 0
      mesh.visible = false
      return
    }
    const now = performance.now()
    const elapsed = lastPixelUpdate ? Math.min(.06, (now - lastPixelUpdate) / 1000) : STEP
    lastPixelUpdate = now
    uniforms.uPulseAge.value = Math.min(1, uniforms.uPulseAge.value + elapsed * 1.62)

    let overPortrait = false
    if (pointer.active && Math.cos(turn) > .1) {
      device.set(pointer.x * 2 / width - 1, 1 - pointer.y * 2 / height)
      frontFace.updateWorldMatrix(true, false)
      ray.setFromCamera(device, camera)
      const hit = ray.intersectObject(frontFace, false)[0]?.uv
      overPortrait = Boolean(hit && hit.x >= PORTRAIT_UV.left && hit.x <= PORTRAIT_UV.right
        && hit.y >= PORTRAIT_UV.bottom && hit.y <= PORTRAIT_UV.top)
      if (overPortrait) {
        touched.copy(hit).subScalar(.5).multiply(uniforms.uCardSize.value)
        const distance = touched.distanceTo(uniforms.uPointer.value)
        if (!wasOverPortrait) {
          uniforms.uPointer.value.copy(touched)
          uniforms.uTrail.value.copy(touched)
        }
        if (!wasOverPortrait || (uniforms.uPulseAge.value > .50 && distance > .13)) {
          uniforms.uPulse.value.copy(touched)
          uniforms.uPulseAge.value = 0
        }
        uniforms.uPointer.value.lerp(touched, 1 - Math.exp(-elapsed * 27))
      }
    }
    uniforms.uTrail.value.lerp(uniforms.uPointer.value, 1 - Math.exp(-elapsed * (overPortrait ? 9 : 17)))
    const strength = uniforms.uStrength
    strength.value += ((overPortrait ? 1 : 0) - strength.value) * (1 - Math.exp(-elapsed * (overPortrait ? 16 : 9)))
    mesh.visible = strength.value > .055 || uniforms.uPulseAge.value < .92
    wasOverPortrait = overPortrait
  }

  function resize(nextWidth, nextHeight) {
    width = nextWidth
    height = nextHeight
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
  }

  function resetPose() {
    stretch = 1
    for (const [index, particle] of points.entries()) {
      particle.point.set(0, anchor.y - index * REST_LENGTH / STRAP_LINKS, 0)
      particle.previous.copy(particle.point)
    }
    roll = 0
    pitch = 0
    turnSpeed = 0
    turn = turnTarget
  }

  function step(drag) {
    time += STEP
    anchor.x = Math.sin(time * 1.46) * .031 + Math.sin(time * .72) * .015
    anchor.z = Math.sin(time * 1.2) * .036
    const desiredLength = drag ? drag.target.distanceTo(anchor) * 1.005 / REST_LENGTH : 1
    stretch += (clamp(desiredLength, 1, 1.35) - stretch) * .12
    const length = REST_LENGTH * stretch / STRAP_LINKS

    for (let i = 1; i <= STRAP_LINKS; i++) {
      const particle = points[i]
      motion.subVectors(particle.point, particle.previous).multiplyScalar(i === STRAP_LINKS ? .978 : .973)
      particle.previous.copy(particle.point)
      particle.point.add(motion)
      particle.point.y -= 7.8 * STEP * STEP
      particle.point.z *= .993
    }
    if (drag) {
      end.point.lerp(drag.target, .39)
      end.previous.lerp(end.point, .31)
    }

    // Resolve the shared endpoints repeatedly. The heavier card keeps momentum
    // on release while the woven band straightens and recovers its length.
    for (let pass = 0; pass < 7; pass++) {
      points[0].point.copy(anchor)
      for (let i = 1; i <= STRAP_LINKS; i++) {
        const a = points[i - 1]
        const b = points[i]
        separation.subVectors(b.point, a.point)
        const distance = separation.length()
        const inverseMass = a.mass + b.mass
        separation.multiplyScalar((distance - length) / (Math.max(.0001, distance) * inverseMass))
        a.point.addScaledVector(separation, a.mass)
        b.point.addScaledVector(separation, -b.mass)
      }
    }

    const tether = separation.subVectors(points[STRAP_LINKS - 1].point, end.point)
    const targetRoll = clamp(-Math.atan2(tether.x, Math.max(.07, tether.y)) * .72, -1.07, 1.07)
    roll += (targetRoll - roll) * .123
    const targetPitch = clamp((end.point.z - end.previous.z) * 19 + tether.z * .7, -.38, .38)
    pitch += (targetPitch - pitch) * .12
    const dragYaw = drag ? clamp(drag.velocity.x * .057, -.52, .52) : 0
    turnSpeed += (turnTarget + dragYaw - turn) * .048
    turnSpeed *= .80
    turn += turnSpeed
  }

  function keepBadgeInFrame(dragging) {
    const inset = 8
    let bounds = hitBounds()
    for (let pass = 0; pass < 2; pass++) {
      const safeLeft = bounds.width < width - inset * 2
        ? clamp(bounds.left, inset, width - inset - bounds.width)
        : (width - bounds.width) / 2
      const safeTop = bounds.height < height - inset * 2
        ? clamp(bounds.top, inset, height - inset - bounds.height)
        : (height - bounds.height) / 2
      const ratio = VIEW_HEIGHT / height * (camera.position.z - end.point.z) / camera.position.z
      const shiftX = (safeLeft - bounds.left) * ratio
      const shiftY = (bounds.top - safeTop) * ratio
      if (Math.hypot(shiftX, shiftY) < ratio * .45) break

      const velocityX = end.point.x - end.previous.x
      const velocityY = end.point.y - end.previous.y
      end.point.x += shiftX
      end.point.y += shiftY
      const bounce = dragging ? 0 : -.36
      end.previous.x = end.point.x - velocityX * (velocityX * shiftX < 0 ? bounce : 1)
      end.previous.y = end.point.y - velocityY * (velocityY * shiftY < 0 ? bounce : 1)
      badge.position.copy(end.point)
      bounds = hitBounds()
    }
    return bounds
  }

  function paint(dragging, pointer, animated) {
    const tip = end.point
    badge.position.copy(tip)
    badge.rotation.set(pitch, 0, roll)
    card.rotation.y = turn
    const bounds = keepBadgeInFrame(dragging)
    updatePortrait(pointer, animated)

    for (let i = 0; i <= STRAP_STEPS; i++) {
      const along = i / STRAP_STEPS
      curve.getPoint(along, at)
      curve.getTangent(along, tangent)
      across.crossVectors(tangent, normal).normalize()
      across.applyAxisAngle(tangent, clamp(turn * .20, -.67, .67) * along + tip.z * along * .42)
      const taper = Math.max(0, (along - .88) / .12)
      across.multiplyScalar(.122 - taper * .064)
      for (const sign of [-1, 1]) {
        const index = i * 6 + (sign < 0 ? 0 : 3)
        positions[index] = at.x + across.x * sign
        positions[index + 1] = at.y + across.y * sign
        positions[index + 2] = at.z + across.z * sign
      }
    }
    position.needsUpdate = true
    ribbonGeometry.computeVertexNormals()
    renderer.render(scene, camera)
    return bounds
  }

  function hitBounds() {
    let left = Infinity
    let right = -Infinity
    let top = Infinity
    let bottom = -Infinity
    for (const corner of corners) {
      at.set(corner.x, corner.y - BADGE_HEIGHT / 2, 0)
      card.localToWorld(at).project(camera)
      const x = (at.x + 1) * width / 2
      const y = (-at.y + 1) * height / 2
      left = Math.min(left, x)
      right = Math.max(right, x)
      top = Math.min(top, y)
      bottom = Math.max(bottom, y)
    }
    const touchWidth = Math.max(right - left + 15, 44)
    const touchHeight = Math.max(bottom - top + 12, 44)
    return { left: (left + right - touchWidth) / 2, top: (top + bottom - touchHeight) / 2, width: touchWidth, height: touchHeight }
  }

  function makeDrag() {
    return { target: end.point.clone(), origin: end.point.clone(), velocity: new THREE.Vector3() }
  }

  function aim(drag, dx, dy, elapsed) {
    const unit = VIEW_HEIGHT / height
    const limitX = Math.max(.24, width * unit / 2 - BADGE_WIDTH * .47)
    const x = clamp(drag.origin.x + dx * unit, -limitX, limitX)
    const y = clamp(drag.origin.y - dy * unit, -VIEW_HEIGHT / 2 + BADGE_HEIGHT - .32, VIEW_HEIGHT / 2 - .45)
    const z = clamp(Math.abs(dx) / Math.max(1, width) * .72 + Math.max(0, dy) / height * .52, 0, .60)
    turnWithDrag.set(x, y, z)
    motion.subVectors(turnWithDrag, drag.target).multiplyScalar(1 / elapsed)
    drag.velocity.lerp(motion, .54)
    drag.target.copy(turnWithDrag)
  }

  function release(drag, elapsed) {
    if (elapsed > .12) return
    const impulse = clamp(1 - elapsed * 4, .35, 1)
    motion.copy(drag.velocity).clampLength(0, 13).multiplyScalar(STEP * impulse)
    end.previous.copy(end.point).sub(motion)
    turnSpeed += clamp(drag.velocity.x * .008, -.21, .21)
  }

  function flip(back, animated) {
    turnTarget = back ? Math.PI : 0
    if (!animated) {
      turn = turnTarget
      turnSpeed = 0
    }
  }

  function dispose() {
    const disposed = new Set()
    scene.traverse(object => {
      for (const resource of [object.geometry, object.material, object.material?.map]) {
        if (!resource || disposed.has(resource)) continue
        resource.dispose()
        disposed.add(resource)
      }
    })
    renderer.dispose()
  }
  return {
    resize, resetPose, paint, makeDrag, aim, release, step, flip, dispose, paintPortrait: front.paint,
  }
}

/** Mounts the badge into a bounded transparent canvas and uses a native button for pointer/keyboard input. */
export function mountLanyard(root, options = {}) {
  const button = root.querySelector('#lanyard-badge')
  const canvas = root.querySelector('.lanyard-canvas')
  let animate = options.motion ?? true
  let visible = options.visible ?? true
  let showingBack = button.getAttribute('aria-pressed') === 'true'
  const pointer = { x: 0, y: 0, active: false }
  let running = 0
  let previous = 0
  let accumulated = 0
  let capture
  let ignoredClick = 0
  let world
  let dead = false
  const controller = new AbortController()
  const signal = controller.signal
  root.dataset.lanyardReady = 'false'
  root.dataset.side = showingBack ? 'back' : 'front'
  root.dataset.dragging = 'false'

  function draw() {
    if (!visible || !world) return
    const bounds = world.paint(Boolean(capture?.drag), pointer, animate)
    for (const [property, value] of Object.entries(bounds)) button.style[property] = `${Math.round(value)}px`
  }

  function frame(timestamp) {
    running = 0
    if (!visible || !animate || !world || document.hidden) return
    const elapsed = previous ? (timestamp - previous) / 1000 : STEP
    previous = timestamp
    accumulated += Math.min(.034, elapsed)
    while (accumulated >= STEP) {
      world.step(capture?.drag)
      accumulated -= STEP
    }
    draw()
    running = requestAnimationFrame(frame)
  }

  function refresh() {
    if (visible && animate && world && !document.hidden) {
      if (!running) running = requestAnimationFrame(frame)
    } else {
      cancelAnimationFrame(running)
      running = 0
      previous = 0
      accumulated = 0
      draw()
    }
  }

  function resize() {
    const { width, height } = root.getBoundingClientRect()
    if (world && width > 1 && height > 1) {
      world.resize(width, height)
      draw()
    }
  }

  function finish(event, release = true) {
    if (capture?.id !== event.pointerId) return
    const { drag, time, id } = capture
    capture = undefined
    if (drag) {
      ignoredClick = performance.now() + 300
      if (release) world?.release(drag, (performance.now() - time) / 1000)
    }
    root.dataset.dragging = 'false'
    if (event.pointerType !== 'mouse' || !release) pointer.active = false
    if (button.hasPointerCapture(id)) button.releasePointerCapture(id)
  }

  function trackPointer(event) {
    const bounds = root.getBoundingClientRect()
    pointer.x = event.clientX - bounds.left
    pointer.y = event.clientY - bounds.top
    pointer.active = true
  }

  button.addEventListener('pointerdown', event => {
    if (!world || !animate || !visible || capture || event.button !== 0) return
    trackPointer(event)
    ignoredClick = 0
    capture = { id: event.pointerId, x: event.clientX, y: event.clientY, time: performance.now() }
    button.setPointerCapture(event.pointerId)
  }, { signal })
  button.addEventListener('pointermove', event => {
    if (world && animate && visible) trackPointer(event)
    if (capture?.id !== event.pointerId || !world) return
    const dx = event.clientX - capture.x
    const dy = event.clientY - capture.y
    if (!capture.drag && Math.hypot(dx, dy) >= 6) {
      capture.drag = world.makeDrag()
      root.dataset.dragging = 'true'
    }
    if (capture.drag) {
      const now = performance.now()
      world.aim(capture.drag, dx, dy, clamp((now - capture.time) / 1000, .008, .065))
      capture.time = now
    }
  }, { signal })
  button.addEventListener('pointerup', event => finish(event), { signal })
  button.addEventListener('pointercancel', event => finish(event, false), { signal })
  button.addEventListener('lostpointercapture', event => finish(event, false), { signal })
  button.addEventListener('pointerleave', () => { if (!capture) pointer.active = false }, { signal })
  button.addEventListener('click', event => {
    if (event.detail && performance.now() < ignoredClick) {
      event.preventDefault()
      ignoredClick = 0
      return
    }
    showingBack = !showingBack
    root.dataset.side = showingBack ? 'back' : 'front'
    button.setAttribute('aria-pressed', String(showingBack))
    world?.flip(showingBack, animate)
    if (!animate) draw()
  }, { signal })
  document.addEventListener('visibilitychange', refresh, { signal })

  const observer = new ResizeObserver(resize)
  observer.observe(root)
  const library = options.THREE ? Promise.resolve(options.THREE) : import('./vendor/three.module.min.js')
  library.then(THREE => {
    if (dead) return
    world = makeWorld(THREE, canvas)
    if (!world) return
    world.flip(showingBack, false)
    root.dataset.lanyardReady = 'true'
    resize()
    refresh()
    const portrait = new Image()
    portrait.addEventListener('load', () => {
      world?.paintPortrait(portrait)
      if (!animate) draw()
    }, { signal, once: true })
    portrait.src = portraitUrl
  }).catch(error => {
    world?.dispose()
    world = undefined
    root.dataset.lanyardReady = 'false'
    console.warn('Lanyard graphics fallback:', error)
  })

  return {
    setMotion(value) {
      if (value === animate) return
      animate = value
      if (!animate) {
        if (capture) finish({ pointerId: capture.id }, false)
        pointer.active = false
        world?.resetPose()
      }
      refresh()
    },
    setVisible(value) {
      if (value === visible) return
      visible = value
      if (value) resize()
      else {
        if (capture) finish({ pointerId: capture.id }, false)
        pointer.active = false
      }
      refresh()
    },
    destroy() {
      dead = true
      cancelAnimationFrame(running)
      controller.abort()
      observer.disconnect()
      world?.dispose()
      world = undefined
      root.dataset.lanyardReady = 'false'
    },
  }
}
