/* Hex Scan do site comercial da VX Creative, adaptado para este painel. */
const PRECISION = /* glsl */ `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`

const PALETTE = /* glsl */ `
const vec3 BG    = vec3(0.031, 0.043, 0.071); // #080B12
const vec3 DEEP  = vec3(0.063, 0.106, 0.188); // #101B30
const vec3 BLUE  = vec3(0.141, 0.420, 0.992); // #246BFD
const vec3 ICE   = vec3(0.961, 0.969, 0.980); // #F5F7FA
const vec3 PAPER = vec3(0.941, 0.933, 0.906); // #F0EEE7
// normal da diagonal do X (perpendicular ao traço 188,204)
const vec2 VX_N  = vec2(0.7354, -0.6777);
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
`

/** HERO — malha hexagonal com uma onda de luz cobalto varrendo na diagonal do X. */
const fragmentSource = /* glsl */ `${PRECISION}
uniform vec2 u_res;
uniform float u_time;
uniform float u_cell;
uniform vec2 u_pointer;
uniform float u_pointerOn;
${PALETTE}

vec4 hexCoords(vec2 p){
  const vec2 s = vec2(1.0, 1.7320508);
  vec4 c = floor(vec4(p, p - vec2(0.5, 1.0)) / s.xyxy) + 0.5;
  vec4 h = vec4(p - c.xy * s, p - (c.zw + 0.5) * s);
  return dot(h.xy, h.xy) < dot(h.zw, h.zw) ? vec4(h.xy, c.xy) : vec4(h.zw, c.zw + 0.5);
}
float hexDist(vec2 p){ p = abs(p); return max(dot(p, vec2(0.5, 0.8660254)), p.x); }

void main(){
  vec2 p = gl_FragCoord.xy / u_cell;
  vec4 h = hexCoords(p);
  vec2 local = h.xy;
  vec2 id = h.zw;
  vec2 center = id * vec2(1.0, 1.7320508);
  float d = hexDist(local);
  float px = 1.0 / u_cell;
  float rnd = hash(id);
  float rnd2 = hash(id + 17.31);

  // varredura diagonal
  float W = u_res.x / u_cell;
  float H = u_res.y / u_cell;
  float pMin = VX_N.y * H - 6.0;
  float pMax = VX_N.x * W + 6.0;
  float wavePos = mix(pMin, pMax, fract(u_time / 9.0));
  float dw = dot(center, VX_N) - wavePos;
  float band = exp(-dw * dw / 2.4);
  float trail = dw < 0.0 ? exp(dw / 5.0) : 0.0;

  float wake = step(0.6, rnd);
  float fill = band * (0.25 + 0.75 * rnd) * (0.3 + 0.7 * wake);
  fill += trail * 0.32 * step(0.82, rnd);
  fill += 0.05 * step(0.93, rnd2) * (0.5 + 0.5 * sin(u_time * 0.7 + rnd * 6.283));

  // ponteiro (desktop)
  float pd = length(center * u_cell - u_pointer) / (u_cell * 2.6);
  float pg = u_pointerOn * exp(-pd * pd);
  fill += pg * 0.5 * (0.4 + 0.6 * rnd);
  fill = clamp(fill, 0.0, 1.0);

  float tile = 1.0 - smoothstep(0.42 - px, 0.42 + px, d);
  float edge = 1.0 - smoothstep(0.4 * px, 1.4 * px, 0.5 - d);

  vec3 col = BG;
  vec3 lineCol = mix(DEEP * 1.55, BLUE, clamp(band * 0.85 + pg * 0.35, 0.0, 1.0));
  col = mix(col, lineCol, edge * (0.38 + 0.62 * band));

  vec3 tileCol = mix(DEEP, BLUE, fill);
  tileCol *= 1.0 + 0.12 * smoothstep(0.0, 0.42, d) * fill;
  col = mix(col, tileCol, tile * smoothstep(0.02, 0.3, fill));
  col = mix(col, ICE, tile * band * band * band * 0.16 * wake);

  vec2 uv = gl_FragCoord.xy / u_res;
  float vig = 1.0 - smoothstep(0.3, 1.3, length((uv - vec2(0.6, 0.52)) * vec2(1.0, 1.25)));
  col = mix(BG, col, vig);

  col += (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
`


const vertexSource = 'attribute vec2 a_pos; void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }';

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

export function mountHeroShader(canvas, motionReduced) {
  const host = canvas.parentElement;
  if (motionReduced.matches || !host || !('IntersectionObserver' in window)) return;

  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;

  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) {
    if (vertex) gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
    if (program) gl.deleteProgram(program);
    return;
  }

  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }

  const buffer = gl.createBuffer();
  if (!buffer) {
    gl.deleteProgram(program);
    return;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'a_pos');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.useProgram(program);

  const resolution = gl.getUniformLocation(program, 'u_res');
  const time = gl.getUniformLocation(program, 'u_time');
  const cell = gl.getUniformLocation(program, 'u_cell');
  const pointer = gl.getUniformLocation(program, 'u_pointer');
  const pointerStrength = gl.getUniformLocation(program, 'u_pointerOn');

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const interval = 1000 / (finePointer ? 36 : 24);
  const events = new AbortController();
  const signal = events.signal;
  const target = { x: .5, y: .5, strength: 0 };
  const cursor = { x: .5, y: .5, strength: 0 };
  let visible = false;
  let frame = 0;
  let lastPaint = 0;
  let lastFrame = 0;
  let elapsed = 1.8;
  let pixelRatio = 1;

  function resize() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, finePointer ? 1.5 : 1);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * pixelRatio));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * pixelRatio));
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  function draw(now) {
    frame = requestAnimationFrame(draw);
    elapsed += Math.min((now - lastFrame) / 1000, .1);
    lastFrame = now;
    const delta = now - lastPaint;
    if (delta < interval) return;
    lastPaint = now - (delta % interval);
    cursor.x += (target.x - cursor.x) * .12;
    cursor.y += (target.y - cursor.y) * .12;
    cursor.strength += (target.strength - cursor.strength) * .08;

    gl.uniform2f(resolution, canvas.width, canvas.height);
    gl.uniform1f(time, elapsed);
    gl.uniform1f(cell, 34 * pixelRatio);
    gl.uniform2f(pointer, cursor.x * canvas.width, cursor.y * canvas.height);
    gl.uniform1f(pointerStrength, cursor.strength);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.classList.add('is-ready');
  }

  function syncPlayback() {
    const canPlay = visible && !document.hidden && !motionReduced.matches;
    if (canPlay && !frame) {
      resize();
      lastFrame = performance.now();
      lastPaint = lastFrame - interval;
      frame = requestAnimationFrame(draw);
    } else if (!canPlay && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    if (motionReduced.matches) canvas.classList.remove('is-ready');
  }

  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  });
  visibility.observe(host);

  const dimensions = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
  if (dimensions) dimensions.observe(host);
  else window.addEventListener('resize', resize, { passive: true, signal });

  document.addEventListener('visibilitychange', syncPlayback, { signal });
  motionReduced.addEventListener('change', syncPlayback, { signal });

  if (finePointer) {
    host.addEventListener('pointermove', (event) => {
      const bounds = host.getBoundingClientRect();
      target.x = (event.clientX - bounds.left) / bounds.width;
      target.y = 1 - (event.clientY - bounds.top) / bounds.height;
      target.strength = .6;
    }, { passive: true, signal });

    host.addEventListener('pointerleave', () => { target.strength = 0; }, { signal });
  }

  canvas.addEventListener('webglcontextlost', () => {
    cancelAnimationFrame(frame);
    canvas.classList.remove('is-ready');
    visibility.disconnect();
    dimensions?.disconnect();
    events.abort();
  }, { once: true });
}
