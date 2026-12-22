/** Airliner seen from above: centred on 0,0, pointing right, 48 units long. */
export const PLANE_PATH =
  'M24 0C23.4 1.4 20.6 2.2 17 2.2L6.8 2.2L1.9 7.9L4.3 7.9Q5.6 7.9 5.6 9.15Q5.6 10.4 4.3 10.4L-0.2 10.4L-10.8 22.8Q-11.5 23.6 -12.6 23.6L-13.8 23.6L-7.5 9.4L-6.2 2.2L-15.6 1.6L-20.6 8.3Q-21 8.8 -21.7 8.8L-22.8 8.8L-21 1.1L-24 0L-21 -1.1L-22.8 -8.8L-21.7 -8.8Q-21 -8.8 -20.6 -8.3L-15.6 -1.6L-6.2 -2.2L-7.5 -9.4L-13.8 -23.6L-12.6 -23.6Q-11.5 -23.6 -10.8 -22.8L-0.2 -10.4L4.3 -10.4Q5.6 -10.4 5.6 -9.15Q5.6 -7.9 4.3 -7.9L1.9 -7.9L6.8 -2.2L17 -2.2C20.6 -2.2 23.4 -1.4 24 0Z';

/** The half below the centre line. */
export const PLANE_LOWER_HALF =
  'M24 0C23.4 1.4 20.6 2.2 17 2.2L6.8 2.2L1.9 7.9L4.3 7.9Q5.6 7.9 5.6 9.15Q5.6 10.4 4.3 10.4L-0.2 10.4L-10.8 22.8Q-11.5 23.6 -12.6 23.6L-13.8 23.6L-7.5 9.4L-6.2 2.2L-15.6 1.6L-20.6 8.3Q-21 8.8 -21.7 8.8L-22.8 8.8L-21 1.1L-24 0Z';

/** Plane for use inside an <svg>. */
export default function Plane({ size = 24 }: { size?: number }) {
  return <path d={PLANE_PATH} transform={`scale(${size / 48})`} fill="currentColor" />;
}
