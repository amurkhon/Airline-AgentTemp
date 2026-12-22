import { useId } from 'react';
import { PLANE_LOWER_HALF, PLANE_PATH } from './Plane';

interface BrandMarkProps {
  /** Width and height in px */
  size?: number;
  /** Set the plane's colour with a text colour class. */
  className?: string;
}

/** Brand mark: a climbing airliner with its engine trails. Also the assistant's avatar. */
export default function BrandMark({ size = 40, className = 'text-primary-700' }: BrandMarkProps) {
  const id = useId();

  return (
    <svg viewBox="-31 -18 49 49" width={size} height={size} aria-hidden="true" className={`shrink-0 ${className}`}>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="-15" y1="0" x2="-35" y2="0">
          <stop offset="0" stopColor="#f9653a" />
          <stop offset="1" stopColor="#f9653a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g transform="rotate(-45)">
        <path d="M-15 -9.2H-35M-15 9.2H-35" stroke={`url(#${id})`} strokeWidth="2.4" />
        <path d={PLANE_PATH} fill="currentColor" fillOpacity="0.72" />
        {/* The far half is solid, so the airframe reads as folded along its spine */}
        <path d={PLANE_LOWER_HALF} fill="currentColor" />
      </g>
    </svg>
  );
}
