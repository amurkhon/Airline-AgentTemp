import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import SplitFlap from '@/components/brand/SplitFlap';
import { CITIES, ROUTES } from '@/lib/routes';
import RouteGlobe from './RouteGlobe';

export default function RouteExplorer() {
  const [selected, setSelected] = useState(0);
  const [touring, setTouring] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.4 });
  const reduceMotion = useReducedMotion();
  const route = ROUTES[selected];

  // Tour the routes until the visitor picks one.
  useEffect(() => {
    if (!touring || !inView || reduceMotion) return;
    const timer = setInterval(() => setSelected((i) => (i + 1) % ROUTES.length), 5500);
    return () => clearInterval(timer);
  }, [touring, inView, reduceMotion]);

  return (
    <section ref={sectionRef} className="bg-primary-950 text-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid lg:grid-cols-[1fr_1.15fr] gap-x-12 gap-y-10 items-center">
        <div className="min-w-0">
          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-[-0.035em]">Where we fly</h2>

          <div className="mt-8 flex flex-col items-start gap-2 text-lg sm:text-2xl">
            <SplitFlap text={CITIES[route.from].name} length={9} />
            <SplitFlap text={CITIES[route.to].name} length={9} cellClassName="bg-primary-800 text-accent-300" />
          </div>
          <p className="mt-4 text-primary-200">
            {route.flight}, {route.duration}, {route.days}
          </p>

          <ul className="mt-8 border-t border-primary-700">
            {ROUTES.map(({ flight, from, to }, i) => (
              <li key={flight} className="border-b border-primary-800">
                <button
                  onClick={() => {
                    setSelected(i);
                    setTouring(false);
                  }}
                  aria-pressed={i === selected}
                  className={`w-full flex items-center gap-4 py-3 text-left transition-colors ${
                    i === selected ? 'text-white' : 'text-primary-300 hover:text-white'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full transition-colors ${i === selected ? 'bg-accent-400' : 'bg-primary-700'}`}
                  />
                  <span className="font-medium">{CITIES[from].name} to {CITIES[to].name}</span>
                  <span className="ml-auto font-mono text-xs">{flight}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <RouteGlobe route={route} className="w-full max-w-xl lg:max-w-none mx-auto max-lg:row-start-1" />
      </div>
    </section>
  );
}
