import { useRef } from 'react';
import Link from 'next/link';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react';
import FlyingPlane from './FlyingPlane';
import SkyCanvas from '@/components/sky/SkyCanvas';

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Scrolling takes you out through the cabin window, then the sun sets. */
export default function SkyHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef(0);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });

  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    if (reduceMotion) return;
    const open = clamp(value / 0.45);
    sectionRef.current?.style.setProperty('--p', String(open * open * (3 - 2 * open)));
    timeRef.current = clamp((value - 0.3) / 0.65);
  });

  const lineOpacity = useTransform(scrollYProgress, [0.42, 0.55, 0.8, 0.92], [0, 1, 1, 0]);
  const nightfall = useTransform(scrollYProgress, [0.7, 0.95], [0, 1]);
  const lineY = useTransform(scrollYProgress, [0.42, 0.92], [50, -50]);

  return (
    <section ref={sectionRef} className="sky-hero relative h-[320svh] motion-reduce:h-svh">
      <div className="sticky top-0 h-svh overflow-hidden bg-linear-to-b from-[#f3f5f7] to-[#d9dfe6]">
        {/* Cabin wall */}
        <div className="absolute inset-0 flex items-start lg:items-center">
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 lg:pt-0">
            <div className="lg:max-w-[54%]">
              <h1 className="font-extrabold tracking-[-0.045em] leading-[0.95] text-[clamp(2.9rem,8vw,7rem)] text-balance">
                Wings of the East
              </h1>
              <p className="mt-5 lg:mt-7 text-base sm:text-lg text-muted max-w-md text-pretty">
                QanotSharq Airlines connects Central Asia to the world. Your window seat is ready.
              </p>
              <Link
                href="/chat"
                className="mt-6 lg:mt-9 inline-flex px-7 py-4 rounded-full bg-accent-400 hover:bg-accent-300 font-semibold transition-colors"
              >
                Plan a trip with our AI assistant
              </Link>
            </div>
          </div>
        </div>

        <div ref={windowRef} className="sky-frame sky-bezel" />

        {/* Everything in here is seen through the window */}
        <div className="sky-cut absolute inset-0 pointer-events-none">
          <SkyCanvas className="absolute inset-0 w-full h-full" timeRef={timeRef} visibleRef={windowRef} />
          <div className="sky-frame overflow-hidden motion-reduce:hidden">
            <div className="sky-shade absolute inset-0">
              <span className="absolute bottom-4 left-1/2 -translate-x-1/2 w-16 h-1.5 rounded-full bg-[#b7c0ca]" />
            </div>
          </div>
          <motion.div
            style={{ opacity: nightfall }}
            className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-b from-transparent to-primary-950 motion-reduce:hidden"
          />
          <motion.p
            style={{ opacity: lineOpacity, y: lineY }}
            className="absolute inset-x-4 top-[16%] text-center text-white font-extrabold tracking-[-0.04em] leading-none text-[clamp(2.5rem,7vw,6rem)] text-balance motion-reduce:hidden"
          >
            Ten cities, one sky
          </motion.p>
          <FlyingPlane timeRef={timeRef} visibleRef={windowRef} />
        </div>
        <div className="sky-frame sky-depth pointer-events-none" />
      </div>
    </section>
  );
}
