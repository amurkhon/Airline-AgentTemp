import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { PLANE_PATH } from '@/components/brand/Plane';
import landDots from '@/lib/landDots.json';
import { CITIES, Route, ROUTES } from '@/lib/routes';

type Vec = [number, number, number];

const RAD = Math.PI / 180;

function toVec(lon: number, lat: number): Vec {
  const c = Math.cos(lat * RAD);
  return [c * Math.sin(lon * RAD), Math.sin(lat * RAD), c * Math.cos(lon * RAD)];
}

const LAND: Vec[] = Array.from({ length: landDots.length / 2 }, (_, i) => toVec(landDots[i * 2], landDots[i * 2 + 1]));

/** Point on the great circle between two cities, lifted off the surface half way. */
function arcPoint(a: Vec, b: Vec, angle: number, t: number): Vec {
  const s = Math.sin(angle);
  const ka = Math.sin((1 - t) * angle) / s;
  const kb = Math.sin(t * angle) / s;
  const lift = 1 + 0.16 * angle * Math.sin(Math.PI * t);
  return [0, 1, 2].map((i) => (a[i] * ka + b[i] * kb) * lift) as Vec;
}

const ARCS = ROUTES.map(({ from, to }) => {
  const a = toVec(CITIES[from].lon, CITIES[from].lat);
  const b = toVec(CITIES[to].lon, CITIES[to].lat);
  const angle = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]);
  const points = Array.from({ length: 65 }, (_, i) => arcPoint(a, b, angle, i / 64));
  const [x, y, z] = points[32];
  return {
    a,
    b,
    angle,
    points,
    lon: Math.atan2(x, z) / RAD,
    lat: Math.atan2(y, Math.hypot(x, z)) / RAD,
    // Short routes are shown closer up.
    zoom: Math.min(1.75, Math.max(1, 1.15 / angle)),
  };
});

export default function RouteGlobe({ route, className = '' }: { route: Route; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const selectedRef = useRef(ROUTES.indexOf(route));
  const drawOnceRef = useRef<() => void>(undefined);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    selectedRef.current = ROUTES.indexOf(route);
    drawOnceRef.current?.();
  }, [route]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const plane = new Path2D(PLANE_PATH);
    const first = ARCS[selectedRef.current];
    const view = { lon: first.lon - 50, lat: first.lat, zoom: 0.9 };
    let shown = selectedRef.current;
    let since = performance.now();

    const draw = (now: number) => {
      const size = canvas.clientWidth;
      if (!size) return;
      const ratio = Math.min(window.devicePixelRatio, 2);
      if (canvas.width !== Math.round(size * ratio)) {
        canvas.width = canvas.height = Math.round(size * ratio);
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, size, size);

      if (shown !== selectedRef.current) {
        shown = selectedRef.current;
        since = now;
      }
      const target = ARCS[shown];
      const ease = reduceMotion ? 1 : 0.055;
      view.lon += (((target.lon - view.lon + 540) % 360) - 180) * ease;
      view.lat += (target.lat - 8 - view.lat) * ease;
      view.zoom += (target.zoom - view.zoom) * ease;

      const radius = size * 0.4 * view.zoom;
      const centre = size / 2;
      const [sinLon, cosLon] = [Math.sin(view.lon * RAD), Math.cos(view.lon * RAD)];
      const [sinLat, cosLat] = [Math.sin(view.lat * RAD), Math.cos(view.lat * RAD)];
      const project = ([x, y, z]: Vec): Vec => {
        const x1 = x * cosLon - z * sinLon;
        const z1 = x * sinLon + z * cosLon;
        return [centre + radius * x1, centre - radius * (y * cosLat - z1 * sinLat), y * sinLat + z1 * cosLat];
      };

      // Sphere, lit from the upper left
      const body = ctx.createRadialGradient(centre - radius * 0.4, centre - radius * 0.5, 0, centre, centre, radius);
      body.addColorStop(0, '#1c3c6a');
      body.addColorStop(1, '#0a1526');
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(centre, centre, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgb(134 166 211 / 0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Land
      ctx.fillStyle = '#86a6d3';
      const dot = radius * 0.0065;
      for (const point of LAND) {
        const [x, y, z] = project(point);
        if (z < 0.03) continue;
        ctx.globalAlpha = 0.2 + 0.75 * z;
        ctx.fillRect(x - dot, y - dot, dot * 2, dot * 2);
      }
      ctx.globalAlpha = 1;

      const trace = (points: Vec[], until = 1) => {
        ctx.beginPath();
        let pen = false;
        points.slice(0, Math.max(2, Math.ceil(points.length * until))).forEach((point) => {
          const [x, y, z] = project(point);
          const hidden = z < 0 && Math.hypot(x - centre, y - centre) < radius;
          if (hidden) pen = false;
          else if (pen) ctx.lineTo(x, y);
          else {
            ctx.moveTo(x, y);
            pen = true;
          }
        });
        ctx.stroke();
      };

      ctx.strokeStyle = 'rgb(179 200 230 / 0.28)';
      ctx.lineWidth = 1;
      ARCS.forEach((arc, i) => i !== shown && trace(arc.points));

      const age = reduceMotion ? 10_000 : now - since;
      ctx.strokeStyle = '#ff7f52';
      ctx.lineWidth = 2.5;
      trace(target.points, Math.min(1, age / 1100));

      // Endpoints
      ctx.font = '600 14px "Onest Variable", sans-serif';
      ctx.textAlign = 'center';
      const { from, to } = ROUTES[shown];
      for (const [point, code] of [[target.a, from], [target.b, to]] as const) {
        const [x, y, z] = project(point);
        if (z < 0) continue;
        ctx.fillStyle = '#ff7f52';
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#0a1526';
        ctx.strokeText(CITIES[code].name, x, y - 14);
        ctx.fillStyle = '#fff';
        ctx.fillText(CITIES[code].name, x, y - 14);
      }

      // Plane
      const t = reduceMotion ? 0.5 : Math.min(0.97, Math.max(0.02, ((Math.max(0, age - 500) / 4200) % 1)));
      const [x, y, z] = project(arcPoint(target.a, target.b, target.angle, t));
      const [x2, y2] = project(arcPoint(target.a, target.b, target.angle, t + 0.01));
      if (z > 0) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.atan2(y2 - y, x2 - x));
        ctx.scale(0.6, 0.6);
        ctx.fillStyle = '#fff';
        ctx.fill(plane);
        ctx.restore();
      }
    };

    let frame = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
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
    if (reduceMotion) {
      drawOnceRef.current = once;
      window.addEventListener('resize', once);
    }

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      drawOnceRef.current = undefined;
      window.removeEventListener('resize', once);
    };
  }, [reduceMotion]);

  return <canvas ref={canvasRef} aria-hidden="true" className={`aspect-square mask-radial-closest-side mask-radial-from-84% mask-radial-to-100% ${className}`} />;
}
