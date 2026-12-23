import * as THREE from 'three';
import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { PLANE_PATH } from '@/components/brand/Plane';
import { byTime, FOCAL, Rgb, SKY, skyColor, sunlight, Stops } from '@/lib/sky';

// Model: "Boeing 787" by Twardun, CC BY 4.0 (credited in the footer).
// https://sketchfab.com/3d-models/boeing-787-da562eeb72dc42b7b6b929ad2708ec4e
const MODEL_URL = '/models/airliner.glb';

/** Share of the plane's own colour that is lost in the air between it and the viewer. */
const HAZE = 0.3;
/** The nose points left and a little towards the viewer. */
const HEADING = -1.2;
const NOSE_UP = -0.035;
/** Tilted as if seen from a little above, so that both wings show. */
const BANK = -0.27;
/** Vapour trail, in plane lengths. */
const TRAIL_LENGTH = 7;
/** Height of the canvas, in plane lengths. */
const STRIP_HEIGHT = 1.8;

const SUNLIGHT: Stops = [[1, 0.84, 0.64], [1, 0.52, 0.26], [0.5, 0.62, 0.95]];

/** Adds light to whatever is behind the canvas, without covering it. */
const ADD_LIGHT = {
  transparent: true,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.ZeroFactor,
  blendDstAlpha: THREE.OneFactor,
} as const;

const color = (rgb: Rgb) => new THREE.Color().setRGB(...rgb, THREE.SRGBColorSpace);

export interface PlaneView {
  /** Size of the whole sky in px. */
  width: number;
  height: number;
  /** Point on the horizon straight ahead, in px from the sky's top left corner. */
  eyeX: number;
  eyeY: number;
  /** Middle of the plane, and its length, in px. */
  x: number;
  y: number;
  length: number;
  /** Time of day (see SkyCanvas), sun direction and a running clock. */
  day: number;
  sun: Rgb;
  seconds: number;
}

export async function loadPlane(): Promise<THREE.Group> {
  const [{ scene }] = await Promise.all([
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(MODEL_URL),
    document.fonts.load('800 100px "Onest Variable"'),
  ]);
  return scene;
}

function canvasTexture(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) paint(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** The windows are the darkest parts of the fuselage texture. Turn them into a light map. */
function cabinLights(map: THREE.Texture) {
  const image = map.image as ImageBitmap;
  const texture = canvasTexture(image.width, image.height, (ctx) => {
    ctx.drawImage(image, 0, 0);
    const pixels = ctx.getImageData(0, 0, image.width, image.height);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const lit = pixels.data[i] < 45 ? 1 : 0;
      pixels.data.set([255 * lit, 214 * lit, 150 * lit], i);
    }
    ctx.putImageData(pixels, 0, 0);
    // The flight deck stays dark
    ctx.fillRect(0.715 * image.width, 0.55 * image.height, 0.025 * image.width, 0.13 * image.height);
  });
  texture.flipY = map.flipY;
  return texture;
}

/** Paints a picture onto one side of a mesh. side: 1 is +x, -1 is -x. */
function decal(mesh: THREE.Mesh, map: THREE.Texture, side: number, y: number, z: number, width: number, height: number) {
  const box = new THREE.Box3().setFromObject(mesh);
  const geometry = new DecalGeometry(
    mesh,
    new THREE.Vector3(side > 0 ? box.max.x : box.min.x, y, z),
    new THREE.Euler(0, (side * Math.PI) / 2, 0),
    new THREE.Vector3(width, height, (box.max.x - box.min.x) * 0.95)
  );
  // Lift the paint off the surface a little, or the two flicker against each other.
  const { position, normal } = geometry.attributes;
  const lift = 0.0025;
  for (let i = 0; i < position.count; i++) {
    position.setXYZ(
      i,
      position.getX(i) + normal.getX(i) * lift,
      position.getY(i) + normal.getY(i) * lift,
      position.getZ(i) + normal.getZ(i) * lift
    );
  }
  const material = new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: 0.6 });
  return new THREE.Mesh(geometry, material);
}

/** Sky as the paint reflects it: bright towards the sun, cool behind the viewer, clouds below. */
function createReflections(renderer: THREE.WebGLRenderer) {
  const uniforms = {
    zenith: { value: new THREE.Color() },
    horizon: { value: new THREE.Color() },
    shade: { value: new THREE.Color() },
    lit: { value: new THREE.Color() },
    sunny: { value: 1 },
  };
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms,
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `
      varying vec3 d;
      uniform vec3 zenith, horizon, shade, lit;
      uniform float sunny;
      void main() {
        vec3 n = normalize(d);
        float ahead = .5 - .5 * n.z;
        vec3 low = mix(mix(shade, horizon, .4), horizon, ahead * ahead);
        vec3 clouds = mix(shade, lit, .18 + .42 * ahead);
        vec3 c = n.y > 0. ? mix(low, zenith, 1. - exp(-n.y * 3.)) : mix(low, clouds, 1. - exp(n.y * 9.));
        c += lit * sunny * 5. * pow(max(dot(n, normalize(vec3(.35, .12, -1.))), 0.), 40.);
        gl_FragColor = vec4(c, 1.);
      }`,
  });
  const geometry = new THREE.SphereGeometry(10, 48, 24);
  const scene = new THREE.Scene().add(new THREE.Mesh(geometry, material));
  const generator = new THREE.PMREMGenerator(renderer);
  let target: THREE.WebGLRenderTarget | undefined;

  return {
    render(day: number) {
      for (const name of ['zenith', 'horizon', 'shade', 'lit'] as const) {
        uniforms[name].value.copy(color(byTime(SKY[name], day)));
      }
      uniforms.sunny.value = sunlight(day);
      target?.dispose();
      target = generator.fromScene(scene);
      return target.texture;
    },
    dispose() {
      target?.dispose();
      generator.dispose();
      geometry.dispose();
      material.dispose();
    },
  };
}

/** Vapour trail of one engine. Lies along -z and always turns its flat side to the viewer. */
function createTrail(engine: THREE.Vector3, span: number) {
  const material = new THREE.ShaderMaterial({
    ...ADD_LIGHT,
    side: THREE.DoubleSide,
    uniforms: {
      engine: { value: engine },
      span: { value: span },
      flow: { value: 0 },
      tint: { value: new THREE.Vector3() },
      strength: { value: 1 },
    },
    vertexShader: `
      uniform vec3 engine;
      uniform float span;
      varying vec2 at;
      void main() {
        at = vec2(uv.x, uv.y * 2. - 1.);
        // The trails of both engines slowly drift together
        vec3 p = vec3(engine.x * mix(1., .5, smoothstep(0., .6, at.x)), engine.y, engine.z - at.x * span);
        vec4 eye = modelViewMatrix * vec4(p, 1.);
        vec3 along = normalize((modelViewMatrix * vec4(0., 0., -1., 0.)).xyz);
        eye.xyz += normalize(cross(along, normalize(eye.xyz))) * at.y * mix(.035, .2, sqrt(at.x));
        gl_Position = projectionMatrix * eye;
      }`,
    fragmentShader: `
      uniform vec3 engine, tint;
      uniform float span, flow, strength;
      varying vec2 at;
      float hash(vec2 p) {
        p = fract(p * vec2(.1031, .1130));
        p += dot(p, p.yx + 33.33);
        return fract((p.x + p.y) * p.x * 43.7);
      }
      float noise(vec2 x) {
        vec2 i = floor(x), f = fract(x);
        f = f * f * (3. - 2. * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      void main() {
        vec2 q = vec2(at.x * span * 2.2 - flow * 2.2, at.y * 1.2 + engine.x * 40.);
        float puffs = .55 * noise(q) + .3 * noise(q * 2.3) + .15 * noise(q * 5.1);
        float across = exp(-2.6 * at.y * at.y / mix(.5, 1.1, puffs)) - .05;
        // Forms a little behind the engine, then thins out
        float along = smoothstep(.01, .06, at.x) * exp(-3.2 * at.x) * (1. - at.x);
        gl_FragColor = vec4(tint, clamp(strength * along * across * (.4 + 1.1 * puffs), 0., 1.));
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 48, 1), material);
  mesh.frustumCulled = false;
  return { mesh, uniforms: material.uniforms };
}

/** Draws the distant airliner into a strip of canvas just tall enough for it. */
export function createPlaneScene(canvas: HTMLCanvasElement, model: THREE.Group) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  // The plane is only some 100px long: always draw it at double size to keep thin parts smooth.
  renderer.setPixelRatio(2);
  renderer.toneMapping = THREE.NeutralToneMapping;

  const scene = new THREE.Scene();
  const haze = new THREE.FogExp2(0xffffff, 0);
  scene.fog = haze;
  const reflections = createReflections(renderer);
  const camera = new THREE.Camera();

  // --- Paint. The nose of the model points along +z, so its left wing is on +x.
  model.updateMatrixWorld(true);
  const parts: Record<string, { mesh: THREE.Mesh; material: THREE.MeshStandardMaterial }> = {};
  model.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    const material = node.material as THREE.MeshStandardMaterial;
    // The tailplane shares the wing paint: keep the first mesh, which is the wing.
    parts[material.name] ??= { mesh: node, material };
  });
  const { fuselage, wings, fin } = parts;
  fuselage.material.roughness = 0.28;
  wings.material.roughness = 0.45;
  wings.material.color.set('#dfe3e8');
  fin.material.color.set('#1c3c6a');
  if (fuselage.material.map) {
    fuselage.material.emissiveMap = cabinLights(fuselage.material.map);
    fuselage.material.emissive.set('#ffffff');
  }
  fin.material.emissive.set('#1c3c6a');

  const bounds = Object.fromEntries(
    Object.entries(parts).map(([name, { mesh }]) => [name, new THREE.Box3().setFromObject(mesh)])
  );
  const whole = new THREE.Box3().setFromObject(model);
  const modelLength = whole.max.z - whole.min.z;

  const airframe = new THREE.Group().add(model);
  const title = canvasTexture(1024, 192, (ctx) => {
    ctx.font = '800 150px "Onest Variable", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#162f54';
    ctx.fillText('QanotSharq', 512, 92);
  });
  const emblems = [1, -1].map((side) => {
    // The emblem flies forwards on both sides of the fin.
    const map = canvasTexture(256, 256, (ctx) => {
      ctx.translate(128, 128);
      ctx.scale(-side * 4.4, 4.4);
      ctx.rotate(-Math.PI / 4);
      ctx.fillStyle = '#ff7f52';
      ctx.fill(new Path2D(PLANE_PATH));
    });
    const { min, max } = bounds.fin;
    const emblem = decal(fin.mesh, map, side, min.y + (max.y - min.y) * 0.58, min.z + (max.z - min.z) * 0.4, 0.17, 0.17);
    emblem.material.emissive.set('#ffffff');
    emblem.material.emissiveMap = map;
    const { min: low, max: high } = bounds.fuselage;
    airframe.add(emblem, decal(fuselage.mesh, title, side, low.y + (high.y - low.y) * 0.8, 0.46, 0.4, 0.075));
    return emblem;
  });

  // --- Lights: port red, starboard green, white flashes on both wing tips, red beacon on top
  const glow = canvasTexture(64, 64, (ctx) => {
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, '#fff');
    gradient.addColorStop(0.15, 'rgb(255 255 255 / 0.7)');
    gradient.addColorStop(0.4, 'rgb(255 255 255 / 0.15)');
    gradient.addColorStop(1, 'rgb(255 255 255 / 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
  });
  const lamp = (tone: string, size: number, x: number, y: number, z: number) => {
    const material = new THREE.SpriteMaterial({ ...ADD_LIGHT, map: glow, color: tone, fog: false, toneMapped: false });
    const sprite = new THREE.Sprite(material);
    sprite.scale.setScalar(size);
    sprite.position.set(x, y, z);
    airframe.add(sprite);
    return material;
  };
  const { min: wingMin, max: wingMax } = bounds.wings;
  const tip = [wingMax.y, wingMin.z + 0.05] as const;
  const steady = [lamp('#ff3524', 0.12, wingMax.x, ...tip), lamp('#25ff86', 0.12, wingMin.x, ...tip)];
  const strobes = [lamp('#ffffff', 0.22, wingMax.x, ...tip), lamp('#ffffff', 0.22, wingMin.x, ...tip)];
  const beacon = lamp('#ff2a1a', 0.2, 0, bounds.fuselage.max.y + 0.01, 0);

  // --- Put the middle of the aircraft at the origin
  const centre = whole.getCenter(new THREE.Vector3());
  airframe.children.forEach((child) => child.position.sub(centre));
  airframe.rotation.set(NOSE_UP, 0, BANK, 'YXZ');

  const { min: engineMin, max: engineMax } = bounds.engines;
  const engineX = engineMax.x - (engineMax.y - engineMin.y) / 2 - centre.x;
  const trails = [1, -1].map((side) =>
    createTrail(
      new THREE.Vector3(side * engineX, (engineMin.y + engineMax.y) / 2 - centre.y + side * engineX * BANK, engineMin.z - centre.z),
      TRAIL_LENGTH * modelLength
    )
  );
  const plane = new THREE.Group().add(airframe, ...trails.map(({ mesh }) => mesh));
  plane.rotation.y = HEADING;
  scene.add(plane);

  const sun = new THREE.DirectionalLight();
  // Behind the plane like the sun in the sky, but higher, so that it catches the wings
  sun.position.set(0.75, 0.6, -0.8);
  scene.add(sun);

  let litFor = -1;
  const setTimeOfDay = (day: number) => {
    if (Math.abs(day - litFor) < 0.01) return;
    litFor = day;
    const night = 1 - sunlight(day);
    scene.environment = reflections.render(day);
    sun.color.copy(color(byTime(SUNLIGHT, day)));
    sun.intensity = 0.25 + 3.4 * sunlight(day);
    fuselage.material.emissiveIntensity = night * 1.2;
    fin.material.emissiveIntensity = night * 0.25;
    emblems.forEach(({ material }) => (material.emissiveIntensity = night * 0.5));
    steady.forEach((material) => (material.opacity = 0.15 + 0.85 * night));
    trails.forEach(({ uniforms }) => {
      uniforms.tint.value.fromArray(byTime(SKY.lit, day));
      uniforms.strength.value = 0.42 - 0.27 * night;
    });
  };

  let size = '';
  return {
    render({ width, height, eyeX, eyeY, x, y, length, day, sun: sunAt, seconds }: PlaneView) {
      const strip = Math.round(length * STRIP_HEIGHT);
      const top = Math.round(y - strip / 2);
      if (size !== `${width}x${strip}`) {
        size = `${width}x${strip}`;
        renderer.setSize(width, strip, false);
        canvas.style.height = `${strip}px`;
      }
      canvas.style.transform = `translateY(${top}px)`;

      // One px on the screen is 1 / focal at a distance of 1.
      const focal = (FOCAL * height) / 2;
      const distance = (modelLength * focal) / length;
      const near = distance * 0.6;
      const edge = near / focal;
      camera.projectionMatrix.makePerspective(
        -eyeX * edge,
        (width - eyeX) * edge,
        (eyeY - top) * edge,
        (eyeY - top - strip) * edge,
        near,
        distance * 6
      );
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      plane.position.set(((x - eyeX) / focal) * distance, ((eyeY - y) / focal) * distance, -distance);

      setTimeOfDay(day);
      const { x: dx, y: dy } = plane.position;
      const reach = Math.hypot(dx, dy, distance);
      haze.color.copy(color(skyColor([dx / reach, dy / reach, distance / reach], sunAt, day)));
      haze.density = Math.sqrt(-Math.log(1 - HAZE)) / distance;

      trails.forEach(({ uniforms }) => (uniforms.flow.value = seconds * 0.9));
      const flash = seconds % 1.3;
      strobes.forEach((material) => (material.opacity = flash < 0.05 || (flash > 0.15 && flash < 0.2) ? 1 : 0));
      beacon.opacity = Math.max(0, Math.sin(seconds * 4.8)) ** 8;
      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((node) => {
        if (node instanceof THREE.Mesh || node instanceof THREE.Sprite) {
          const material = node.material as THREE.MeshStandardMaterial;
          material.map?.dispose();
          material.emissiveMap?.dispose();
          material.dispose();
          node.geometry.dispose();
        }
      });
      reflections.dispose();
      renderer.dispose();
    },
    releaseContext() {
      renderer.forceContextLoss();
    },
  };
}

export type PlaneScene = ReturnType<typeof createPlaneScene>;
