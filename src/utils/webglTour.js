/**
 * Quickupp Softech — WebGL Optical-Flow, Volumetric Sunbeam & Breathing Plate Renderer
 * Renders Scenes 1..4 inside a continuous GPU fragment shader with radial doorway zoom blur,
 * depth breathing, warm color grading, and soft atmospheric particles.
 */
export function initWebGLTour() {

  const canvas = document.getElementById('wt-webgl-canvas');
  if (!canvas) return;

  const IMG_ASPECT = 1672 / 941;
  const SCENE_URLS = [
    '/assets/img/Modern Hospital Entrance at Blue Hour.png',
    '/assets/img/Welcoming Modern Hospital Reception.png',
    '/assets/img/Doctor Filming in Modern Clinic Corridor.png',
    '/assets/img/Modern Clinic Reception and Consultation.png',
    '/assets/img/Bright Modern Hospital Atrium.png',
  ];

  // Focal doorway UV coordinates inside 1672x941 (top-left origin)
  const FOCAL_POINTS = [
    [0.7024, 0.665], // Entrance doors -> Reception
    [0.9, 0.54],     // Reception -> Corridor
    [0.72, 0.48],    // Corridor -> CRM Suite
    [0.48, 0.48],    // CRM Suite -> Atrium
    [0.5, 0.5],      // Atrium
  ];

  let gl = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' })
        || canvas.getContext('webgl', { alpha: false, antialias: true });

  if (!gl) {
    canvas.hidden = true;
    return;
  }

  const VS_SRC = `
    attribute vec2 aPos;
    varying vec2 vScreenUv;
    void main() {
      vScreenUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FS_SRC = `
    precision highp float;
    varying vec2 vScreenUv;

    uniform sampler2D uTexA;
    uniform sampler2D uTexB;
    uniform float uBlend;
    uniform float uTime;
    uniform float uScreenAspect;
    uniform float uImgAspect;
    uniform float uFocalX;
    uniform vec2 uZoomCenterA;
    uniform vec2 uZoomCenterB;
    uniform float uZoomA;
    uniform float uZoomB;
    uniform float uBlurAmount;
    uniform float uWarmth;
    uniform vec2 uMouse;
    uniform float uReducedMotion;

    vec2 toImageUv(vec2 screenUv) {
      vec2 uv = screenUv;
      if (uScreenAspect < uImgAspect) {
        float spanX = uScreenAspect / uImgAspect;
        uv.x = (1.0 - spanX) * uFocalX + screenUv.x * spanX;
      } else {
        float spanY = uImgAspect / uScreenAspect;
        uv.y = (1.0 - spanY) * 0.5 + screenUv.y * spanY;
      }
      return uv;
    }

    vec2 applyCamera(vec2 uv, vec2 center, float zoom, float breathPhase) {
      // Subtle living Steadicam breath + mouse parallax
      float breath = uReducedMotion > 0.5 ? 0.0 : sin(uTime * 0.85 + breathPhase) * 0.008;
      vec2 drift = uReducedMotion > 0.5 ? vec2(0.0) : vec2(
        sin(uTime * 0.45 + breathPhase) * 0.004 - uMouse.x * 0.006,
        cos(uTime * 0.38 + breathPhase) * 0.003 - uMouse.y * 0.004
      );
      float z = zoom + breath;
      vec2 p = (uv - center) / max(0.35, z) + center + drift;
      return clamp(p, vec2(0.002), vec2(0.998));
    }

    vec3 sampleRadial(sampler2D tex, vec2 uv, vec2 center, float strength) {
      if (strength < 0.001 || uReducedMotion > 0.5) {
        return texture2D(tex, uv).rgb;
      }
      vec2 dir = (uv - center) * strength;
      vec3 acc = vec3(0.0);
      acc += texture2D(tex, clamp(uv - dir * 0.6, vec2(0.002), vec2(0.998))).rgb * 0.14;
      acc += texture2D(tex, clamp(uv - dir * 0.3, vec2(0.002), vec2(0.998))).rgb * 0.22;
      acc += texture2D(tex, uv).rgb * 0.28;
      acc += texture2D(tex, clamp(uv + dir * 0.3, vec2(0.002), vec2(0.998))).rgb * 0.22;
      acc += texture2D(tex, clamp(uv + dir * 0.6, vec2(0.002), vec2(0.998))).rgb * 0.14;
      return acc;
    }

    void main() {
      vec2 baseUv = toImageUv(vScreenUv);
      vec2 uvA = applyCamera(baseUv, uZoomCenterA, uZoomA, 0.0);
      vec2 uvB = applyCamera(baseUv, uZoomCenterB, uZoomB, 1.4);

      float blurOut = uBlurAmount * (1.0 - smoothstep(0.55, 1.0, uBlend));
      float blurIn = uBlurAmount * (1.0 - smoothstep(0.0, 0.45, uBlend));

      vec3 colA = sampleRadial(uTexA, uvA, uZoomCenterA, blurOut * 0.075);
      vec3 colB = sampleRadial(uTexB, uvB, uZoomCenterB, blurIn * 0.055);

      float mixF = smoothstep(0.0, 1.0, uBlend);
      vec3 col = mix(colA, colB, mixF);

      // Subtle volumetric sunlight beam sweeping diagonally across active room
      if (uReducedMotion < 0.5) {
        float beamPos = vScreenUv.x * 0.72 + vScreenUv.y * 0.38 - 0.55 - sin(uTime * 0.35) * 0.12;
        float beam = exp(-beamPos * beamPos * 26.0) * (0.04 + uWarmth * 0.06);
        col += vec3(1.0, 0.94, 0.82) * beam;
      }

      // Subtle warm golden color grade lift during transitions
      col += vec3(0.035, 0.02, -0.01) * uWarmth;

      // Gentle vignette for cinematic framing
      vec2 vig = vScreenUv - 0.5;
      float vigF = 1.0 - dot(vig, vig) * 0.18;
      col *= vigF;

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `;

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(sh) || 'Shader compile error');
    }
    return sh;
  }

  let program;
  try {
    program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VS_SRC));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FS_SRC));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) || 'Program link error');
    }
  } catch (err) {
    console.warn('WebGL fallback to CSS layer:', err);
    canvas.hidden = true;
    return;
  }

  gl.useProgram(program);

  const quadBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPosLoc = gl.getAttribLocation(program, 'aPos');
  gl.enableVertexAttribArray(aPosLoc);
  gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);

  const uniforms = {
    uTexA: gl.getUniformLocation(program, 'uTexA'),
    uTexB: gl.getUniformLocation(program, 'uTexB'),
    uBlend: gl.getUniformLocation(program, 'uBlend'),
    uTime: gl.getUniformLocation(program, 'uTime'),
    uScreenAspect: gl.getUniformLocation(program, 'uScreenAspect'),
    uImgAspect: gl.getUniformLocation(program, 'uImgAspect'),
    uFocalX: gl.getUniformLocation(program, 'uFocalX'),
    uZoomCenterA: gl.getUniformLocation(program, 'uZoomCenterA'),
    uZoomCenterB: gl.getUniformLocation(program, 'uZoomCenterB'),
    uZoomA: gl.getUniformLocation(program, 'uZoomA'),
    uZoomB: gl.getUniformLocation(program, 'uZoomB'),
    uBlurAmount: gl.getUniformLocation(program, 'uBlurAmount'),
    uWarmth: gl.getUniformLocation(program, 'uWarmth'),
    uMouse: gl.getUniformLocation(program, 'uMouse'),
    uReducedMotion: gl.getUniformLocation(program, 'uReducedMotion'),
  };

  // Create placeholder textures & upload images asynchronously
  const textures = SCENE_URLS.map(() => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 25, 48, 255]));
    return tex;
  });

  let loadedCount = 0;
  let webglReady = false;
  let webglBlocked = false;

  SCENE_URLS.forEach((url, idx) => {
    const img = new Image();
    img.onload = () => {
      try {
        gl.bindTexture(gl.TEXTURE_2D, textures[idx]);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        loadedCount += 1;
        if (loadedCount >= 2 && !webglBlocked) {
          webglReady = true;
          document.body.classList.add('has-webgl-tour');
        }
      } catch (e) {
        // SecurityError if opened on file:// protocol — gracefully hide canvas & rely on CSS layers
        webglBlocked = true;
        webglReady = false;
        canvas.hidden = true;
        document.body.classList.remove('has-webgl-tour');
      }
    };
    img.src = url;
  });

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  window.addEventListener('resize', resizeCanvas, { passive: true });
  resizeCanvas();

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function smooth(p, a, b) {
    const t = clamp01((p - a) / Math.max(0.0001, b - a));
    return t * t * (3 - 2 * t);
  }

  // Expose synchronous draw hook called from walkthrough.js every frame
  window.__renderWalkthroughWebGL = function (p, mx, my, timeSec, reducedMotion) {
    if (!webglReady || webglBlocked) return false;

    resizeCanvas();
    gl.useProgram(program);

    const vw = canvas.clientWidth || window.innerWidth;
    const vh = canvas.clientHeight || window.innerHeight;
    const scrAspect = vw / Math.max(1, vh);
    const focalX = vw < 960 ? 0.66 : 0.6;

    // Determine active pair of textures + zoom curves along normalized walkthrough progress p
    let idxA = 1;
    let idxB = 1;
    let blend = 0;
    let zoomA = 1.0;
    let zoomB = 1.0;
    let blur = 0.0;
    let warmth = 0.3;

    if (p < 0.24) {
      // Scene 0 HTML 3D doors sit in front during 0..0.22; WebGL renders living Scene 1 behind the glass portal!
      idxA = 1;
      idxB = 1;
      blend = 0;
      const enter = smooth(p, 0.02, 0.22);
      zoomA = 0.9 + enter * 0.1;
      zoomB = zoomA;
      blur = Math.sin(enter * Math.PI) * 0.35;
      warmth = 0.15 + enter * 0.35;
    } else if (p < 0.46) {
      // Reception (1) -> Doctor Corridor (2)
      idxA = 1;
      idxB = 2;
      const t = smooth(p, 0.34, 0.45);
      blend = t;
      zoomA = 1.0 + smooth(p, 0.3, 0.45) * 0.58;
      zoomB = 0.92 + t * 0.08;
      blur = Math.sin(t * Math.PI) * 0.9;
      warmth = 0.45;
    } else if (p < 0.68) {
      // Doctor Corridor (2) -> CRM Suite (3)
      idxA = 2;
      idxB = 3;
      const t = smooth(p, 0.56, 0.67);
      blend = t;
      zoomA = 1.0 + smooth(p, 0.52, 0.67) * 0.48;
      zoomB = 0.93 + t * 0.07;
      blur = Math.sin(t * Math.PI) * 0.85;
      warmth = 0.4;
    } else if (p < 0.88) {
      // CRM Suite (3) -> Hospital Atrium (4)
      idxA = 3;
      idxB = 4;
      const t = smooth(p, 0.77, 0.87);
      blend = t;
      zoomA = 1.0 + smooth(p, 0.74, 0.87) * 0.34;
      zoomB = 1.06 - t * 0.06;
      blur = Math.sin(t * Math.PI) * 0.75;
      warmth = 0.55;
    } else {
      // Atrium resting & breathing gently beneath frosted summary
      idxA = 4;
      idxB = 4;
      blend = 0;
      zoomA = 1.0 + smooth(p, 0.88, 1.0) * 0.05;
      zoomB = zoomA;
      blur = 0.0;
      warmth = 0.6;
    }

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, textures[idxA]);
    gl.uniform1i(uniforms.uTexA, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, textures[idxB]);
    gl.uniform1i(uniforms.uTexB, 1);

    gl.uniform1f(uniforms.uBlend, blend);
    gl.uniform1f(uniforms.uTime, timeSec);
    gl.uniform1f(uniforms.uScreenAspect, scrAspect);
    gl.uniform1f(uniforms.uImgAspect, IMG_ASPECT);
    gl.uniform1f(uniforms.uFocalX, focalX);
    gl.uniform2f(uniforms.uZoomCenterA, FOCAL_POINTS[idxA][0], FOCAL_POINTS[idxA][1]);
    gl.uniform2f(uniforms.uZoomCenterB, FOCAL_POINTS[idxB][0], FOCAL_POINTS[idxB][1]);
    gl.uniform1f(uniforms.uZoomA, zoomA);
    gl.uniform1f(uniforms.uZoomB, zoomB);
    gl.uniform1f(uniforms.uBlurAmount, blur);
    gl.uniform1f(uniforms.uWarmth, warmth);
    gl.uniform2f(uniforms.uMouse, mx, my);
    gl.uniform1f(uniforms.uReducedMotion, reducedMotion ? 1.0 : 0.0);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return true;
  };
  return function cleanupWebGL() { window.__renderWalkthroughWebGL = null; };
}

