import{r as ie,j as V}from"./vendor-react-BqH9RPIO.js";import{W as ot,S as Ye,O as rt,P as it,M as st,a as nt,b as m,V as se,c as he,D as Oe,R as ge,F as ne,N as z,d as Ie,e as ye,f as lt,G as ut,B as ct,g as Xe,A as vt,h as dt,i as pt,L as P,H as qe,j as we,C as mt,k as ft}from"./vendor-three-DpuG6mbO.js";function xt(){const s=document.createElement("canvas");s.width=64,s.height=64;const v=s.getContext("2d");v.clearRect(0,0,64,64);const d=v.createRadialGradient(64*.36,64*.32,64*.04,64*.5,64*.5,64*.5);d.addColorStop(0,"#ffffff"),d.addColorStop(.28,"#dcd6f2"),d.addColorStop(.62,"#8a82a6"),d.addColorStop(.88,"#322d44"),d.addColorStop(1,"#100e18"),v.fillStyle=d,v.beginPath(),v.arc(64/2,64/2,64/2,0,Math.PI*2),v.fill();const C=new ft(s);return C.minFilter=P,C.magFilter=P,C.needsUpdate=!0,C}function Ze(S,s,v,d,C){const I=Math.max(0,Math.min(1,(S-s)/(v-s)));return d+I*(C-d)}function ht(){if(typeof window>"u")return 256;const S=window.innerWidth,s=navigator.hardwareConcurrency||4,v=navigator.deviceMemory||4;return S<=680||s<=2||v<=2?128:S<=1100||s<=4||v<=4?256:384}const G=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`,O=`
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
`,gt=`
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
`,yt=`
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
`,wt=`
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
`,Tt=`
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
`,Rt=`
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTexture;
  uniform float uValue;

  void main() {
    gl_FragColor = uValue * texture2D(uTexture, vUv);
  }
`,Dt=`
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
`,St=`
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
`,Mt=`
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
`,bt=`
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTexture;

  void main() {
    vec3 c = texture2D(uTexture, vUv).rgb;
    float a = max(c.r, max(c.g, c.b));
    gl_FragColor = vec4(c, a);
  }
`,zt=`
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
`,Pt=`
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
`,Ct=`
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
`;function Vt(){const S=ie.useRef(null),s=ie.useRef(null),[v,d]=ie.useState(!1);return ie.useEffect(()=>{if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){d(!0);return}const I=S.current;if(!I)return;let r=window.innerWidth,n=window.innerHeight;const X=r<=760,Te=Math.min(window.devicePixelRatio||1,X?1.5:1.75);let l;try{l=new ot({canvas:I,antialias:!1,alpha:!1,powerPreference:"high-performance"})}catch{d(!0);return}l.setPixelRatio(Te),l.setSize(r,n,!1),l.setClearColor(0,1);const q=l.getContext(),Re=l.capabilities.isWebGL2,le=Re?!!q.getExtension("EXT_color_buffer_float"):!!q.getExtension("OES_texture_float"),De=Re?!!q.getExtension("EXT_color_buffer_half_float")||le:!!q.getExtension("OES_texture_half_float");if(!le&&!De){l.dispose(),d(!0);return}const Qe=le?ne:qe,_=De?qe:ne,U=(e,t,i,c=P)=>new pt(e,t,{minFilter:c,magFilter:c,format:ge,type:i,depthBuffer:!1,stencilBuffer:!1}),Z=(e,t,i,c=P)=>{let g=U(e,t,i,c),T=U(e,t,i,c);return{get read(){return g},get write(){return T},swap(){const B=g;g=T,T=B},dispose(){g.dispose(),T.dispose()}}},Se=new Ye,Ke=new rt(-1,1,1,-1,0,1),Me=new it(2,2),be=new st(Me,new nt);Se.add(be);const u=(e,t)=>{be.material=e,l.setRenderTarget(t),l.render(Se,Ke)},y=X?128:256,Q=X?256:512,F=new se(1/y,1/y),Je=new se(1/Q,1/Q),o=Z(y,y,_,P),M=Z(Q,Q,_,P),ue=U(y,y,_,z),ce=U(y,y,_,z),b=Z(y,y,_,z);let A=U(Math.max(1,Math.floor(r/2)),Math.max(1,Math.floor(n/2)),_,P);const f=new m({vertexShader:G,fragmentShader:gt,uniforms:{uTarget:{value:null},uAspectRatio:{value:r/Math.max(n,1)},uColor:{value:new he},uPointA:{value:new se},uPointB:{value:new se},uRadius:{value:.01}},depthTest:!1,depthWrite:!1}),ve=new m({vertexShader:O,fragmentShader:yt,uniforms:{uTexelSize:{value:F},uVelocity:{value:null}},depthTest:!1,depthWrite:!1}),K=new m({vertexShader:O,fragmentShader:wt,uniforms:{uTexelSize:{value:F},uVelocity:{value:null},uCurl:{value:null},uCurlStrength:{value:28},uDt:{value:1/60}},depthTest:!1,depthWrite:!1}),de=new m({vertexShader:O,fragmentShader:Tt,uniforms:{uTexelSize:{value:F},uVelocity:{value:null}},depthTest:!1,depthWrite:!1}),J=new m({vertexShader:G,fragmentShader:Rt,uniforms:{uTexture:{value:null},uValue:{value:.95}},depthTest:!1,depthWrite:!1}),$=new m({vertexShader:O,fragmentShader:Dt,uniforms:{uTexelSize:{value:F},uPressure:{value:null},uDivergence:{value:null}},depthTest:!1,depthWrite:!1}),ee=new m({vertexShader:O,fragmentShader:St,uniforms:{uTexelSize:{value:F},uPressure:{value:null},uVelocity:{value:null}},depthTest:!1,depthWrite:!1}),x=new m({vertexShader:G,fragmentShader:Mt,uniforms:{uVelocity:{value:null},uSource:{value:null},uTexelSize:{value:F},uDt:{value:1/60},uDissipation:{value:.98}},depthTest:!1,depthWrite:!1}),pe=new m({vertexShader:G,fragmentShader:bt,uniforms:{uTexture:{value:null}},depthTest:!1,depthWrite:!1}),p=ht(),W=p*p,j=new Float32Array(W*4),k=new Float32Array(W*4),te=new Float32Array(W*3),N=new Float32Array(W*4);for(let e=0;e<W;e++){const t=e*4,i=e*3;j[t]=Math.random()*2-1,j[t+1]=Math.random()*2-1,j[t+2]=Math.random()*2-1,j[t+3]=1;const c=Math.random(),g=Math.random(),T=Math.random(),B=Math.random();k[t]=c,k[t+1]=g,k[t+2]=T,k[t+3]=B,N[t]=c,N[t+1]=g,N[t+2]=T,N[t+3]=B,te[i]=(e%p+.5)/p,te[i+1]=(Math.floor(e/p)+.5)/p,te[i+2]=0}const L=new Oe(j,p,p,ge,ne);L.minFilter=z,L.magFilter=z,L.needsUpdate=!0;const H=new Oe(k,p,p,ge,ne);H.minFilter=z,H.magFilter=z,H.needsUpdate=!0;const R=Z(p,p,Qe,z),me=new m({vertexShader:G,fragmentShader:`
        precision highp float;
        varying vec2 vUv;
        uniform sampler2D uTex;
        void main() {
          gl_FragColor = texture2D(uTex, vUv);
        }
      `,uniforms:{uTex:{value:L}},depthTest:!1,depthWrite:!1});u(me,R.read),u(me,R.write),me.dispose();const w=new m({vertexShader:G,fragmentShader:zt,uniforms:{uPosition:{value:R.read.texture},uOrigin:{value:L},uRandom:{value:H},uFluidVelocity:{value:o.read.texture},uFluidDensity:{value:A.texture},uTime:{value:0},uHZ:{value:1},uProjMatrix:{value:new ye},uModelMatrix:{value:new ye},uCamRotMatrix:{value:new Ie}},depthTest:!1,depthWrite:!1}),ze=new Ye,h=new lt(30,r/Math.max(n,1),.1,1e3),ae=new he(-.75,.05,6.2);h.position.copy(ae),h.lookAt(0,0,0);const D=new ut;D.position.set(.65,.08,-1.1);const Pe=we.degToRad(-28.4),Ce=we.degToRad(390),$e=we.degToRad(4.92);D.rotation.set(Pe,Ce,$e),D.scale.set(5.1,5.1,6),ze.add(D);const oe=new ct;oe.setAttribute("position",new Xe(te,3)),oe.setAttribute("aRandom",new Xe(N,4));const _e=xt(),Y=new m({vertexShader:Pt,fragmentShader:Ct,uniforms:{uPosition:{value:R.read.texture},uDPR:{value:Te},uTime:{value:0},uMatcap:{value:_e}},transparent:!0,blending:vt,depthTest:!0,depthWrite:!1}),Fe=new dt(oe,Y);Fe.frustumCulled=!1,D.add(Fe);const a={x:r*.5,y:n*.5,prevX:r*.5,prevY:n*.5,moved:!1,lastSplatTime:0};let Ve=0,E=0;const re=()=>{const e=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);if(Ve=Math.min(1,Math.max(0,window.scrollY/e)),s.current){const i=1-Math.min(1,window.scrollY/Math.max(1,window.innerHeight*.9))*.68;s.current.style.opacity=i.toFixed(3)}};re();const Ue=(e,t)=>{a.x=e,a.y=t,a.moved=!0},Ae=e=>Ue(e.clientX,e.clientY),Le=e=>{if(e.touches.length>0){const t=e.touches[0];a.x=t.clientX,a.y=t.clientY,a.prevX=a.x,a.prevY=a.y,a.moved=!0}},Ee=e=>{e.touches.length>0&&Ue(e.touches[0].clientX,e.touches[0].clientY)};window.addEventListener("mousemove",Ae,{passive:!0}),window.addEventListener("touchstart",Le,{passive:!0}),window.addEventListener("touchmove",Ee,{passive:!0}),window.addEventListener("scroll",re,{passive:!0});const Be=()=>{r=Math.max(1,window.innerWidth),n=Math.max(1,window.innerHeight);const e=Math.min(window.devicePixelRatio||1,r<=760?1.5:1.75);l.setPixelRatio(e),l.setSize(r,n,!1),h.aspect=r/n,h.updateProjectionMatrix(),Y.uniforms.uDPR.value=e,f.uniforms.uAspectRatio.value=r/n,A.dispose(),A=U(Math.max(1,Math.floor(r/2)),Math.max(1,Math.floor(n/2)),_,P),re()};window.addEventListener("resize",Be);const Ge=new he,We=new ye,je=new Ie,fe=new mt;let xe=0;const et=e=>{if(a.moved){const t=a.x-a.prevX,i=a.y-a.prevY,c=Math.hypot(t,i);if(c>.01){const g=Ze(c,0,5,0,60)*(X?.8:.6),T=Ze(c,0,15,0,10),B=g/200,Ne=a.x/Math.max(r,1),He=1-a.y/Math.max(n,1),tt=e-a.lastSplatTime>50?Ne:a.prevX/Math.max(r,1),at=e-a.lastSplatTime>50?He:1-a.prevY/Math.max(n,1);f.uniforms.uPointA.value.set(tt,at),f.uniforms.uPointB.value.set(Ne,He),f.uniforms.uRadius.value=B,f.uniforms.uTarget.value=o.read.texture,f.uniforms.uColor.value.set(t*T,-i*T,1),u(f,o.write),o.swap(),f.uniforms.uTarget.value=M.read.texture,f.uniforms.uColor.value.set(1,1,1),u(f,M.write),M.swap(),a.lastSplatTime=e}a.prevX=a.x,a.prevY=a.y,a.moved=!1}ve.uniforms.uVelocity.value=o.read.texture,u(ve,ce),K.uniforms.uVelocity.value=o.read.texture,K.uniforms.uCurl.value=ce.texture,u(K,o.write),o.swap(),de.uniforms.uVelocity.value=o.read.texture,u(de,ue),J.uniforms.uTexture.value=b.read.texture,J.uniforms.uValue.value=.95,u(J,b.write),b.swap(),$.uniforms.uDivergence.value=ue.texture;for(let t=0;t<4;t++)$.uniforms.uPressure.value=b.read.texture,u($,b.write),b.swap();ee.uniforms.uPressure.value=b.read.texture,ee.uniforms.uVelocity.value=o.read.texture,u(ee,o.write),o.swap(),x.uniforms.uTexelSize.value=F,x.uniforms.uVelocity.value=o.read.texture,x.uniforms.uSource.value=o.read.texture,x.uniforms.uDissipation.value=.98,u(x,o.write),o.swap(),x.uniforms.uTexelSize.value=Je,x.uniforms.uVelocity.value=o.read.texture,x.uniforms.uSource.value=M.read.texture,x.uniforms.uDissipation.value=.97,u(x,M.write),M.swap(),pe.uniforms.uTexture.value=M.read.texture,u(pe,A)},ke=()=>{if(xe=requestAnimationFrame(ke),document.hidden){fe.getDelta();return}const e=Math.min(fe.getDelta(),.05),t=fe.elapsedTime,i=e*60;E+=(Ve-E)*.06;const c=a.x/Math.max(r,1)*2-1,g=a.y/Math.max(n,1)*2-1;Ge.set(ae.x+c*-.9,ae.y+g*1.4-E*.5,ae.z+E*.8),h.position.lerp(Ge,.05),h.lookAt(0,0,0),h.updateMatrixWorld(),D.rotation.y=Ce+E*.65+Math.sin(t*.12)*.08,D.rotation.x=Pe+E*.2,D.updateMatrixWorld(),et(performance.now()),We.multiplyMatrices(h.projectionMatrix,h.matrixWorldInverse),je.setFromMatrix4(h.matrixWorld),w.uniforms.uPosition.value=R.read.texture,w.uniforms.uFluidVelocity.value=o.read.texture,w.uniforms.uFluidDensity.value=A.texture,w.uniforms.uTime.value=t,w.uniforms.uHZ.value=i,w.uniforms.uProjMatrix.value.copy(We),w.uniforms.uModelMatrix.value.copy(D.matrixWorld),w.uniforms.uCamRotMatrix.value.copy(je),u(w,R.write),R.swap(),Y.uniforms.uPosition.value=R.read.texture,Y.uniforms.uTime.value=t,l.setRenderTarget(null),l.render(ze,h)};return xe=requestAnimationFrame(ke),()=>{cancelAnimationFrame(xe),window.removeEventListener("mousemove",Ae),window.removeEventListener("touchstart",Le),window.removeEventListener("touchmove",Ee),window.removeEventListener("scroll",re),window.removeEventListener("resize",Be),o.dispose(),M.dispose(),ue.dispose(),ce.dispose(),b.dispose(),A.dispose(),R.dispose(),L.dispose(),H.dispose(),_e.dispose(),Me.dispose(),oe.dispose(),f.dispose(),ve.dispose(),K.dispose(),de.dispose(),J.dispose(),$.dispose(),ee.dispose(),x.dispose(),pe.dispose(),w.dispose(),Y.dispose(),l.dispose()}},[]),v?V.jsxs("div",{className:"particle-stage particle-fallback","aria-hidden":"true",children:[V.jsx("div",{className:"particle-fallback-orb particle-fallback-orb-a"}),V.jsx("div",{className:"particle-fallback-orb particle-fallback-orb-b"}),V.jsx("div",{className:"particle-fallback-grid"})]}):V.jsxs("div",{className:"particle-stage",ref:s,"aria-hidden":"true",children:[V.jsx("canvas",{id:"bg",ref:S,className:"axon-canvas"}),V.jsx("div",{className:"particle-atmosphere"})]})}export{Vt as default};
