import { RefObject, useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import type { PlaneScene } from '@/lib/planeScene';
import { HORIZON, sunDirection } from '@/lib/sky';

/** Nose to tail: this share of the sky's height, but no more than that share of its width. */
const LENGTH = { height: 0.15, width: 0.26 };
/** Height above the horizon, as a share of the sky's height. */
const ALTITUDE = 0.06;
/** In plane lengths per second. */
const SPEED = 0.3;

interface FlyingPlaneProps {
  /** Same clock as SkyCanvas: 0 is sunrise, 0.6 sunset, 1 night. */
  timeRef: RefObject<number>;
  /** The part of the sky that can be seen. The plane crosses it from right to left. */
  visibleRef: RefObject<HTMLElement | null>;
}

/** Moves the plane along until the returned function is called. Scrolling has no part in it. */
function fly(scene: PlaneScene, canvas: HTMLCanvasElement, sky: HTMLElement, { timeRef, visibleRef }: FlyingPlaneProps) {
  let frame = 0;
  let last = 0;
  let x = -Infinity; // out of sight, so the first frame brings it in from the right

  const loop = (now: number) => {
    frame = requestAnimationFrame(loop);
    if (now - last < 12) return; // 60 fps is enough on 120 Hz screens too
    const seconds = Math.min(now - last, 100) / 1000;
    last = now;

    const box = sky.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const view = visibleRef.current?.getBoundingClientRect() ?? box;
    const left = view.left - box.left;
    const length = Math.min(LENGTH.height * box.height, LENGTH.width * box.width);
    x -= SPEED * length * seconds;
    // Once the plane and most of its trail are gone, the next one comes in.
    if (x < left - 3 * length) x = left + view.width + 0.6 * length;

    const eyeY = view.top - box.top + view.height * HORIZON;
    scene.render({
      width: box.width,
      height: box.height,
      eyeX: left + view.width / 2,
      eyeY,
      x,
      y: eyeY - ALTITUDE * box.height,
      length,
      day: timeRef.current,
      sun: sunDirection(view.width, box.height, timeRef.current),
      seconds: now / 1000,
    });
  };

  const observer = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(loop);
  });
  observer.observe(sky);

  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
    scene.dispose();
    // The browser allows only a few of these at once, so hand it back when leaving the page.
    if (!canvas.isConnected) scene.releaseContext();
  };
}

/** A 3D airliner far away in the sky, always on its way past. */
export default function FlyingPlane({ timeRef, visibleRef }: FlyingPlaneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const sky = canvas?.parentElement;
    if (!canvas || !sky || reduceMotion) return;
    let land: (() => void) | undefined;
    let unmounted = false;

    // Three.js and the model are only downloaded here, when the page is already usable.
    import('@/lib/planeScene')
      .then(async ({ createPlaneScene, loadPlane }) => {
        const model = await loadPlane();
        if (!unmounted) land = fly(createPlaneScene(canvas, model), canvas, sky, { timeRef, visibleRef });
      })
      .catch((error) => console.warn('The 3D plane is unavailable', error));

    return () => {
      unmounted = true;
      land?.();
    };
  }, [reduceMotion, timeRef, visibleRef]);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute top-0 left-0 w-full motion-reduce:hidden" />;
}
