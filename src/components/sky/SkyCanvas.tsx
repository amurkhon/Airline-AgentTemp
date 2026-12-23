import { RefObject, useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { byTime, FOCAL, HORIZON, SKY, sunDirection, sunlight } from '@/lib/sky';

interface SkyCanvasProps {
  className?: string;
  /** 0 is sunrise, 0.6 sunset, 1 night. Read on every frame. */
  timeRef?: RefObject<number>;
  /** Only the part of the canvas behind this element is drawn. */
  visibleRef?: RefObject<HTMLElement | null>;
}

const VERTEX = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

// Ray-marched cloud deck seen from above, looking out to the horizon.
const FRAGMENT = `
precision highp float;
uniform vec2 res, centre;
uniform vec3 zenith, horizon, lit, shade, sun;
uniform float time, sunny;
const vec3 EYE = vec3(0., 1.35, 0.);

float hash(vec3 p) {
  p = fract(p * .3183099 + .1);
  p *= 17.;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x);
  f = f * f * (3. - 2. * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
    f.z);
}
float density(vec3 p, float detail) {
  vec3 q = p * 1.5 + vec3(-time * .16, 0., time * .03);
  float f = .5 * noise(q);
  f += .25 * noise(q * 2.02 + 3.1);
  f += .125 * noise(q * 4.1 + 7.7);
  if (detail > 0.) f += .0625 * detail * noise(q * 8.3 + 1.3);
  return clamp(-p.y * 1.15 - 1.02 + 2.9 * f, 0., 1.);
}
void main() {
  vec2 uv = 2. * (gl_FragCoord.xy - centre) / res.y;
  vec3 rd = normalize(vec3(uv, ${FOCAL.toFixed(2)}));

  float up = max(rd.y, 0.);
  vec3 sky = mix(horizon, zenith, 1. - exp(-up * 5.));
  float glow = max(dot(rd, sun), 0.);
  sky += lit * sunny * (.22 * pow(glow, 14.) + .25 * pow(glow, 260.));
  // The sun sinks into the haze above the horizon
  sky += lit * sunny * 1.2 * smoothstep(.99935, .9996, glow) * smoothstep(0., .06, rd.y);
  // What the far clouds fade into: the sky right at the horizon
  float low = max(dot(normalize(vec3(rd.x, 0., rd.z)), sun), 0.);
  vec3 haze = horizon + lit * sunny * (.22 * pow(low, 14.) + .25 * pow(low, 260.));

  vec3 col = sky;
  if (rd.y < -.002) {
    float t = .45 / -rd.y, stride = 0., before = 0.;
    vec4 acc = vec4(0.);
    for (int i = 0; i < 56; i++) {
      vec3 p = EYE + rd * t;
      if (acc.a > .98 || p.y < -.7 || t > 40.) break;
      // Fine detail further away would be smaller than a step and turn into grain
      float detail = 1. - smoothstep(1.2, 4., t);
      float d = density(p, detail);
      if (d > .01 && before <= .01 && stride > 0.) {
        // Just flew into a cloud: go back to its edge. Otherwise every ray would first
        // sample it at a different depth, and that shows up as stripes.
        float outside = t - stride;
        for (int k = 0; k < 5; k++) {
          float middle = .5 * (outside + t);
          if (density(EYE + rd * middle, detail) > .01) t = middle; else outside = middle;
        }
        p = EYE + rd * t;
        d = density(p, detail);
      }
      before = d;
      if (d > .01) {
        float light = clamp((d - density(p + .32 * sun, 0.)) / .45, 0., 1.);
        vec3 c = mix(shade, lit, .02 + .42 * clamp(p.y + .1, 0., 1.) + .85 * light);
        c = mix(haze, c, exp(-.0055 * t * t));
        float a = min(d * 1.3, 1.) * .8;
        acc += vec4(c * a, a) * (1. - acc.a);
      }
      stride = max(.055, .036 * t);
      t += stride;
    }
    col = acc.rgb + mix(shade, haze, smoothstep(-.22, -.03, rd.y)) * (1. - acc.a);
  }
  gl_FragColor = vec4(col, 1.);
}`;

// Pixels drawn per frame. Clouds are soft, so the browser can scale them up.
const PIXEL_BUDGET = 300_000;

function createProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/** Live clouds. Without WebGL the CSS gradient behind the canvas shows instead. */
export default function SkyCanvas({ className = '', timeRef, visibleRef }: SkyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
    if (!canvas || !gl) return;
    const program = createProgram(gl);
    if (!program) return;

    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, 'a');
    gl.vertexAttribPointer(gl.getAttribLocation(program, 'a'), 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.SCISSOR_TEST);
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const res = uniform('res');
    const centre = uniform('centre');
    const time = uniform('time');
    const sun = uniform('sun');
    const sunny = uniform('sunny');
    const colours = Object.entries(SKY).map(([name, stops]) => [uniform(name), stops] as const);

    const draw = (now: number) => {
      const box = canvas.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const view = visibleRef?.current?.getBoundingClientRect() ?? box;

      // Steps of 0.1 keep the canvas from being resized on every scroll frame.
      const ideal = Math.sqrt(PIXEL_BUDGET / Math.max(view.width * view.height, 1));
      const scale = Math.min(1, Math.max(0.3, Math.floor(ideal * 10) / 10));
      const width = Math.round(box.width * scale);
      const height = Math.round(box.height * scale);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.scissor(
        Math.floor((view.left - box.left) * scale) - 1,
        Math.floor((box.bottom - view.bottom) * scale) - 1,
        Math.ceil(view.width * scale) + 3,
        Math.ceil(view.height * scale) + 3
      );
      gl.uniform2f(res, width, height);
      // Keep the horizon and the sun inside whatever part is visible.
      gl.uniform2f(
        centre,
        (view.left + view.width / 2 - box.left) * scale,
        (box.bottom - view.top - view.height * HORIZON) * scale
      );
      gl.uniform1f(time, reduceMotion ? 20 : 20 + now / 1000);
      const day = timeRef?.current ?? 0;
      gl.uniform3fv(sun, sunDirection(view.width, box.height, day));
      gl.uniform1f(sunny, sunlight(day));
      colours.forEach(([location, stops]) => gl.uniform3fv(location, byTime(stops, day)));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    let frame = 0;
    let last = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < 30) return; // about 30 fps
      last = now;
      draw(now);
    };

    const once = () => requestAnimationFrame(draw);
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      if (reduceMotion) once();
      else frame = requestAnimationFrame(loop);
    });
    observer.observe(canvas);
    if (reduceMotion) window.addEventListener('resize', once);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', once);
      // The browser allows only a few of these at once, so hand it back when leaving the page.
      if (!canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [reduceMotion, timeRef, visibleRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`bg-linear-to-b from-primary-500 via-accent-200 to-primary-100 ${className}`}
    />
  );
}
