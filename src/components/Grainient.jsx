import { useEffect, useRef } from 'react'
import { Mesh, Program, Renderer, Triangle } from 'ogl'

// Adaptado de Grainient (React Bits, David Haz) com o campo de ruído original.
// https://reactbits.dev/backgrounds/grainient
const vertex = `
  attribute vec2 position;
  attribute vec2 uv;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`

const fragment = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uAspect;

vec2 hash2(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy) * 2.0 - 1.0;
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(hash2(i), f);
  float b = dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return 0.5 + 0.5 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

vec2 drift(vec2 p, float t) {
  vec2 w1 = vec2(
    noise(p * 0.85 + vec2(t * 0.11, t * 0.07)),
    noise(p * 0.85 + vec2(4.1, 1.7) - vec2(t * 0.08, t * 0.12))
  );
  vec2 w2 = vec2(
    noise(p * 1.55 + w1 * 1.8 + vec2(1.3, 7.1) + t * 0.05),
    noise(p * 1.55 + w1 * 1.8 + vec2(6.4, 2.2) - t * 0.06)
  );
  return (w1 - 0.5) * 1.1 + (w2 - 0.5) * 0.55;
}


float grain(vec2 pixel) {
  vec3 q = fract(vec3(pixel.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

// A luz se concentra na borda e se dispersa gradualmente pelo vidro.
vec3 edgeLight(float d, vec3 tint) {
  float rim = exp(-abs(d) * 180.0);
  float haze = exp(-abs(d) * (d < 0.0 ? 5.4 : 20.0));
  return tint * (0.38 * haze + 0.20 * rim);
}

void main() {
  vec2 p = vUv - 0.5;
  float t = uTime * 0.085;
  vec2 q = p * vec2(min(uAspect, 1.65), 1.0);
  vec2 flow = drift(q * 0.88 + vec2(4.1, 1.2), t);
  vec2 w = p + 0.18 * flow;
  float bend = 0.055 * sin(t + 3.0 * p.y);
  float left = w.x + 0.41 - 0.62 * w.y + 0.62 * w.y * w.y + bend;
  float right = w.y + 0.40 - 0.30 * w.x - 0.9 * w.x * w.x - bend;
  vec3 ice = vec3(0.38, 0.83, 0.80);
  vec3 amber = vec3(1.0, 0.65, 0.40);
  vec3 color = vec3(0.024, 0.065, 0.083);
  color += ice * 0.22 * (1.0 - smoothstep(-0.4, 0.55, left));
  color += edgeLight(left, ice);
  color += edgeLight(right, amber) * smoothstep(-0.34, 0.54, p.x);
  color += amber * 0.15 * (1.0 - smoothstep(-0.3, 0.46, right));
  float shade = smoothstep(0.08, 0.56, length(p));
  color *= 0.64 + 0.36 * shade;
  color += (grain(gl_FragCoord.xy) + grain(gl_FragCoord.xy + 7.13) - 1.0) * 0.022;
  gl_FragColor = vec4(color, 1.0);
}
`

export default function Grainient() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas.getContext('webgl2', { antialias: false, alpha: false })) return

    const renderer = new Renderer({ canvas, dpr: 1 })
    const gl = renderer.gl
    const geometry = new Triangle(gl)
    const uniforms = { uTime: { value: 0 }, uAspect: { value: 1 } }
    const program = new Program(gl, { vertex, fragment, uniforms })
    const scene = new Mesh(gl, { geometry, program })
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    let last = 0
    let frame

    const draw = now => {
      if (now - last >= 1000 / 30 || !last) {
        uniforms.uTime.value += last ? Math.min(0.1, (now - last) / 1000) : 0
        last = now
        renderer.render({ scene })
      }
      if (!motion.matches) frame = requestAnimationFrame(draw)
    }
    const sync = () => {
      cancelAnimationFrame(frame)
      last = 0
      if (visible && !document.hidden) frame = requestAnimationFrame(draw)
    }
    const resize = new ResizeObserver(([{ contentRect: { width, height } }]) => {
      if (!width || !height) return
      renderer.dpr = Math.min(1, 1600 / Math.max(width, height))
      renderer.setSize(width, height)
      uniforms.uAspect.value = width / height
      sync()
    })
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    resize.observe(canvas.parentElement)
    observer.observe(canvas)
    motion.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      observer.disconnect()
      motion.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
      geometry.remove()
      program.remove()
    }
  }, [])

  return <canvas ref={ref} />
}
