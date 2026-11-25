"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";

gsap.registerPlugin(ScrollTrigger);

/**
 * Every phone mockup on the site, as a live 3D device.
 *
 * One geometry serves all of them: `public/models/phone.glb`, exported from
 * the same Blender scene (`scripts/hero-phone.blend.py --bare-screen
 * --export-glb`) with no screen image on it — 161 KB, 8,390 triangles. Each
 * instance hangs its own screenshot on an unlit display, so the
 * screens stay ordinary cached images instead of ten embedded copies of the
 * same phone. The GLB is fetched once per page and shared.
 *
 * glTF carries no area light and the Blender scene is lit by four, so the rig
 * is rebuilt here from the numbers in `build_lights()`, and the world's
 * vertical gradient is rebuilt as an environment map — that gradient is most
 * of what makes the titanium read as metal.
 */

/** place_camera(): 58 mm lens on a vertical-fit 24 mm sensor. */
const CAMERA_FOV = (2 * Math.atan(12 / 58) * 180) / Math.PI;

/**
 * build_lights(): position, rectangle, watts. Blender area power is watts over
 * the whole rectangle and three's RectAreaLight intensity is luminance, so
 * `W / (w * h)` is what carries across and EXPOSURE sets the absolute level.
 * 1.18 was found by measurement: at 1.9 the Key's specular on the frame's left
 * bevel clipped to white and the edge read as a drawn line rather than metal.
 */
const EXPOSURE = 1.18;
const LIGHTS = [
  { pos: [-24, 18, 36], size: [70, 70], watts: 5200 },
  { pos: [32, -4, 14], size: [60, 80], watts: 1500 },
  { pos: [8, 32, -20], size: [40, 60], watts: 2800 },
  { pos: [-14, -30, -28], size: [60, 60], watts: 1800 },
] as const;

const R = Math.PI / 180;

export type DevicePose = {
  readonly y: number;
  readonly x?: number;
  readonly rot: readonly [number, number, number];
  /**
   * Lid angle in radians, for a device that has one. The laptop's GLB is
   * authored with the lid upright, so 0 is open flat against the back,
   * +90 deg is shut and a negative angle leans the screen away from you.
   * Devices with no `Lid` node ignore it.
   */
  readonly lid?: number;
};

/** The two geometries the site ships. One GLB each, fetched once per page. */
export const MODELS = {
  phone: "/models/phone.glb",
  laptop: "/models/laptop.glb",
} as const;

export type DeviceName = keyof typeof MODELS;

/**
 * Entrances. The hero's is the render sequence's choreography, kept beat for
 * beat. Other phones get `settle`, which is deliberately a different gesture:
 * the phone is already there, turned away three-quarters, and swings round to
 * face you as it comes into view. A second full flip on every section would
 * read as a tic. The laptop gets `open`: the hero's rise and turn, plus its lid.
 */
export const ENTRANCES = {
  // Pinned walkthroughs already have a correctly positioned poster. Their
  // live device takes that same pose; only the screen changes as steps pass.
  none: {
    from: { y: 0, rot: [0, 0, 0] },
    to: { y: 0, rot: [0, 0, 0] },
    duration: 0,
    delay: 0,
    ease: "none",
    exit: null,
  },
  flip: {
    from: { y: -1.15, rot: [6 * R, -360 * R, -8 * R] },
    to: { y: 0, rot: [0, 0, 0] },
    // Play as soon as the model is prepared, without another still-image hold.
    duration: 1.8,
    delay: 0,
    ease: "power2.out",
    /** Scroll-scrubbed exit, hero only. */
    exit: { y: -1.45, rot: [-6 * R, 52 * R, 5 * R] },
  },
  settle: {
    from: { y: -0.12, x: 0.06, rot: [2 * R, -38 * R, 3 * R] },
    to: { y: 0, x: 0, rot: [0, 0, 0] },
    duration: 1.5,
    delay: 0.1,
    ease: "power3.out",
    exit: null,
  },
  /**
   * The laptop's entrance, on the professional view. It rises shut from below
   * with the consumer hero's turn, at the same speed, so the two audiences'
   * heroes arrive the same way. The lid is the laptop's own gesture: it opens
   * on its own clock (`lidOpen`) while the body is still on its way up. The
   * poster is hidden until then (see globals.css), as it is for the phone.
   *
   * The body rests at 9 deg of pitch rather than square to the camera: an
   * open laptop seen dead-on shows its deck edge-on, so the keyboard vanishes
   * and the machine reads as a screen on a stick. The resting pose is the
   * same one `hero-laptop.blend.py --export-still` renders for the poster, so
   * the still matches the live model wherever the still is what people see.
   */
  open: {
    from: { y: -1.15, x: 0, rot: [13 * R, -364 * R, -8 * R], lid: 88 * R },
    // The lid rests just off upright, not thrown back: at -20 deg the screen
    // was so foreshortened that the deck became the subject and the workspace
    // — the thing the page is actually selling — was reading edge-on. The
    // body's pitch is what shows the keyboard; the lid's job is to face you.
    to: { y: 0, x: 0, rot: [7 * R, -4 * R, 0], lid: -5 * R },
    // Same rise as the phone's `flip`, so both heroes arrive at one speed.
    duration: 1.8,
    delay: 0,
    ease: "power2.out",
    exit: null,
    lidOpen: { delay: 0.3, duration: 1.5, ease: "power2.inOut" },
  },
} as const;

export type EntranceName = keyof typeof ENTRANCES;

/**
 * The GLB is fetched once per page however many devices are on it, and the
 * fetch is meant to be served by the `<link rel="preload">` in the layout.
 *
 * That only happens if the preload and the request agree on mode and
 * credentials. `FileLoader` builds a `Request` with `credentials:
 * "same-origin"` and the default `cors` mode — which is precisely what
 * `crossorigin="anonymous"` on the link means, since anonymous maps to
 * credentials mode *same-origin*, not omit. So the loader was always right and
 * the first preload attempt, which had no `crossorigin` at all, was the thing
 * that mismatched: Chrome reported "the request credentials mode does not
 * match" and downloaded the model twice. Do not add `crossorigin` on one side
 * without the other.
 */
const sharedModels = new Map<string, Promise<THREE.Group>>();
function loadDevice(url: string): Promise<THREE.Group> {
  let pending = sharedModels.get(url);
  if (!pending) {
    pending = new Promise<THREE.Group>((resolve, reject) => {
      new GLTFLoader().load(url, (gltf) => resolve(gltf.scene), undefined, reject);
    });
    pending.catch(() => sharedModels.delete(url));
    sharedModels.set(url, pending);
  }
  return pending;
}

/**
 * build_world(): a vertical gradient, 0.18 linear below to 0.92 above at
 * strength 0.7. With a transparent film it is only ever seen in reflections,
 * which is the whole reason it exists.
 */
function gradientEnvironment(renderer: THREE.WebGLRenderer) {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const toSrgb = (linear: number) =>
    Math.round(255 * (linear <= 0.0031308 ? linear * 12.92 : 1.055 * Math.pow(linear, 1 / 2.4) - 0.055));
  const lo = toSrgb(0.18 * 0.7);
  const hi = toSrgb(0.92 * 0.7);
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, `rgb(${hi},${hi},${hi + 3})`);
  grad.addColorStop(0.65, `rgb(${lo},${lo},${lo + 2})`);
  grad.addColorStop(1, `rgb(${lo},${lo},${lo + 2})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(texture).texture;
  pmrem.dispose();
  texture.dispose();
  return env;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** The app's own screen backgrounds, which a screen swap fades through. */
const APP_BACKGROUND = { light: "#f7f8fc", dark: "#000e1b" } as const;

/** Where a pointer sits on the display, as fractions of the screenshot. */
export type ScreenPointer = { x: number; y: number; click?: number };

/** A canvas-drawn texture, so the arrow and ring cost no network request. */
function drawnTexture(width: number, height: number, draw: (context: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (context) draw(context);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const ARROW = { width: 120, height: 170, tipX: 14, tipY: 10 };

/**
 * A pointer that lives on the display rather than over the canvas.
 *
 * The display carries a planar UV map with v = 0 at the top of the image, so
 * three of its vertices are enough to turn a point on the screenshot into a
 * point on the glass. The arrow and its click ring are small quads parented
 * to the display mesh: they lean with the lid, turn with the device and sit in
 * front of the screenshot without touching its texture.
 */
function buildPointer(display: THREE.Mesh) {
  const position = display.geometry.getAttribute("position");
  const uv = display.geometry.getAttribute("uv");
  if (!position || !uv) return null;
  let a = 0;
  let b = 0;
  let c = 0;
  for (let index = 0; index < uv.count; index += 1) {
    const u = uv.getX(index);
    const v = uv.getY(index);
    if (u + v < uv.getX(a) + uv.getY(a)) a = index;
    if (u - v > uv.getX(b) - uv.getY(b)) b = index;
    if (v - u > uv.getY(c) - uv.getX(c)) c = index;
  }
  const point = (index: number) => new THREE.Vector3().fromBufferAttribute(position, index);
  const [pa, pb, pc] = [point(a), point(b), point(c)];
  const du = [uv.getX(b) - uv.getX(a), uv.getX(c) - uv.getX(a)];
  const dv = [uv.getY(b) - uv.getY(a), uv.getY(c) - uv.getY(a)];
  const det = du[0] * dv[1] - dv[0] * du[1];
  if (Math.abs(det) < 1e-9) return null;
  const ab = pb.clone().sub(pa);
  const ac = pc.clone().sub(pa);
  // Gradients of position along u and v: the screen's own right and down.
  const alongU = ab.clone().multiplyScalar(dv[1]).sub(ac.clone().multiplyScalar(dv[0])).divideScalar(det);
  const alongV = ac.clone().multiplyScalar(du[0]).sub(ab.clone().multiplyScalar(du[1])).divideScalar(det);
  const origin = pa.clone().sub(alongU.clone().multiplyScalar(uv.getX(a))).sub(alongV.clone().multiplyScalar(uv.getY(a)));
  const right = alongU.clone().normalize();
  const up = alongV.clone().normalize().negate();
  const normal = new THREE.Vector3().crossVectors(right, up).normalize();
  // Lift toward the glass's own front, whichever way the UVs happen to wind.
  const faces = display.geometry.getAttribute("normal");
  if (faces && new THREE.Vector3().fromBufferAttribute(faces, a).dot(normal) < 0) normal.negate();
  const screenHeight = alongV.length();
  const lift = normal.clone().multiplyScalar(screenHeight * 0.004);

  const arrowTexture = drawnTexture(ARROW.width, ARROW.height, (context) => {
    const s = 7.4;
    context.translate(ARROW.tipX, ARROW.tipY);
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(0, 16 * s);
    context.lineTo(4 * s, 12.4 * s);
    context.lineTo(6.9 * s, 18.6 * s);
    context.lineTo(9.4 * s, 17.5 * s);
    context.lineTo(6.6 * s, 11.5 * s);
    context.lineTo(11.6 * s, 11.5 * s);
    context.closePath();
    context.shadowColor = "rgba(0, 0, 0, 0.35)";
    context.shadowBlur = 8;
    context.shadowOffsetY = 3;
    context.fillStyle = "#111318";
    context.fill();
    context.shadowColor = "transparent";
    context.lineJoin = "round";
    context.lineWidth = 7;
    context.strokeStyle = "#ffffff";
    context.stroke();
    context.fill();
  });
  const ringTexture = drawnTexture(128, 128, (context) => {
    context.beginPath();
    context.arc(64, 64, 52, 0, Math.PI * 2);
    context.fillStyle = "rgba(71, 100, 255, 0.18)";
    context.fill();
    context.lineWidth = 8;
    context.strokeStyle = "rgba(71, 100, 255, 0.9)";
    context.stroke();
  });
  const material = (map: THREE.Texture) => new THREE.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    fog: false,
    opacity: 0,
    // Always over the screenshot: the pointer is inside the display, so
    // nothing of the body can be in front of it, and either face may be
    // toward the camera depending on how the UVs wind.
    depthTest: false,
    side: THREE.DoubleSide,
  });
  const arrowGeometry = new THREE.PlaneGeometry(1, 1).translate(0.5 - ARROW.tipX / ARROW.width, -0.5 + ARROW.tipY / ARROW.height, 0);
  const ringGeometry = new THREE.PlaneGeometry(1, 1);
  const arrow = new THREE.Mesh(arrowGeometry, material(arrowTexture));
  const ring = new THREE.Mesh(ringGeometry, material(ringTexture));
  for (const mesh of [ring, arrow]) {
    mesh.matrixAutoUpdate = false;
    mesh.renderOrder = 10;
    display.add(mesh);
  }
  arrow.renderOrder = 11;

  /** x, y on the screenshot; press shrinks the arrow; ring grows from 0 to 1. */
  const state = { x: 0.5, y: 0.5, press: 0, ring: 0, shown: 0 };
  // Far larger than a real cursor on that screen: the laptop is drawn a few
  // hundred pixels tall, and a true-to-scale arrow would be a speck.
  const arrowHeight = screenHeight * 0.052;
  const arrowWidth = arrowHeight * (ARROW.width / ARROW.height);
  const ringSize = screenHeight * 0.087;
  const apply = () => {
    const tip = origin.clone()
      .add(alongU.clone().multiplyScalar(state.x))
      .add(alongV.clone().multiplyScalar(state.y))
      .add(lift);
    const scale = 1 - state.press * 0.14;
    arrow.matrix.makeBasis(
      right.clone().multiplyScalar(arrowWidth * scale),
      up.clone().multiplyScalar(arrowHeight * scale),
      normal,
    ).setPosition(tip);
    const grow = ringSize * (0.35 + state.ring * 0.65);
    ring.matrix.makeBasis(right.clone().multiplyScalar(grow), up.clone().multiplyScalar(grow), normal).setPosition(tip);
    (arrow.material as THREE.MeshBasicMaterial).opacity = state.shown;
    (ring.material as THREE.MeshBasicMaterial).opacity = state.shown * (state.ring > 0 ? 1 - state.ring : 0);
    arrow.matrixWorldNeedsUpdate = true;
    ring.matrixWorldNeedsUpdate = true;
  };
  apply();
  return {
    state,
    apply,
    owned: [arrowTexture, ringTexture, arrowGeometry, ringGeometry, arrow.material as THREE.Material, ring.material as THREE.Material],
  };
}

export default function DeviceModel({
  screen,
  device = "phone",
  entrance = "settle",
  fill = 0.9,
  fitBy = "height",
  envIntensity = 1,
  parallax = 0.06,
  tilt = 12,
  scrollScope,
  pointer,
  onPrepared,
  onReady,
  className = "",
}: {
  /** Screenshot to hang on the display. */
  screen: string;
  /**
   * A cursor drawn on the display. Moving it glides there; raising `click`
   * presses once it arrives. It appears when the entrance settles and is
   * absent when unset.
   */
  pointer?: ScreenPointer | null;
  /** Which geometry to load. `laptop` is the only one with a hinge. */
  device?: DeviceName;
  entrance?: EntranceName;
  /** Fraction of the fitted dimension the device fills at rest. */
  fill?: number;
  /**
   * Which of the device's dimensions the camera frames. A phone is taller
   * than it is wide and fits on height; a laptop fits on width, or the open
   * lid pushes it off both sides of the canvas.
   */
  fitBy?: "height" | "width";
  /**
   * How much of the studio's environment reflection the body keeps.
   *
   * The rig has four area lights and an environment gradient, and three's
   * `RectAreaLight` casts no shadows — so a large flat upward-facing surface
   * takes the whole bright top of that gradient with nothing occluding it.
   * On a phone that is fine; a laptop's deck is four times the area and comes
   * out looking like unlit grey clay, brighter than the screen it exists to
   * frame. Damping the environment leaves the area lights' speculars doing
   * the shaping, which is what gives the metal its edges back. The display is
   * never touched: it is unlit and owns its own brightness.
   */
  envIntensity?: number;
  /**
   * Scroll parallax, as a fraction of the device's own height. The device
   * drifts up as its slot crosses the viewport, so it travels against the
   * copy beside it instead of moving with it. 0 turns it off; the hero sets
   * it off because its scrubbed exit already owns the scroll.
   */
  parallax?: number;
  /**
   * Pointer parallax, in degrees of yaw at the edge of the viewport (pitch is
   * two thirds of it). The device turns to follow the cursor, which is the
   * thing a real object on a page does and a flat screenshot cannot. It also
   * slides a little with the turn — rotation alone reads as a hinge, and the
   * small sideways travel is what makes it read as the object leaning. 0 off.
   */
  tilt?: number;
  /** CSS selector whose scroll drives the exit; only `flip` has one. */
  scrollScope?: string;
  /** Assets are prepared even if an offscreen entrance is waiting to play. */
  onPrepared?: () => void;
  onReady?: (ready: boolean) => void;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  /**
   * Swapping the screen must not rebuild the renderer: How-it-works and the
   * feature slideshows change screens as you scroll, and tearing down a WebGL
   * context to change a texture would flash and leak contexts. The effect
   * publishes a swap function here and a second effect calls it.
   */
  const swapRef = useRef<((src: string) => void) | null>(null);
  const screenRef = useRef(screen);
  screenRef.current = screen;
  /** Same pattern as the swap: the scene publishes a mover, an effect calls it. */
  const pointerMoveRef = useRef<((next: ScreenPointer | null) => void) | null>(null);
  const pointerRef = useRef(pointer);
  pointerRef.current = pointer;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let contextLost = false;
    host.dataset.devicePhase = "preparing";

    /** The server-rendered poster remains visible if the live model fails. */
    const fallback = () => {
      if (!disposed) onReady?.(false);
    };

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      fallback();
      return;
    }
    if (!renderer.getContext()) {
      fallback();
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // The render used Blender's Standard view transform, not AgX, so the
    // screenshot's colours survive untouched. NoToneMapping is that.
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.environment = gradientEnvironment(renderer);

    RectAreaLightUniformsLib.init();
    for (const spec of LIGHTS) {
      const [w, h] = spec.size;
      const light = new THREE.RectAreaLight(0xffffff, (spec.watts / (w * h)) * EXPOSURE, w, h);
      light.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      light.lookAt(0, 0, 0);
      scene.add(light);
    }

    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 1, 400);
    const deviceGroup = new THREE.Group();
    scene.add(deviceGroup);

    const config = ENTRANCES[entrance];
    const lidOpen = "lidOpen" in config ? config.lidOpen : null;
    /** `lid` only diverges from `t` for an entrance with its own lid timing. */
    const intro = { t: reduced || entrance === "none" ? 1 : 0, lid: reduced || entrance === "none" ? 1 : 0 };
    let exitProgress = 0;
    let visible = false;
    let canStart = false;
    /** Pose units: poses are fractions of the device's own height. */
    let height = 15.7;
    /** The dimension the camera frames, which is not always that height. */
    let fitSpan = 15.7;
    let needsRender = true;
    const owned: Array<{ dispose: () => void }> = [];

    /**
     * Fitting on width has to run on every resize, not once on load: the
     * distance that keeps a given width in frame depends on the canvas
     * aspect, so a phone rotating to landscape would otherwise crop the
     * laptop rather than reframe it.
     */
    const fitCamera = () => {
      const half = Math.tan((CAMERA_FOV / 2) * R);
      const denominator = fitBy === "width" ? half * Math.max(camera.aspect, 0.01) : half;
      camera.position.z = fitSpan / 2 / (denominator * fill);
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return;
      // Recheck on zoom and display changes; a canvas created at 1x must not
      // stay at 1x after moving to a Retina display. Bound the device buffer
      // independently of its fixed CSS slot. Rendered 1.5x over the display
      // and scaled down by the browser: at exactly 1x the screenshot's UI text
      // lands on a mip between levels and reads soft.
      renderer.setPixelRatio(Math.min(Math.max((window.devicePixelRatio || 1) * 1.5, 1.5), 3));
      renderer.setSize(rect.width, rect.height, false);
      camera.aspect = rect.width / rect.height;
      fitCamera();
      camera.updateProjectionMatrix();
      needsRender = true;
    };

    /**
     * Pose and parallax are kept apart: the entrance writes `poseY` once per
     * frame of its tween, the scroll writes `driftY` whenever the page moves,
     * and both are summed when the device is placed. Folding them together
     * would make one overwrite the other.
     */
    let poseY = 0;
    let poseX = 0;
    let driftY = 0;
    /** The laptop's hinge, if this device has one. */
    let lidNode: THREE.Object3D | null = null;
    const poseRot: [number, number, number] = [0, 0, 0];
    /** Where the pointer wants the device to look, and where it is now. */
    let aimYaw = 0;
    let aimPitch = 0;
    let yaw = 0;
    let pitch = 0;
    /**
     * How far the device slides with its turn, as a fraction of its height per
     * radian of yaw. Small: the turn does the work, this only stops it
     * reading as a hinge.
     */
    const SLIDE = 0.22;
    const place = () => {
      deviceGroup.position.y = (poseY + driftY - pitch * SLIDE * 0.6) * height;
      deviceGroup.position.x = (poseX + yaw * SLIDE) * height;
      deviceGroup.rotation.set(poseRot[0] + pitch, poseRot[1] + yaw, poseRot[2]);
      needsRender = true;
    };

    /** Poses are in units of the device's own height, so `fill` can change freely. */
    const setPose = (from: DevicePose, to: DevicePose, t: number, lidT = t) => {
      poseY = lerp(from.y, to.y, t);
      poseX = lerp(from.x ?? 0, to.x ?? 0, t);
      poseRot[0] = lerp(from.rot[0], to.rot[0], t);
      poseRot[1] = lerp(from.rot[1], to.rot[1], t);
      poseRot[2] = lerp(from.rot[2], to.rot[2], t);
      if (lidNode) lidNode.rotation.x = lerp(from.lid ?? 0, to.lid ?? 0, lidT);
      place();
    };

    // The entrance approaches the current scroll pose, not a separate fixed
    // resting pose. Scroll updates during the turn are retained and blended
    // throughout, so finishing the turn never waits for another input to snap
    // the phone to its exit position.
    const applyPose = () => {
      const rest: DevicePose = config.to;
      const exit: DevicePose | null = config.exit;
      const p = reduced ? 0 : Math.max(0, Math.min(1, (exitProgress - 0.15) / 0.85));
      const target: DevicePose = exit && scrollScope ? {
        y: lerp(rest.y, exit.y, p),
        x: lerp(rest.x ?? 0, exit.x ?? 0, p),
        rot: [
          lerp(rest.rot[0], exit.rot[0], p),
          lerp(rest.rot[1], exit.rot[1], p),
          lerp(rest.rot[2], exit.rot[2], p),
        ],
      } : rest;
      setPose(config.from, target, intro.t, lidOpen ? intro.lid : intro.t);
    };

    /**
     * Pointer parallax. The aim is taken from the cursor's position across the
     * whole viewport rather than across the device's own box: tracking the box
     * makes the device snap as the cursor crosses its edge, and tracking the
     * viewport means it is already turned toward you before you arrive. Eased
     * toward, never set directly, so a flick of the mouse does not jerk it.
     */
    const onPointer = (event: PointerEvent) => {
      if (!tilt || !visible || document.hidden) return;
      const nx = (event.clientX / (window.innerWidth || 1)) * 2 - 1;
      const ny = (event.clientY / (window.innerHeight || 1)) * 2 - 1;
      aimYaw = nx * tilt * R;
      aimPitch = -ny * tilt * 0.66 * R;
    };
    const onPointerLeave = () => {
      aimYaw = 0;
      aimPitch = 0;
    };

    /**
     * Parallax. `p` runs -1 to 1 as the slot crosses the viewport, so the
     * drift is symmetric about the moment the device is centred and there is
     * no jump when it enters. It is applied in the device's own units, which
     * keeps the effect the same size on every mockup regardless of how big
     * that mockup is drawn.
     */
    const onScroll = () => {
      if (!parallax || reduced) return;
      const rect = host.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const centre = rect.top + rect.height / 2;
      const p = Math.max(-1, Math.min(1, (vh / 2 - centre) / (vh / 2 + rect.height / 2)));
      driftY = p * parallax;
      place();
    };

    const renderFrame = () => {
      renderer.render(scene, camera);
      needsRender = false;
    };
    // Run after GSAP updates the pose, on the same clock as the entrance.
    // Pointer events only change the aim; they never start the render loop.
    const tick = () => {
      if (disposed || contextLost || !visible || document.hidden) return;
      // Some display/zoom changes update DPR without a CSS resize event.
      if (renderer.getPixelRatio() !== Math.min(window.devicePixelRatio || 1, 3)) resize();
      // Ease the pointer tilt here rather than in the pointer handler, so the
      // device keeps turning after the cursor stops instead of snapping to
      // wherever it was last seen.
      const dy = aimYaw - yaw;
      const dp = aimPitch - pitch;
      if (Math.abs(dy) > 0.0002 || Math.abs(dp) > 0.0002) {
        yaw += dy * 0.11;
        pitch += dp * 0.11;
        place();
      }
      if (needsRender) renderFrame();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(host);
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    if (tilt && !reduced && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("pointerleave", onPointerLeave);
    }

    let introTween: gsap.core.Animation | undefined;
    let trigger: ScrollTrigger | undefined;
    let startEntrance: (() => void) | undefined;
    let showPointer = () => {};
    let pointerState: object | null = null;

    const updateVisibility = () => {
      if (!visible || document.hidden) {
        introTween?.pause();
        return;
      }
      if (introTween) introTween.resume();
      else if (canStart) startEntrance?.();
      needsRender = true;
    };
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      canStart = entrance === "flip" || entrance === "open" || entry.intersectionRatio >= 0.3;
      updateVisibility();
    }, { threshold: [0, 0.3] });
    visibilityObserver.observe(host);
    document.addEventListener("visibilitychange", updateVisibility);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      introTween?.pause();
      fallback();
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);

    const initialScreen = screenRef.current;
    Promise.all([
      loadDevice(MODELS[device]),
      new Promise<THREE.Texture>((resolve, reject) =>
        new THREE.TextureLoader().load(initialScreen, resolve, undefined, reject),
      ),
    ])
      .then(([template, texture]) => {
        if (disposed) {
          texture.dispose();
          return;
        }
        // glTF UVs put v = 0 at the top of the image, which is why GLTFLoader
        // turns flipY off for its own textures; a runtime one has to match.
        texture.flipY = false;
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        owned.push(texture);

        let display: THREE.MeshBasicMaterial | null = null;
        let displayMesh: THREE.Mesh | null = null;
        const model = template.clone(true);
        model.traverse((node) => {
          if (!(node instanceof THREE.Mesh)) return;
          // An emissive Standard material still reflects the studio lights,
          // lifting blacks and washing out the screenshot. Only the body is
          // lit; the display reproduces its sRGB pixels without reflections.
          if (node.material instanceof THREE.MeshStandardMaterial && node.material.name === "Display") {
            const material = new THREE.MeshBasicMaterial({
              name: "Display",
              map: texture,
              toneMapped: false,
              fog: false,
            });
            // UI lettering softens when trilinear filtering blends in the
            // next smaller mip. A half-level bias retains the finer detail
            // while keeping mipmaps and anisotropic filtering for the turn.
            // The screen swap fades toward the app's own background rather
            // than dimming, so a light screen passes through white, not black.
            material.userData.dip = { amount: { value: 0 }, color: { value: new THREE.Color(APP_BACKGROUND.light) } };
            material.onBeforeCompile = (shader) => {
              shader.uniforms.uDipAmount = material.userData.dip.amount;
              shader.uniforms.uDipColor = material.userData.dip.color;
              shader.fragmentShader = "uniform float uDipAmount;\nuniform vec3 uDipColor;\n" + shader.fragmentShader.replace(
                "#include <map_fragment>",
                THREE.ShaderChunk.map_fragment.replace(
                  "texture2D( map, vMapUv )",
                  "texture2D( map, vMapUv, -0.5 )",
                ) + "\ndiffuseColor.rgb = mix( diffuseColor.rgb, uDipColor, uDipAmount );",
              );
            };
            node.material = material;
            display = material;
            displayMesh = node;
            owned.push(material);
            return;
          }
          if (
            envIntensity !== 1 &&
            node.material instanceof THREE.MeshStandardMaterial
          ) {
            // Cloned per instance: the template's materials are shared with
            // every other device on the page.
            const material = node.material.clone();
            material.envMapIntensity = envIntensity;
            material.needsUpdate = true;
            node.material = material;
            owned.push(material);
          }
        });
        lidNode = model.getObjectByName("Lid") ?? null;
        deviceGroup.add(model);

        /**
         * Swap the screen with a dip rather than a cut. The display is the
         * unlit surface, so dimming it and bringing it back reads as
         * the screen itself changing — which is the one transition a phone can
         * honestly make. A true crossfade would need two display quads or a
         * custom shader for a 0.4 s moment.
         */
        const material = display as THREE.MeshBasicMaterial | null;
        if (material) {
          let pending: THREE.Texture | null = null;
          let screenVersion = 0;
          // A device that cycles screens (the professional hero) comes back to
          // the same few images forever. Keep one texture per source so a
          // cycle reuses GPU memory instead of uploading a new copy each turn.
          const textures = new Map<string, THREE.Texture>([[initialScreen, texture]]);
          const dip = material.userData.dip as { amount: { value: number }; color: { value: THREE.Color } };
          const show = (next: THREE.Texture) => {
            pending = next;
            gsap.killTweensOf(dip.amount);
            if (reduced) {
              // No dip under reduced motion; every texture this instance
              // loaded is in `owned` and disposed together at teardown.
              material.map = pending;
              dip.amount.value = 0;
              material.needsUpdate = true;
              pending = null;
              needsRender = true;
              return;
            }
            dip.color.value.set(document.documentElement.dataset.surface === "dark" ? APP_BACKGROUND.dark : APP_BACKGROUND.light);
            gsap.to(dip.amount, {
              value: 1,
              duration: 0.18,
              ease: "power2.in",
              onUpdate: () => {
                needsRender = true;
              },
              onComplete: () => {
                if (disposed || !pending) return;
                material.map = pending;
                material.needsUpdate = true;
                pending = null;
                gsap.to(dip.amount, {
                  value: 0,
                  duration: 0.28,
                  ease: "power2.out",
                  onUpdate: () => {
                    needsRender = true;
                  },
                });
              },
            });
          };
          swapRef.current = (src: string) => {
            const version = ++screenVersion;
            const cached = textures.get(src);
            if (cached) {
              show(cached);
              return;
            }
            new THREE.TextureLoader().load(src, (next) => {
              if (disposed) {
                next.dispose();
                return;
              }
              next.flipY = false;
              next.colorSpace = THREE.SRGBColorSpace;
              next.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
              textures.set(src, next);
              owned.push(next);
              if (version === screenVersion) show(next);
            });
          };
        }

        // Measured at the authored pose, before the entrance moves anything:
        // for the laptop that is the lid upright, which is a stable box to
        // frame against however far the lid happens to be open.
        const box = new THREE.Box3().setFromObject(model);
        height = box.max.y - box.min.y;
        fitSpan = fitBy === "width" ? box.max.x - box.min.x : height;

        // Built after measuring so the cursor never widens the framing box.
        const pointerMesh = displayMesh as THREE.Mesh | null;
        const cursor = pointerMesh ? buildPointer(pointerMesh) : null;
        if (cursor) {
          owned.push(...cursor.owned);
          pointerState = cursor.state;
          const redraw = () => {
            cursor.apply();
            needsRender = true;
          };
          let clicks = pointerRef.current?.click ?? 0;
          let placed = false;
          showPointer = () => {
            if (!pointerRef.current) return;
            gsap.to(cursor.state, { shown: 1, duration: 0.35, ease: "power1.out", onUpdate: redraw });
          };
          pointerMoveRef.current = (next) => {
            gsap.killTweensOf(cursor.state, "x,y,press,ring");
            if (!next) {
              gsap.to(cursor.state, { shown: 0, duration: 0.25, onUpdate: redraw });
              return;
            }
            const press = (next.click ?? 0) !== clicks;
            clicks = next.click ?? 0;
            if (!placed || reduced) {
              placed = true;
              cursor.state.x = next.x;
              cursor.state.y = next.y;
              redraw();
              if (host.dataset.devicePhase === "settled") showPointer();
              return;
            }
            if (cursor.state.shown === 0 && host.dataset.devicePhase === "settled") showPointer();
            const timeline = gsap.timeline();
            timeline.to(cursor.state, { x: next.x, y: next.y, duration: 0.65, ease: "power2.inOut", onUpdate: redraw });
            if (press) {
              timeline.to(cursor.state, { press: 1, duration: 0.09, ease: "power1.in", onUpdate: redraw });
              timeline.set(cursor.state, { ring: 0.001 });
              timeline.to(cursor.state, { press: 0, duration: 0.16, ease: "power1.out", onUpdate: redraw });
              timeline.to(cursor.state, { ring: 1, duration: 0.45, ease: "power2.out", onUpdate: redraw }, "<-0.12");
              timeline.set(cursor.state, { ring: 0 });
            }
          };
          if (pointerRef.current) pointerMoveRef.current(pointerRef.current);
        }

        resize();
        // Prepare shaders, geometry and textures while the poster still owns
        // the visible layer. Starting below the canvas skipped this work until
        // the phone entered view, stalling the first frames of the animation.
        setPose(config.to, config.to, 0);
        renderer.compile(scene, camera);
        renderFrame();

        // Reset to the opening pose before revealing the live layer so the
        // preparation frame can never flash ahead of the entrance.
        applyPose();
        onScroll();
        renderFrame();
        gsap.ticker.add(tick);
        onPrepared?.();
        if (screenRef.current !== initialScreen) swapRef.current?.(screenRef.current);

        if (reduced || entrance === "none") {
          host.dataset.devicePhase = "settled";
          onReady?.(true);
          showPointer();
          return;
        }

        let revealed = false;
        const reveal = () => {
          if (revealed || disposed) return;
          revealed = true;
          onReady?.(true);
        };

        startEntrance = () => {
          if (disposed || introTween) return;
          const timeline = gsap.timeline({
            delay: config.delay,
            onStart: () => {
              host.dataset.devicePhase = "entering";
              reveal();
            },
            onUpdate: applyPose,
            onComplete: () => {
              applyPose();
              host.dataset.devicePhase = "settled";
              reveal();
              showPointer();
            },
          });
          timeline.to(intro, { t: 1, duration: config.duration, ease: config.ease }, 0);
          if (lidOpen) timeline.to(intro, { lid: 1, duration: lidOpen.duration, ease: lidOpen.ease }, lidOpen.delay);
          introTween = timeline;
        };

        if (config.exit && scrollScope) {
          trigger = ScrollTrigger.create({
            trigger: scrollScope,
            start: "top top",
            end: "bottom 20%",
            onUpdate: (self) => {
              exitProgress = self.progress;
              applyPose();
            },
          });
          exitProgress = trigger.progress;
          applyPose();
        }
        // Load and restored-scroll entry use the same path as returning to a
        // visible tab. Playback never needs a pointer or scroll event to start.
        updateVisibility();
      })
      .catch(fallback);

    return () => {
      disposed = true;
      swapRef.current = null;
      pointerMoveRef.current = null;
      if (pointerState) gsap.killTweensOf(pointerState);
      gsap.ticker.remove(tick);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      visibilityObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", updateVisibility);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      introTween?.kill();
      trigger?.kill();
      // Only this instance's own texture and material; the geometry and the
      // template's materials are shared and outlive it.
      for (const item of owned) {
        if (item instanceof THREE.MeshBasicMaterial) gsap.killTweensOf(item.color);
        item.dispose();
      }
      scene.environment?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
    // `screen` is deliberately not a dependency: it is read through a ref and
    // changes are handled by the swap below, without a rebuild.
  }, [device, entrance, fill, fitBy, envIntensity, parallax, tilt, scrollScope, onPrepared, onReady]);

  useEffect(() => {
    swapRef.current?.(screen);
  }, [screen]);

  useEffect(() => {
    pointerMoveRef.current?.(pointer ?? null);
  }, [pointer]);

  return <div ref={hostRef} aria-hidden="true" className={className} />;
}
