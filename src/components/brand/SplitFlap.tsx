import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

interface SplitFlapProps {
  text: string;
  /** Cells to show; shorter text is padded with blanks. */
  length?: number;
  className?: string;
  cellClassName?: string;
}

const CHARS = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-:';

/** Departure-board text. Each cell flips through a few characters before it settles. */
export default function SplitFlap({
  text,
  length = text.length,
  className = '',
  cellClassName = 'bg-primary-800 text-white',
}: SplitFlapProps) {
  const target = text.toUpperCase().padEnd(length).slice(0, length);
  const [shown, setShown] = useState(target);
  const shownRef = useRef(target);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (shownRef.current === target) return;
    const from = shownRef.current.padEnd(target.length);
    let step = 0;
    const timer = setInterval(() => {
      step += 1;
      let settled = true;
      const next = [...target].map((char, i) => {
        if (reduceMotion || from[i] === char || step >= 5 + i) return char;
        settled = false;
        return step > i / 2 ? CHARS[(step * 7 + i * 11) % CHARS.length] : from[i];
      });
      shownRef.current = next.join('');
      setShown(shownRef.current);
      if (settled) clearInterval(timer);
    }, 60);
    return () => clearInterval(timer);
  }, [target, reduceMotion]);

  return (
    <span className={`inline-flex gap-[0.12em] font-mono font-semibold ${className}`}>
      <span className="sr-only">{text}</span>
      {[...shown].map((char, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={`relative inline-flex justify-center w-[1.15em] py-[0.18em] rounded-[0.16em] overflow-hidden leading-tight ${cellClassName}`}
        >
          <span key={char} className="flap">{char === ' ' ? '\u00a0' : char}</span>
          <span className="absolute inset-x-0 top-1/2 h-px bg-black/30" />
        </span>
      ))}
    </span>
  );
}
