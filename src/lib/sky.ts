/** Colours, sun and lens of the sky, shared by the cloud shader and the 3D plane. */

export type Rgb = [number, number, number];
export type Stops = [dawn: Rgb, dusk: Rgb, night: Rgb];

export const SKY = {
  zenith: [[0.13, 0.3, 0.6], [0.1, 0.13, 0.34], [0.02, 0.04, 0.085]],
  horizon: [[1, 0.74, 0.55], [1, 0.43, 0.24], [0.09, 0.15, 0.28]],
  lit: [[1, 0.9, 0.82], [1, 0.6, 0.44], [0.22, 0.29, 0.44]],
  shade: [[0.42, 0.5, 0.7], [0.24, 0.22, 0.4], [0.027, 0.055, 0.106]],
} satisfies Record<string, Stops>;

/** Distance from the eye to the screen, in half sky heights. */
export const FOCAL = 1.7;

/** Height of the horizon in the visible part of the sky, from its top. */
export const HORIZON = 0.4;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** day: 0 is sunrise, 0.6 sunset, 1 night. */
export function byTime([dawn, dusk, night]: Stops, day: number): Rgb {
  const [from, to, t] = day < 0.6 ? [dawn, dusk, day / 0.6] : [dusk, night, (day - 0.6) / 0.4];
  return [mix(from[0], to[0], t), mix(from[1], to[1], t), mix(from[2], to[2], t)];
}

/** Strength of direct sunlight: 1 until sunset, 0 at night. */
export function sunlight(day: number): number {
  const t = Math.min(1, Math.max(0, (day - 0.6) / 0.4));
  return 1 - t * t * (3 - 2 * t);
}

/** Direction to the sun: x is right, y up, z straight ahead. It stays inside the visible part. */
export function sunDirection(visibleWidth: number, skyHeight: number, day: number): Rgb {
  const x = (0.4 * visibleWidth) / skyHeight / FOCAL;
  const y = mix(0.11, -0.04, Math.min(day / 0.6, 1));
  const length = Math.hypot(x, y, 1);
  return [x / length, y / length, 1 / length];
}

/** Clear sky in a direction. Keep in step with the sky half of the shader in SkyCanvas. */
export function skyColor(direction: Rgb, sun: Rgb, day: number): Rgb {
  const [horizon, zenith, lit] = [SKY.horizon, SKY.zenith, SKY.lit].map((stops) => byTime(stops, day));
  const height = 1 - Math.exp(-Math.max(direction[1], 0) * 5);
  const towardsSun = Math.max(0, direction[0] * sun[0] + direction[1] * sun[1] + direction[2] * sun[2]);
  const glow = sunlight(day) * (0.22 * towardsSun ** 14 + 0.25 * towardsSun ** 260);
  const channel = (i: number) => Math.min(1, mix(horizon[i], zenith[i], height) + lit[i] * glow);
  return [channel(0), channel(1), channel(2)];
}
