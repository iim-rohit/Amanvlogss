import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

function createMatcapTexture() {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  ctx.clearRect(0, 0, size, size)
  const grad = ctx.createRadialGradient(
    size * 0.36,
    size * 0.32,
    size * 0.04,
    size * 0.5,
    size * 0.5,
    size * 0.5
  )
  grad.addColorStop(0.0, '#ffffff')
  grad.addColorStop(0.28, '#dcd6f2')
  grad.addColorStop(0.62, '#8a82a6')
  grad.addColorStop(0.88, '#322d44')
  grad.addColorStop(1.0, '#100e18')

  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2)
  ctx.fill()

  const tex = new THREE.CanvasTexture(canvas)
  tex.minFilter = THREE.LinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.needsUpdate = true
  return tex
}

function clampMap(val, inMin, inMax, outMin, outMax) {
  const t = Math.max(0, Math.min(1, (val - inMin) / (inMax - inMin)))
  return outMin + t * (outMax - outMin)
}

function getAdaptiveTexSize() {
  if (typeof window === 'undefined') return 256
  const width = window.innerWidth
  const cores = navigator.hardwareConcurrency || 4
  const mem = navigator.deviceMemory || 4
  if (width <= 680 || cores <= 2 || mem <= 2) return 128
  if (width <= 1100 || cores <= 4 || mem <= 4) return 256
  return 384
}

const FULLSCREEN_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

/* ---------------- FLUID SHADERS ---------------- */

const FLUID_BASE_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform vec2 uTexelSize;

  void main() {
    vUv = uv;
    vL = vUv - vec2(uTexelSize.x, 0.0);
    vR = vUv + vec2(uTexelSize.x, 0.0);
    vT = vUv + vec2(0.0, uTexelSize.y);
    vB = vUv - vec2(0.0, uTexelSize.y);
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const SPLAT_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTarget;
  uniform float uAspectRatio;
  uniform vec3 uColor;
  uniform vec2 uPointA;
  uniform vec2 uPointB;
  uniform float uRadius;

  float distToSegment(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float denom = dot(ba, ba);
    float h = denom > 1e-6 ? clamp(dot(pa, ba) / denom, 0.0, 1.0) : 0.0;
    return length(pa - ba * h);
  }

  void main() {
    vec2 p = vUv;
    vec2 a = uPointA;
    vec2 b = uPointB;
    p.x *= uAspectRatio;
    a.x *= uAspectRatio;
    b.x *= uAspectRatio;

    float d = distToSegment(p, a, b);
    float r = max(uRadius, 0.0005);
    vec3 splat = exp(-(d * d) / (r * r)) * uColor;
    vec3 base = texture2D(uTarget, vUv).xyz;
    gl_FragColor = vec4(base + splat, 1.0);
  }
`

const CURL_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;

  void main() {
    float L = texture2D(uVelocity, vL).y;
    float R = texture2D(uVelocity, vR).y;
    float T = texture2D(uVelocity, vT).x;
    float B = texture2D(uVelocity, vB).x;
    float vorticity = R - L - T + B;
    gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
  }
`

const VORTICITY_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  uniform sampler2D uCurl;
  uniform float uCurlStrength;
  uniform float uDt;

  void main() {
    float L = texture2D(uCurl, vL).x;
    float R = texture2D(uCurl, vR).x;
    float T = texture2D(uCurl, vT).x;
    float B = texture2D(uCurl, vB).x;
    float C = texture2D(uCurl, vUv).x;

    vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
    force /= length(force) + 0.0001;
    force *= uCurlStrength * C;
    force.y *= -1.0;

    vec2 vel = texture2D(uVelocity, vUv).xy;
    vel += force * uDt;
    vel = clamp(vel, -1000.0, 1000.0);
    gl_FragColor = vec4(vel, 0.0, 1.0);
  }
`

const DIVERGENCE_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;

  void main() {
    float L = texture2D(uVelocity, vL).x;
    float R = texture2D(uVelocity, vR).x;
    float T = texture2D(uVelocity, vT).y;
    float B = texture2D(uVelocity, vB).y;

    vec2 C = texture2D(uVelocity, vUv).xy;
    if (vL.x < 0.0) L = -C.x;
    if (vR.x > 1.0) R = -C.x;
    if (vT.y > 1.0) T = -C.y;
    if (vB.y < 0.0) B = -C.y;

    float div = 0.5 * (R - L + T - B);
    gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
  }
`

const CLEAR_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTexture;
  uniform float uValue;

  void main() {
    gl_FragColor = uValue * texture2D(uTexture, vUv);
  }
`

const PRESSURE_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uPressure;
  uniform sampler2D uDivergence;

  void main() {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    float div = texture2D(uDivergence, vUv).x;
    float pressure = (L + R + B + T - div) * 0.25;
    gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
  }
`

const GRADIENT_SUBTRACT_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uPressure;
  uniform sampler2D uVelocity;

  void main() {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    vec2 velocity = texture2D(uVelocity, vUv).xy;
    velocity -= vec2(R - L, T - B);
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`

const ADVECT_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uVelocity;
  uniform sampler2D uSource;
  uniform vec2 uTexelSize;
  uniform float uDt;
  uniform float uDissipation;

  void main() {
    vec2 coord = vUv - uDt * texture2D(uVelocity, vUv).xy * uTexelSize;
    vec4 result = texture2D(uSource, clamp(coord, 0.0, 1.0));
    gl_FragColor = result * uDissipation;
  }
`

const DISPLAY_MASK_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTexture;

  void main() {
    vec3 c = texture2D(uTexture, vUv).rgb;
    float a = max(c.r, max(c.g, c.b));
    gl_FragColor = vec4(c, a);
  }
`

/* ---------------- PARTICLE SIMULATION SHADER ---------------- */

const SIM_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uPosition;
  uniform sampler2D uOrigin;
  uniform sampler2D uRandom;
  uniform sampler2D uFluidVelocity;
  uniform sampler2D uFluidDensity;
  uniform float uTime;
  uniform float uHZ;
  uniform mat4 uProjMatrix;
  uniform mat4 uModelMatrix;
  uniform mat3 uCamRotMatrix;

  vec3 rotateQuat(vec3 v, vec4 q) {
    vec3 t = 2.0 * cross(q.xyz, v);
    return v + q.w * t + cross(q.xyz, t);
  }

  // Organic sculpted twisted hollow ring SDF
  float sdfShape(vec3 p) {
    if (length(p) > 0.8) {
      return length(p) - 0.7;
    }

    p.z = sqrt(p.z * p.z + 0.0215) - sqrt(0.012);
    p = rotateQuat(p, vec4(0.5, 0.5, 0.5, 0.5));

    float angle = p.y * 1.15;
    float c = cos(angle);
    float s = sin(angle);
    p.xz = mat2(c, -s, s, c) * p.xz;

    float majorR = 0.44 + 0.055 * sin(atan(p.y, p.x) * 3.0 + 0.4);
    float minorR = 0.145 + 0.032 * cos(atan(p.y, p.x) * 2.0 - 0.6);

    vec2 q = vec2(length(p.xy) - majorR, p.z * 1.12);
    float d = length(q) - minorR;

    float wave = sin(p.x * 5.2 + p.y * 3.1) * cos(p.y * 4.7 - p.z * 5.0) * 0.028;
    return d + wave;
  }

  vec3 sdfNormal(vec3 p) {
    const float eps = 0.001;
    vec2 h = vec2(eps, 0.0);
    return normalize(vec3(
      sdfShape(p + h.xyy) - sdfShape(p - h.xyy),
      sdfShape(p + h.yxy) - sdfShape(p - h.yxy),
      sdfShape(p + h.yyx) - sdfShape(p - h.yyx)
    ));
  }

  vec3 potential(vec3 p) {
    float p1 = sin(p.y * 2.3 + p.z * 1.7) + cos(p.z * 2.9 - p.x * 1.4);
    float p2 = sin(p.z * 2.1 + p.x * 1.9) + cos(p.x * 2.7 - p.y * 1.6);
    float p3 = sin(p.x * 2.5 + p.y * 1.5) + cos(p.y * 2.3 - p.z * 1.8);
    return vec3(p1, p2, p3);
  }

  vec3 curlNoise(vec3 p) {
    const float e = 0.01;
    vec3 dx = vec3(e, 0.0, 0.0);
    vec3 dy = vec3(0.0, e, 0.0);
    vec3 dz = vec3(0.0, 0.0, e);

    vec3 p_x0 = potential(p - dx);
    vec3 p_x1 = potential(p + dx);
    vec3 p_y0 = potential(p - dy);
    vec3 p_y1 = potential(p + dy);
    vec3 p_z0 = potential(p - dz);
    vec3 p_z1 = potential(p + dz);

    float x = (p_y1.z - p_y0.z) - (p_z1.y - p_z0.y);
    float y = (p_z1.x - p_z0.x) - (p_x1.z - p_x0.z);
    float z = (p_x1.y - p_x0.y) - (p_y1.x - p_y0.x);

    return normalize(vec3(x, y, z) + 1e-6);
  }

  void main() {
    vec3 pos = texture2D(uPosition, vUv).xyz;
    vec3 origin = texture2D(uOrigin, vUv).xyz;

    if (length(pos) > 0.7) {
      pos /= 2.0;
    }

    pos += curlNoise(pos * 0.1 + uTime * 0.05) * 0.0002 * uHZ;

    vec3 gradient = sdfNormal(pos);
    float sdf = sdfShape(pos);

    vec3 nPos = normalize(pos + 1e-6);
    vec3 nGrad = normalize(gradient + 1e-6);
    pos += cross(nPos, nGrad) * 0.0005;
    pos += -gradient * sdf * 0.5;
    pos += (origin - pos) * 0.00025 * uHZ;

    // Project particle world position into screen UV for fluid lookup
    vec4 worldPos = uModelMatrix * vec4(pos, 1.0);
    vec4 clipPos = uProjMatrix * worldPos;
    vec2 ndc = clipPos.xy / max(clipPos.w, 0.0001);
    vec2 screenUV = ndc * 0.5 + 0.5;

    if (screenUV.x >= 0.0 && screenUV.x <= 1.0 && screenUV.y >= 0.0 && screenUV.y <= 1.0) {
      vec2 vel = texture2D(uFluidVelocity, screenUV).xy;
      float density = texture2D(uFluidDensity, screenUV).r;
      vec3 flow = uCamRotMatrix * vec3(vel.x, vel.y, 0.0);
      pos += flow * 0.0001 * uHZ * 0.45 * density;
    }

    gl_FragColor = vec4(pos, 1.0);
  }
`

/* ---------------- PARTICLE RENDER SHADERS ---------------- */

const RENDER_VERT = /* glsl */ `
  uniform sampler2D uPosition;
  uniform float uDPR;

  attribute vec4 aRandom;

  varying vec4 vRandom;
  varying float vScale;
  varying float vDepth;

  void main() {
    vec3 pos = texture2D(uPosition, position.xy).xyz;
    pos *= mix(1.0, 1.48, pow(aRandom.y, 130.0));

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float viewDistance = max(-mvPosition.z, 0.001);
    float distToCamera = length(mvPosition.xyz);

    float scale = smoothstep(2.8, 14.5, distToCamera) * mix(0.55, 1.05, aRandom.z);
    vScale = scale;
    vRandom = aRandom;
    vDepth = clamp((distToCamera - 3.0) / 10.0, 0.0, 1.0);

    gl_PointSize = 0.042 * uDPR * 2.0 * scale * (1000.0 / viewDistance);
    gl_Position = projectionMatrix * mvPosition;
  }
`

const RENDER_FRAG = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform sampler2D uMatcap;

  varying vec4 vRandom;
  varying float vScale;
  varying float vDepth;

  vec3 blendSoftLight(vec3 base, vec3 blend) {
    return mix(
      2.0 * base * blend + base * base * (1.0 - 2.0 * blend),
      sqrt(base) * (2.0 * blend - 1.0) + 2.0 * base * (1.0 - blend),
      step(0.5, blend)
    );
  }

  vec3 blendOverlay(vec3 base, vec3 blend) {
    return mix(
      2.0 * base * blend,
      1.0 - 2.0 * (1.0 - base) * (1.0 - blend),
      step(0.5, base)
    );
  }

  void main() {
    vec2 uv = gl_PointCoord;
    vec2 centered = uv - 0.5;
    float dist = length(centered);
    if (dist > 0.5) discard;
    if (vScale < 0.08) discard;

    // Dense white & grey particles + subtle #AA88FF / #8B5CF6 lavender glowing accents
    float grey = mix(0.05, 0.28, vRandom.x);
    vec3 lavender = mix(vec3(0.545, 0.361, 0.965), vec3(0.667, 0.533, 1.0), vRandom.w);
    float isAccent = pow(vRandom.z, 26.0);
    vec3 baseColor = mix(vec3(grey), lavender, isAccent);

    float sparkle = 0.55 + (0.45 + sin(uTime * 3.6 + vRandom.y * 22.0)) * pow(vRandom.z, 8.0) * 2.2;
    vec3 col = baseColor * sparkle;

    float angle = sin(uTime * 0.8 + vRandom.z * 20.0) * 0.5 + 1.0;
    float ca = cos(angle);
    float sa = sin(angle);
    vec2 rotUv = mat2(ca, -sa, sa, ca) * centered + 0.5;
    vec3 matcap = texture2D(uMatcap, clamp(rotUv, 0.0, 1.0)).rgb;

    col = mix(col, blendSoftLight(col, matcap), 0.78);
    col = mix(col, blendOverlay(col, matcap), 0.22);

    // Soft radial falloff + subtle atmospheric depth attenuation
    float softEdge = smoothstep(0.5, 0.14, dist);
    float fog = mix(1.0, 0.65, vDepth);
    gl_FragColor = vec4(col * softEdge * fog, 1.0);
  }
`

export default function HeroParticleCanvas() {
  const canvasRef = useRef(null)
  const wrapRef = useRef(null)
  const [fallback, setFallback] = useState(false)

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      setFallback(true)
      return
    }

    const canvas = canvasRef.current
    if (!canvas) return

    let width = window.innerWidth
    let height = window.innerHeight
    const isMobile = width <= 760
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 1.75)

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      })
    } catch {
      setFallback(true)
      return
    }

    renderer.setPixelRatio(dpr)
    renderer.setSize(width, height, false)
    renderer.setClearColor(0x000000, 1)

    const gl = renderer.getContext()
    const isWebGL2 = renderer.capabilities.isWebGL2
    const hasFloatRT = isWebGL2
      ? !!gl.getExtension('EXT_color_buffer_float')
      : !!gl.getExtension('OES_texture_float')
    const hasHalfFloatRT = isWebGL2
      ? !!gl.getExtension('EXT_color_buffer_half_float') || hasFloatRT
      : !!gl.getExtension('OES_texture_half_float')

    if (!hasFloatRT && !hasHalfFloatRT) {
      renderer.dispose()
      setFallback(true)
      return
    }

    const simType = hasFloatRT ? THREE.FloatType : THREE.HalfFloatType
    const fluidType = hasHalfFloatRT ? THREE.HalfFloatType : THREE.FloatType

    const makeRT = (w, h, type, filter = THREE.LinearFilter) =>
      new THREE.WebGLRenderTarget(w, h, {
        minFilter: filter,
        magFilter: filter,
        format: THREE.RGBAFormat,
        type,
        depthBuffer: false,
        stencilBuffer: false,
      })

    const makeDoubleRT = (w, h, type, filter = THREE.LinearFilter) => {
      let read = makeRT(w, h, type, filter)
      let write = makeRT(w, h, type, filter)
      return {
        get read() {
          return read
        },
        get write() {
          return write
        },
        swap() {
          const tmp = read
          read = write
          write = tmp
        },
        dispose() {
          read.dispose()
          write.dispose()
        },
      }
    }

    const fsScene = new THREE.Scene()
    const fsCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const fsGeo = new THREE.PlaneGeometry(2, 2)
    const fsQuad = new THREE.Mesh(fsGeo, new THREE.MeshBasicMaterial())
    fsScene.add(fsQuad)

    const blit = (material, target) => {
      fsQuad.material = material
      renderer.setRenderTarget(target)
      renderer.render(fsScene, fsCamera)
    }

    /* ---------------- FLUID SETUP ---------------- */
    const SIM_RES = isMobile ? 128 : 256
    const DYE_RES = isMobile ? 256 : 512
    const simTexel = new THREE.Vector2(1 / SIM_RES, 1 / SIM_RES)
    const dyeTexel = new THREE.Vector2(1 / DYE_RES, 1 / DYE_RES)

    const velocity = makeDoubleRT(SIM_RES, SIM_RES, fluidType, THREE.LinearFilter)
    const density = makeDoubleRT(DYE_RES, DYE_RES, fluidType, THREE.LinearFilter)
    const divergence = makeRT(SIM_RES, SIM_RES, fluidType, THREE.NearestFilter)
    const curl = makeRT(SIM_RES, SIM_RES, fluidType, THREE.NearestFilter)
    const pressure = makeDoubleRT(SIM_RES, SIM_RES, fluidType, THREE.NearestFilter)
    let densityMask = makeRT(
      Math.max(1, Math.floor(width / 2)),
      Math.max(1, Math.floor(height / 2)),
      fluidType,
      THREE.LinearFilter
    )

    const splatMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: SPLAT_FRAG,
      uniforms: {
        uTarget: { value: null },
        uAspectRatio: { value: width / Math.max(height, 1) },
        uColor: { value: new THREE.Vector3() },
        uPointA: { value: new THREE.Vector2() },
        uPointB: { value: new THREE.Vector2() },
        uRadius: { value: 0.01 },
      },
      depthTest: false,
      depthWrite: false,
    })

    const curlMat = new THREE.ShaderMaterial({
      vertexShader: FLUID_BASE_VERT,
      fragmentShader: CURL_FRAG,
      uniforms: {
        uTexelSize: { value: simTexel },
        uVelocity: { value: null },
      },
      depthTest: false,
      depthWrite: false,
    })

    const vorticityMat = new THREE.ShaderMaterial({
      vertexShader: FLUID_BASE_VERT,
      fragmentShader: VORTICITY_FRAG,
      uniforms: {
        uTexelSize: { value: simTexel },
        uVelocity: { value: null },
        uCurl: { value: null },
        uCurlStrength: { value: 28.0 },
        uDt: { value: 1 / 60 },
      },
      depthTest: false,
      depthWrite: false,
    })

    const divergenceMat = new THREE.ShaderMaterial({
      vertexShader: FLUID_BASE_VERT,
      fragmentShader: DIVERGENCE_FRAG,
      uniforms: {
        uTexelSize: { value: simTexel },
        uVelocity: { value: null },
      },
      depthTest: false,
      depthWrite: false,
    })

    const clearMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: CLEAR_FRAG,
      uniforms: {
        uTexture: { value: null },
        uValue: { value: 0.95 },
      },
      depthTest: false,
      depthWrite: false,
    })

    const pressureMat = new THREE.ShaderMaterial({
      vertexShader: FLUID_BASE_VERT,
      fragmentShader: PRESSURE_FRAG,
      uniforms: {
        uTexelSize: { value: simTexel },
        uPressure: { value: null },
        uDivergence: { value: null },
      },
      depthTest: false,
      depthWrite: false,
    })

    const gradientSubMat = new THREE.ShaderMaterial({
      vertexShader: FLUID_BASE_VERT,
      fragmentShader: GRADIENT_SUBTRACT_FRAG,
      uniforms: {
        uTexelSize: { value: simTexel },
        uPressure: { value: null },
        uVelocity: { value: null },
      },
      depthTest: false,
      depthWrite: false,
    })

    const advectMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: ADVECT_FRAG,
      uniforms: {
        uVelocity: { value: null },
        uSource: { value: null },
        uTexelSize: { value: simTexel },
        uDt: { value: 1 / 60 },
        uDissipation: { value: 0.98 },
      },
      depthTest: false,
      depthWrite: false,
    })

    const displayMaskMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: DISPLAY_MASK_FRAG,
      uniforms: {
        uTexture: { value: null },
      },
      depthTest: false,
      depthWrite: false,
    })

    /* ---------------- PARTICLE DATA & SIMULATION ---------------- */
    const TEX_SIZE = getAdaptiveTexSize()
    const COUNT = TEX_SIZE * TEX_SIZE

    const originData = new Float32Array(COUNT * 4)
    const randomData = new Float32Array(COUNT * 4)
    const uvPositions = new Float32Array(COUNT * 3)
    const randomAttribs = new Float32Array(COUNT * 4)

    for (let i = 0; i < COUNT; i++) {
      const i4 = i * 4
      const i3 = i * 3

      originData[i4] = Math.random() * 2 - 1
      originData[i4 + 1] = Math.random() * 2 - 1
      originData[i4 + 2] = Math.random() * 2 - 1
      originData[i4 + 3] = 1

      const r0 = Math.random()
      const r1 = Math.random()
      const r2 = Math.random()
      const r3 = Math.random()

      randomData[i4] = r0
      randomData[i4 + 1] = r1
      randomData[i4 + 2] = r2
      randomData[i4 + 3] = r3

      randomAttribs[i4] = r0
      randomAttribs[i4 + 1] = r1
      randomAttribs[i4 + 2] = r2
      randomAttribs[i4 + 3] = r3

      uvPositions[i3] = ((i % TEX_SIZE) + 0.5) / TEX_SIZE
      uvPositions[i3 + 1] = (Math.floor(i / TEX_SIZE) + 0.5) / TEX_SIZE
      uvPositions[i3 + 2] = 0
    }

    const originTex = new THREE.DataTexture(
      originData,
      TEX_SIZE,
      TEX_SIZE,
      THREE.RGBAFormat,
      THREE.FloatType
    )
    originTex.minFilter = THREE.NearestFilter
    originTex.magFilter = THREE.NearestFilter
    originTex.needsUpdate = true

    const randomTex = new THREE.DataTexture(
      randomData,
      TEX_SIZE,
      TEX_SIZE,
      THREE.RGBAFormat,
      THREE.FloatType
    )
    randomTex.minFilter = THREE.NearestFilter
    randomTex.magFilter = THREE.NearestFilter
    randomTex.needsUpdate = true

    const posRT = makeDoubleRT(TEX_SIZE, TEX_SIZE, simType, THREE.NearestFilter)

    const initMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: /* glsl */ `
        precision highp float;
        varying vec2 vUv;
        uniform sampler2D uTex;
        void main() {
          gl_FragColor = texture2D(uTex, vUv);
        }
      `,
      uniforms: { uTex: { value: originTex } },
      depthTest: false,
      depthWrite: false,
    })
    blit(initMat, posRT.read)
    blit(initMat, posRT.write)
    initMat.dispose()

    const simMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: SIM_FRAG,
      uniforms: {
        uPosition: { value: posRT.read.texture },
        uOrigin: { value: originTex },
        uRandom: { value: randomTex },
        uFluidVelocity: { value: velocity.read.texture },
        uFluidDensity: { value: densityMask.texture },
        uTime: { value: 0 },
        uHZ: { value: 1 },
        uProjMatrix: { value: new THREE.Matrix4() },
        uModelMatrix: { value: new THREE.Matrix4() },
        uCamRotMatrix: { value: new THREE.Matrix3() },
      },
      depthTest: false,
      depthWrite: false,
    })

    /* ---------------- MAIN SCENE & POINTS ---------------- */
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(30, width / Math.max(height, 1), 0.1, 1000)
    const baseCamPos = new THREE.Vector3(-0.75, 0.05, 6.2)
    camera.position.copy(baseCamPos)
    camera.lookAt(0, 0, 0)

    const group = new THREE.Group()
    group.position.set(0.65, 0.08, -1.1)
    const baseRotX = THREE.MathUtils.degToRad(-28.4)
    const baseRotY = THREE.MathUtils.degToRad(390)
    const baseRotZ = THREE.MathUtils.degToRad(4.92)
    group.rotation.set(baseRotX, baseRotY, baseRotZ)
    group.scale.set(5.1, 5.1, 6.0)
    scene.add(group)

    const pointsGeo = new THREE.BufferGeometry()
    pointsGeo.setAttribute('position', new THREE.BufferAttribute(uvPositions, 3))
    pointsGeo.setAttribute('aRandom', new THREE.BufferAttribute(randomAttribs, 4))

    const matcapTex = createMatcapTexture()

    const renderMat = new THREE.ShaderMaterial({
      vertexShader: RENDER_VERT,
      fragmentShader: RENDER_FRAG,
      uniforms: {
        uPosition: { value: posRT.read.texture },
        uDPR: { value: dpr },
        uTime: { value: 0 },
        uMatcap: { value: matcapTex },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthTest: true,
      depthWrite: false,
    })

    const points = new THREE.Points(pointsGeo, renderMat)
    points.frustumCulled = false
    group.add(points)

    /* ---------------- POINTER, SCROLL & RESIZE ---------------- */
    const pointer = {
      x: width * 0.5,
      y: height * 0.5,
      prevX: width * 0.5,
      prevY: height * 0.5,
      moved: false,
      lastSplatTime: 0,
    }

    let scrollProgress = 0
    let smoothScroll = 0

    const updateScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll))
      if (wrapRef.current) {
        // Full intensity in Hero, gracefully dimmed behind lower content for legibility
        const heroRatio = Math.min(1, window.scrollY / Math.max(1, window.innerHeight * 0.9))
        const targetOpacity = 1 - heroRatio * 0.68
        wrapRef.current.style.opacity = targetOpacity.toFixed(3)
      }
    }
    updateScroll()

    const updatePointer = (clientX, clientY) => {
      pointer.x = clientX
      pointer.y = clientY
      pointer.moved = true
    }

    const onMouseMove = (e) => updatePointer(e.clientX, e.clientY)
    const onTouchStart = (e) => {
      if (e.touches.length > 0) {
        const t = e.touches[0]
        pointer.x = t.clientX
        pointer.y = t.clientY
        pointer.prevX = pointer.x
        pointer.prevY = pointer.y
        pointer.moved = true
      }
    }
    const onTouchMove = (e) => {
      if (e.touches.length > 0) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY)
      }
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('scroll', updateScroll, { passive: true })

    const onResize = () => {
      width = Math.max(1, window.innerWidth)
      height = Math.max(1, window.innerHeight)
      const nextDpr = Math.min(window.devicePixelRatio || 1, width <= 760 ? 1.5 : 1.75)
      renderer.setPixelRatio(nextDpr)
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderMat.uniforms.uDPR.value = nextDpr
      splatMat.uniforms.uAspectRatio.value = width / height

      densityMask.dispose()
      densityMask = makeRT(
        Math.max(1, Math.floor(width / 2)),
        Math.max(1, Math.floor(height / 2)),
        fluidType,
        THREE.LinearFilter
      )
      updateScroll()
    }
    window.addEventListener('resize', onResize)

    /* ---------------- ANIMATION LOOP ---------------- */
    const targetCamPos = new THREE.Vector3()
    const projViewMatrix = new THREE.Matrix4()
    const camRotMatrix = new THREE.Matrix3()
    const clock = new THREE.Clock()
    let rafId = 0

    const stepFluid = (nowMs) => {
      if (pointer.moved) {
        const dx = pointer.x - pointer.prevX
        const dy = pointer.y - pointer.prevY
        const len = Math.hypot(dx, dy)

        if (len > 0.01) {
          const radiusPx = clampMap(len, 0, 5, 0, 60) * (isMobile ? 0.8 : 0.6)
          const mult = clampMap(len, 0, 15, 0, 10)
          const radiusUv = radiusPx / 200.0

          const curU = pointer.x / Math.max(width, 1)
          const curV = 1.0 - pointer.y / Math.max(height, 1)
          const prevU =
            nowMs - pointer.lastSplatTime > 50
              ? curU
              : pointer.prevX / Math.max(width, 1)
          const prevV =
            nowMs - pointer.lastSplatTime > 50
              ? curV
              : 1.0 - pointer.prevY / Math.max(height, 1)

          splatMat.uniforms.uPointA.value.set(prevU, prevV)
          splatMat.uniforms.uPointB.value.set(curU, curV)
          splatMat.uniforms.uRadius.value = radiusUv

          splatMat.uniforms.uTarget.value = velocity.read.texture
          splatMat.uniforms.uColor.value.set(dx * mult, -dy * mult, 1.0)
          blit(splatMat, velocity.write)
          velocity.swap()

          splatMat.uniforms.uTarget.value = density.read.texture
          splatMat.uniforms.uColor.value.set(1.0, 1.0, 1.0)
          blit(splatMat, density.write)
          density.swap()

          pointer.lastSplatTime = nowMs
        }

        pointer.prevX = pointer.x
        pointer.prevY = pointer.y
        pointer.moved = false
      }

      curlMat.uniforms.uVelocity.value = velocity.read.texture
      blit(curlMat, curl)

      vorticityMat.uniforms.uVelocity.value = velocity.read.texture
      vorticityMat.uniforms.uCurl.value = curl.texture
      blit(vorticityMat, velocity.write)
      velocity.swap()

      divergenceMat.uniforms.uVelocity.value = velocity.read.texture
      blit(divergenceMat, divergence)

      clearMat.uniforms.uTexture.value = pressure.read.texture
      clearMat.uniforms.uValue.value = 0.95
      blit(clearMat, pressure.write)
      pressure.swap()

      pressureMat.uniforms.uDivergence.value = divergence.texture
      for (let i = 0; i < 4; i++) {
        pressureMat.uniforms.uPressure.value = pressure.read.texture
        blit(pressureMat, pressure.write)
        pressure.swap()
      }

      gradientSubMat.uniforms.uPressure.value = pressure.read.texture
      gradientSubMat.uniforms.uVelocity.value = velocity.read.texture
      blit(gradientSubMat, velocity.write)
      velocity.swap()

      advectMat.uniforms.uTexelSize.value = simTexel
      advectMat.uniforms.uVelocity.value = velocity.read.texture
      advectMat.uniforms.uSource.value = velocity.read.texture
      advectMat.uniforms.uDissipation.value = 0.98
      blit(advectMat, velocity.write)
      velocity.swap()

      advectMat.uniforms.uTexelSize.value = dyeTexel
      advectMat.uniforms.uVelocity.value = velocity.read.texture
      advectMat.uniforms.uSource.value = density.read.texture
      advectMat.uniforms.uDissipation.value = 0.97
      blit(advectMat, density.write)
      density.swap()

      displayMaskMat.uniforms.uTexture.value = density.read.texture
      blit(displayMaskMat, densityMask)
    }

    const animate = () => {
      rafId = requestAnimationFrame(animate)
      if (document.hidden) {
        clock.getDelta()
        return
      }

      const dt = Math.min(clock.getDelta(), 0.05)
      const elapsed = clock.elapsedTime
      const hz = dt * 60.0

      smoothScroll += (scrollProgress - smoothScroll) * 0.06

      // Smooth cursor gaze + subtle scroll orbit
      const mx = (pointer.x / Math.max(width, 1)) * 2 - 1
      const my = (pointer.y / Math.max(height, 1)) * 2 - 1
      targetCamPos.set(
        baseCamPos.x + mx * -0.9,
        baseCamPos.y + my * 1.4 - smoothScroll * 0.5,
        baseCamPos.z + smoothScroll * 0.8
      )
      camera.position.lerp(targetCamPos, 0.05)
      camera.lookAt(0, 0, 0)
      camera.updateMatrixWorld()

      group.rotation.y = baseRotY + smoothScroll * 0.65 + Math.sin(elapsed * 0.12) * 0.08
      group.rotation.x = baseRotX + smoothScroll * 0.2
      group.updateMatrixWorld()

      stepFluid(performance.now())

      projViewMatrix.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse
      )
      camRotMatrix.setFromMatrix4(camera.matrixWorld)

      simMat.uniforms.uPosition.value = posRT.read.texture
      simMat.uniforms.uFluidVelocity.value = velocity.read.texture
      simMat.uniforms.uFluidDensity.value = densityMask.texture
      simMat.uniforms.uTime.value = elapsed
      simMat.uniforms.uHZ.value = hz
      simMat.uniforms.uProjMatrix.value.copy(projViewMatrix)
      simMat.uniforms.uModelMatrix.value.copy(group.matrixWorld)
      simMat.uniforms.uCamRotMatrix.value.copy(camRotMatrix)

      blit(simMat, posRT.write)
      posRT.swap()

      renderMat.uniforms.uPosition.value = posRT.read.texture
      renderMat.uniforms.uTime.value = elapsed

      renderer.setRenderTarget(null)
      renderer.render(scene, camera)
    }

    rafId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('scroll', updateScroll)
      window.removeEventListener('resize', onResize)

      velocity.dispose()
      density.dispose()
      divergence.dispose()
      curl.dispose()
      pressure.dispose()
      densityMask.dispose()
      posRT.dispose()
      originTex.dispose()
      randomTex.dispose()
      matcapTex.dispose()

      fsGeo.dispose()
      pointsGeo.dispose()
      splatMat.dispose()
      curlMat.dispose()
      vorticityMat.dispose()
      divergenceMat.dispose()
      clearMat.dispose()
      pressureMat.dispose()
      gradientSubMat.dispose()
      advectMat.dispose()
      displayMaskMat.dispose()
      simMat.dispose()
      renderMat.dispose()

      renderer.dispose()
    }
  }, [])

  if (fallback) {
    return (
      <div className="particle-stage particle-fallback" aria-hidden="true">
        <div className="particle-fallback-orb particle-fallback-orb-a" />
        <div className="particle-fallback-orb particle-fallback-orb-b" />
        <div className="particle-fallback-grid" />
      </div>
    )
  }

  return (
    <div className="particle-stage" ref={wrapRef} aria-hidden="true">
      <canvas id="bg" ref={canvasRef} className="axon-canvas" />
      <div className="particle-atmosphere" />
    </div>
  )
}
