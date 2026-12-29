import * as THREE from "three";
import { MuscleHighlight } from "./threePoses";

/**
 * Shared sculptural ZBrush clay micro-striation PBR texture pair
 * (applied across individual 3D muscle bellies for ultra-crisp fiber relief).
 */
interface ClayMicroTextures {
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

function createClayMicroTextures(maxAnisotropy: number): ClayMicroTextures {
  const w = 256;
  const h = 256;

  // Height canvas: parallel organic muscle-fiber ridges running along V (origin -> insertion)
  const hc = document.createElement("canvas");
  hc.width = w;
  hc.height = h;
  const hctx = hc.getContext("2d")!;
  const hImg = hctx.createImageData(w, h);
  const hd = hImg.data;

  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const i = (y * w + x) * 4;
      // Layered organic fiber wave along circumference u, tapering slightly at tendon ends
      const env = Math.sin(Math.min(1, Math.max(0, v)) * Math.PI);
      const fiberA = Math.sin(u * Math.PI * 2 * 18 + Math.sin(v * Math.PI * 2) * 0.45);
      const fiberB = Math.sin(u * Math.PI * 2 * 38 + Math.cos(v * Math.PI * 4) * 0.3) * 0.4;
      const micro = Math.sin(u * Math.PI * 2 * 72 + v * 12.0) * 0.14;
      const val = Math.max(0, Math.min(255, Math.round(128 + (fiberA * 56 + fiberB * 38 + micro * 28) * (0.45 + 0.55 * env))));
      hd[i] = val;
      hd[i + 1] = val;
      hd[i + 2] = val;
      hd[i + 3] = 255;
    }
  }
  hctx.putImageData(hImg, 0, 0);

  const nc = document.createElement("canvas");
  nc.width = w;
  nc.height = h;
  const nctx = nc.getContext("2d")!;
  const nImg = nctx.createImageData(w, h);
  const nd = nImg.data;

  const rc = document.createElement("canvas");
  rc.width = w;
  rc.height = h;
  const rctx = rc.getContext("2d")!;
  const rImg = rctx.createImageData(w, h);
  const rd = rImg.data;

  const sample = (x: number, y: number) => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return hd[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const val = hd[i] / 255;
      // Satin crests (0.28) vs matte inter-fiber grooves (0.68)
      const rgh = Math.round((0.68 - val * 0.38) * 255);
      rd[i] = rgh;
      rd[i + 1] = rgh;
      rd[i + 2] = rgh;
      rd[i + 3] = 255;

      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);
      const dX = (tr + 2 * r + br - (tl + 2 * l + bl)) * 2.8;
      const dY = (bl + 2 * b + br - (tl + 2 * t + tr)) * 1.6;
      const nx = -dX;
      const ny = dY;
      const nz = 1.0;
      const inv = 1 / Math.hypot(nx, ny, nz);
      nd[i] = Math.round((nx * inv * 0.5 + 0.5) * 255);
      nd[i + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
      nd[i + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
      nd[i + 3] = 255;
    }
  }
  nctx.putImageData(nImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);

  const normalMap = new THREE.CanvasTexture(nc);
  normalMap.colorSpace = THREE.NoColorSpace;
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(rc);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = maxAnisotropy;

  return { normalMap, roughnessMap };
}

interface BellyOptions {
  /** Control points in parent-local space from origin tendon to insertion tendon */
  points: [number, number, number][];
  /** Peak cross-sectional width (along tangent-normal A) */
  rx: number;
  /** Peak cross-sectional depth (along tangent-normal B) */
  rz: number;
  /** Normalized peak position along length [0.2 .. 0.8] */
  peakT?: number;
  /** Tendon pinch tightness at start/end */
  endTaper?: number;
  /** Flatten cross-section factor (0 = round, 0.5 = sculpted flat slab) */
  flatten?: number;
  /** Optional reference up-axis to lock cross-section orientation without twisting */
  refAxis?: [number, number, number];
  /** Optional real 3D geometric fiber-fluting ridges on the muscle surface */
  fluteCount?: number;
  fluteAmp?: number;
  /** Cross-sectional asymmetry (-0.5..0.5) shifting belly outward along B */
  domeBias?: number;
  /** Segment fidelity */
  segsU?: number;
  segsV?: number;
  /** AO brightness boost on crests (default 0.94) */
  crestShade?: number;
}

/**
 * Generates a REAL sculpted 3D organic spindle/slab muscle belly with:
 * - Curved anatomical origin-to-insertion sweep
 * - Smooth tendon tapering at both anchors (never sharp cuts!)
 * - Actual 3D vertex-displaced muscle fiber fluting (casts real light/shadow!)
 * - Baked vertex ambient occlusion (deep pewter crevices -> luminous silver belly crests!)
 */
function buildMuscleBellyGeo(opts: BellyOptions): THREE.BufferGeometry {
  const {
    points,
    rx,
    rz,
    peakT = 0.48,
    endTaper = 0.24,
    flatten = 0.0,
    refAxis = [0, 0, 1],
    fluteCount = 7,
    fluteAmp = 0.06,
    domeBias = 0.14,
    segsU = 22,
    segsV = 18,
    crestShade = 0.92,
  } = opts;

  const curvePts = points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
  const curve = new THREE.CatmullRomCurve3(curvePts);
  const ref = new THREE.Vector3(refAxis[0], refAxis[1], refAxis[2]).normalize();

  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const tangent = new THREE.Vector3();
  const axisA = new THREE.Vector3();
  const axisB = new THREE.Vector3();
  const center = new THREE.Vector3();

  for (let iv = 0; iv <= segsV; iv++) {
    const v = iv / segsV;
    curve.getPointAt(v, center);
    curve.getTangentAt(v, tangent).normalize();

    // Build twist-free anatomical frame
    axisA.crossVectors(tangent, ref);
    if (axisA.lengthSq() < 0.001) {
      axisA.crossVectors(tangent, new THREE.Vector3(1, 0, 0));
    }
    axisA.normalize();
    axisB.crossVectors(axisA, tangent).normalize();

    // Organic muscle belly envelope: thick asymmetric belly tapering gracefully to sleek tendons
    const vSkew =
      v < peakT
        ? (v / Math.max(0.05, peakT)) * 0.5
        : 0.5 + ((v - peakT) / Math.max(0.05, 1 - peakT)) * 0.5;
    const bell = Math.pow(Math.max(0, Math.sin(vSkew * Math.PI)), 0.72);
    const scale = endTaper * 0.42 + (1 - endTaper * 0.42) * bell;
    // Slight smooth rounded dome pinch right at the extreme tendon tips
    const capPinch = v === 0 || v === 1 ? 0.08 : Math.min(1, Math.sin(v * Math.PI) * 5.2);

    for (let iu = 0; iu <= segsU; iu++) {
      const u = iu / segsU;
      const th = u * Math.PI * 2;
      const c = Math.cos(th);
      const s = Math.sin(th);

      // Subtle superellipse squaring when flatten > 0 (creates sculpted muscular slab facets!)
      const sq = flatten;
      const cx = Math.sign(c) * Math.pow(Math.abs(c), 1 - sq * 0.35);
      const sz = Math.sign(s) * Math.pow(Math.abs(s), 1 - sq * 0.35);

      // Real 3D geometric muscle-fiber fluting along belly
      const outerSide = Math.max(0, s);
      const fluteWave =
        fluteCount > 0
          ? 1 + Math.sin(th * fluteCount) * fluteAmp * bell * (0.45 + 0.55 * outerSide)
          : 1;

      const lx = cx * rx * scale * capPinch * fluteWave;
      const lz = (sz + domeBias * Math.abs(s) * bell) * rz * scale * capPinch * fluteWave;

      const px = center.x + axisA.x * lx + axisB.x * lz;
      const py = center.y + axisA.y * lx + axisB.y * lz;
      const pz = center.z + axisA.z * lx + axisB.z * lz;

      positions.push(px, py, pz);
      uvs.push(u, v);

      // Baked vertex AO: deep dark slate inside attachment tendons & rear seat, luminous silver on exposed belly crest!
      const fluteAo = fluteCount > 0 ? Math.sin(th * fluteCount) * 0.075 * bell : 0;
      const exposure = 0.24 + 0.76 * bell * (0.38 + 0.62 * (0.5 + 0.5 * s));
      const shade = Math.max(0.16, Math.min(1.0, exposure * crestShade + fluteAo));
      colors.push(shade * 0.96, shade * 0.98, shade * 1.02);
    }
  }

  const row = segsU + 1;
  for (let iv = 0; iv < segsV; iv++) {
    for (let iu = 0; iu < segsU; iu++) {
      const a = iv * row + iu;
      const b = a + 1;
      const c = (iv + 1) * row + iu;
      const d = c + 1;
      // Outward CCW winding: (d-a) x (b-a) = outward normal!
      indices.push(a, d, b);
      indices.push(a, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  // Average normals cleanly across UV seam
  const normAttr = geo.getAttribute("normal") as THREE.BufferAttribute;
  for (let iv = 0; iv <= segsV; iv++) {
    const i0 = iv * row;
    const i1 = iv * row + segsU;
    const nx = normAttr.getX(i0) + normAttr.getX(i1);
    const ny = normAttr.getY(i0) + normAttr.getY(i1);
    const nz = normAttr.getZ(i0) + normAttr.getZ(i1);
    const len = Math.hypot(nx, ny, nz) || 1;
    normAttr.setXYZ(i0, nx / len, ny / len, nz / len);
    normAttr.setXYZ(i1, nx / len, ny / len, nz / len);
  }
  normAttr.needsUpdate = true;

  return geo;
}

/**
 * Generates an anatomically sculpted organic core mesh (smooth inner fascia under-volume
 * painted darker slate so spaces between real muscle bellies read as razor-deep dark shadows!).
 */
function buildFasciaCoreGeo(
  rings: number,
  segs: number,
  evalPt: (v: number, theta: number) => [number, number, number],
  baseShade = 0.24
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= rings; iy++) {
    const v = iy / rings;
    for (let ix = 0; ix <= segs; ix++) {
      const u = ix / segs;
      const th = u * Math.PI * 2;
      const [x, y, z] = evalPt(v, th);
      positions.push(x, y, z);
      uvs.push(u, v);
      colors.push(baseShade * 0.94, baseShade * 0.96, baseShade * 1.02);
    }
  }

  const row = segs + 1;
  for (let iy = 0; iy < rings; iy++) {
    for (let ix = 0; ix < segs; ix++) {
      const a = iy * row + ix;
      const b = a + 1;
      const c = (iy + 1) * row + ix;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

const gauss = (x: number, mu: number, s: number) => Math.exp(-Math.pow((x - mu) / s, 2));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};
const dome = (v: number, w = 0.14) => {
  if (v < w) return Math.max(0.08, Math.sin((v / w) * Math.PI * 0.5));
  if (v > 1 - w) return Math.max(0.08, Math.sin(((1 - v) / w) * Math.PI * 0.5));
  return 1;
};

/**
 * Generates a high-polygon sculpted anatomical cranium & face ("মাস্ক")
 * with REAL 3D brow ridge, recessed orbital sockets, cheekbones, nose bridge, lips, jaw & occiput!
 */
function buildSculptedMaskHeadGeo(): THREE.BufferGeometry {
  const rings = 48;
  const segs = 56;
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const angDiff = (a: number, b: number) => {
    let d = (a - b) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  };

  for (let iy = 0; iy <= rings; iy++) {
    const v = iy / rings;
    const phi = -Math.PI * 0.49 + v * Math.PI * 0.98;
    const sinP = Math.sin(phi);
    const cosP = Math.cos(phi);

    for (let ix = 0; ix <= segs; ix++) {
      const u = ix / segs;
      const th = u * Math.PI * 2;
      const sinT = Math.sin(th);
      const cosT = Math.cos(th);
      const absSin = Math.abs(sinT);
      const front = Math.max(0, cosT);
      const back = Math.max(0, -cosT);

      // Lean heroic male skull proportions
      let rx = 0.083;
      let rz = 0.1;
      const y = sinP * 0.118 + 0.015;

      // Angular jaw taper + broad forehead
      const jawTaper = smoothstep(0.0, -0.82, sinP);
      rx *= 1 - jawTaper * 0.28 + gauss(sinP, 0.36, 0.42) * 0.08;
      rz *= 1 - jawTaper * 0.12;

      // Flat temporal planes on sides of skull (signature ZBrush ecorché look!)
      const temporalFlat = gauss(sinP, 0.28, 0.24) * gauss(absSin, 0.94, 0.28) * -0.009;

      // Strong sculpted brow ridge (superciliary arch) casting shadows into eyes!
      const browArch =
        gauss(sinP, 0.17, 0.09) *
        Math.pow(front, 1.5) *
        (0.014 - 0.004 * gauss(angDiff(th, 0), 0, 0.14));

      // Deep orbital eye sockets
      const eyeSocket =
        gauss(sinP, 0.015, 0.095) *
        gauss(absSin, 0.35, 0.14) *
        Math.pow(front, 1.2) *
        -0.018;

      // Closed almond statue eyelids bulging slightly inside deep socket
      const eyeball =
        gauss(sinP, 0.015, 0.05) * gauss(absSin, 0.35, 0.075) * front * 0.009;

      // Sharp sculptural nose bridge + nostrils + septum
      const noseBridge =
        gauss(sinP, -0.04, 0.16) * gauss(angDiff(th, 0), 0, 0.1) * front * 0.025;
      const noseTip =
        gauss(sinP, -0.2, 0.068) * gauss(angDiff(th, 0), 0, 0.12) * front * 0.02;
      const noseWing =
        gauss(sinP, -0.22, 0.045) * gauss(absSin, 0.15, 0.055) * front * 0.007;

      // Chiseled high zygomatic cheekbones + hollow cheeks underneath!
      const cheekbone =
        gauss(sinP, -0.1, 0.095) * gauss(absSin, 0.62, 0.16) * front * 0.014;
      const cheekHollow =
        gauss(sinP, -0.32, 0.13) * gauss(absSin, 0.56, 0.18) * front * -0.009;

      // Sharp angular mandibular jaw corners (gonial angle)
      const jawCorner =
        gauss(sinP, -0.45, 0.14) * gauss(absSin, 0.78, 0.16) * 0.012;

      // Sculpted upper/lower lips & chin cleft
      const upperLip =
        gauss(sinP, -0.37, 0.048) * gauss(angDiff(th, 0), 0, 0.2) * front * 0.012;
      const mouthCrease =
        gauss(sinP, -0.43, 0.025) * gauss(angDiff(th, 0), 0, 0.21) * front * -0.007;
      const lowerLip =
        gauss(sinP, -0.49, 0.05) * gauss(angDiff(th, 0), 0, 0.19) * front * 0.012;
      const chin =
        gauss(sinP, -0.69, 0.16) * gauss(angDiff(th, 0), 0, 0.26) * front * 0.022;

      // Distinct occipital skull curve at back
      const occiput = gauss(sinP, 0.08, 0.44) * back * 0.016;

      // Subtle frontal forehead fiber plane
      const x = sinT * (rx * cosP + temporalFlat + cheekbone * 0.55 + jawCorner);
      const z =
        cosT * rz * cosP +
        browArch +
        eyeSocket +
        eyeball +
        noseBridge +
        noseTip +
        noseWing +
        cheekHollow +
        upperLip +
        mouthCrease +
        lowerLip +
        chin -
        occiput;

      positions.push(x, y, z);
      uvs.push(u, v);

      // High-contrast sculptural AO vertex colors (deep dark sockets, hollow cheeks, mouth line; luminous brow, cheekbones, nose & cranium!)
      const ao =
        0.74 +
        (browArch + noseBridge + cheekbone + chin + upperLip + lowerLip) * 10.5 +
        (eyeSocket + cheekHollow + mouthCrease) * 22.0 +
        gauss(sinP, 0.4, 0.4) * 0.14;
      const s = Math.max(0.14, Math.min(0.98, ao));
      colors.push(s * 0.96, s * 0.98, s * 1.02);
    }
  }

  const row = segs + 1;
  for (let iy = 0; iy < rings; iy++) {
    for (let ix = 0; ix < segs; ix++) {
      const a = iy * row + ix;
      const b = a + 1;
      const c = (iy + 1) * row + ix;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export interface EcorcheHandRig {
  root: THREE.Group;
  wristAnchor: THREE.Object3D;
  applyCurl: (grip: "overhand" | "underhand" | "neutral" | "rope" | "flat" | "open") => void;
}

export interface EcorcheRig {
  athlete: THREE.Group;
  headGroup: THREE.Group;
  neckGroup: THREE.Group;
  torsoGroup: THREE.Group;
  uArmL: THREE.Group;
  uArmR: THREE.Group;
  foreArmL: THREE.Group;
  foreArmR: THREE.Group;
  thighL: THREE.Group;
  thighR: THREE.Group;
  calfL: THREE.Group;
  calfR: THREE.Group;
  footL: THREE.Group;
  footR: THREE.Group;
  shCapL: THREE.Mesh;
  shCapR: THREE.Mesh;
  elL: THREE.Mesh;
  elR: THREE.Mesh;
  wrL: THREE.Mesh;
  wrR: THREE.Mesh;
  knL: THREE.Mesh;
  knR: THREE.Mesh;
  handL: EcorcheHandRig;
  handR: EcorcheHandRig;
  setActiveMuscles: (active: MuscleHighlight, eased: number, nowMs: number) => void;
}

interface HighlightPalette {
  base: THREE.Color;
  peak: THREE.Color;
  emissive: THREE.Color;
}

const MUSCLE_PALETTES: Record<Exclude<MuscleHighlight, "none">, HighlightPalette> = {
  chest: {
    base: new THREE.Color(0xd96b27),
    peak: new THREE.Color(0xff9b42),
    emissive: new THREE.Color(0xea580c),
  },
  back: {
    base: new THREE.Color(0xc24e2b),
    peak: new THREE.Color(0xfb923c),
    emissive: new THREE.Color(0xd9480f),
  },
  shoulders: {
    base: new THREE.Color(0x6da117),
    peak: new THREE.Color(0xc2f556),
    emissive: new THREE.Color(0x65a30d),
  },
  biceps: {
    base: new THREE.Color(0xc8870d),
    peak: new THREE.Color(0xffe04a),
    emissive: new THREE.Color(0xd97706),
  },
  triceps: {
    base: new THREE.Color(0xc8870d),
    peak: new THREE.Color(0xffe04a),
    emissive: new THREE.Color(0xd97706),
  },
  forearms: {
    base: new THREE.Color(0xc8870d),
    peak: new THREE.Color(0xffe04a),
    emissive: new THREE.Color(0xd97706),
  },
  core: {
    base: new THREE.Color(0xc62a50),
    peak: new THREE.Color(0xff7293),
    emissive: new THREE.Color(0xe11d48),
  },
  glutes: {
    base: new THREE.Color(0xd96b27),
    peak: new THREE.Color(0xff9b42),
    emissive: new THREE.Color(0xea580c),
  },
  quads: {
    base: new THREE.Color(0xd96b27),
    peak: new THREE.Color(0xff9b42),
    emissive: new THREE.Color(0xea580c),
  },
  hamstrings: {
    base: new THREE.Color(0xd96b27),
    peak: new THREE.Color(0xff9b42),
    emissive: new THREE.Color(0xea580c),
  },
  calves: {
    base: new THREE.Color(0xd96b27),
    peak: new THREE.Color(0xff9b42),
    emissive: new THREE.Color(0xea580c),
  },
};

const REST_COLOR = new THREE.Color(0xb8bec8);
const REST_EMISSIVE = new THREE.Color(0x0c0e13);

/**
 * Builds the COMPLETE, BRAND-NEW multi-muscle sculpted 3D anatomical ecorché character
 * matching the exact silver-slate clay musculature, deep crevices, striated fibers,
 * sculpted face/jaw/masseter/ears, butterfly traps, serratus, 6-pack, 3-head deltoids,
 * bicep/tricep split, 4-head quads, diamond calves, Achilles & dorsal foot tendons.
 */
export function buildEcorcheRig(
  scene: THREE.Scene,
  isSoftwareGl: boolean,
  maxAnisotropy: number,
  regGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  regMat: <T extends THREE.Material>(m: T) => T,
  regTex: <T extends THREE.Texture>(t: T) => T
): EcorcheRig {
  const micro = createClayMicroTextures(maxAnisotropy);
  regTex(micro.normalMap);
  regTex(micro.roughnessMap);

  const cast = <T extends THREE.Mesh>(m: T): T => {
    m.castShadow = !isSoftwareGl;
    m.receiveShadow = true;
    return m;
  };

  // Master satin monochrome silver-slate ZBrush ecorché clay material
  const makeClayMat = (colorHex = 0xb8bec8, normalScale = 0.65) =>
    regMat(
      new THREE.MeshPhysicalMaterial({
        color: colorHex,
        vertexColors: true,
        normalMap: micro.normalMap,
        normalScale: new THREE.Vector2(normalScale, normalScale),
        roughnessMap: micro.roughnessMap,
        roughness: 1.0,
        metalness: 0.14,
        clearcoat: 0.18,
        clearcoatRoughness: 0.44,
        emissive: 0x0c0e13,
        emissiveIntensity: 0.14,
      })
    );

  // Dark recessed inner fascia/bone core (creates razor-sharp real shadow valleys between muscles!)
  const coreMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x20232b,
      vertexColors: true,
      roughness: 0.72,
      metalness: 0.08,
    })
  );

  // Clean modest matte charcoal anatomical athletic brief
  const briefMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x1b1d24,
      roughness: 0.84,
      metalness: 0.04,
    })
  );

  // Bone / tendon / cartilage highlights (clavicles, kneecap, Achilles, dorsal foot rays, knuckles)
  const tendonMat = regMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xcbd0da,
      roughness: 0.34,
      metalness: 0.12,
      clearcoat: 0.2,
      clearcoatRoughness: 0.4,
      emissive: 0x0b0d11,
      emissiveIntensity: 0.12,
    })
  );

  // Shared non-highlighted clay for head, neck, joints, hands & feet
  const clayBodyMat = makeClayMat(0xb8bec8, 0.72);
  const headClayMat = makeClayMat(0xc0c6d0, 0.38);
  const solidClayMat = regMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xaab0ba,
      normalMap: micro.normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: micro.roughnessMap,
      roughness: 1.0,
      metalness: 0.14,
      clearcoat: 0.18,
      clearcoatRoughness: 0.44,
      emissive: 0x0c0e13,
      emissiveIntensity: 0.14,
    })
  );
  const jointClayMat = regMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x4b515d,
      roughness: 0.56,
      metalness: 0.12,
      clearcoat: 0.1,
    })
  );

  // Per-muscle-group materials so the ACTUAL 3D sculpted muscles glow & pulse ("নিভে জ্বলে")!
  const groupMats: Record<Exclude<MuscleHighlight, "none">, THREE.MeshPhysicalMaterial> = {
    chest: makeClayMat(0xb8bec8, 0.88),
    back: makeClayMat(0xb8bec8, 0.85),
    shoulders: makeClayMat(0xb8bec8, 0.82),
    biceps: makeClayMat(0xb8bec8, 0.84),
    triceps: makeClayMat(0xb8bec8, 0.84),
    forearms: makeClayMat(0xb8bec8, 0.8),
    core: makeClayMat(0xb8bec8, 0.76),
    glutes: makeClayMat(0xb8bec8, 0.78),
    quads: makeClayMat(0xb8bec8, 0.86),
    hamstrings: makeClayMat(0xb8bec8, 0.86),
    calves: makeClayMat(0xb8bec8, 0.86),
  };

  const addBelly = (
    parent: THREE.Object3D,
    opts: BellyOptions,
    mat: THREE.Material
  ) => {
    const m = cast(new THREE.Mesh(regGeo(buildMuscleBellyGeo(opts)), mat));
    parent.add(m);
    return m;
  };

  const athlete = new THREE.Group();
  scene.add(athlete);

  // ══════════════════════════════════════════════════════════════════════
  // 1. SCULPTED ANATOMICAL ECORCHÉ HEAD ("মাস্ক")
  // ══════════════════════════════════════════════════════════════════════
  const headGroup = new THREE.Group();
  const maskMesh = cast(new THREE.Mesh(regGeo(buildSculptedMaskHeadGeo()), headClayMat));
  headGroup.add(maskMesh);

  for (const side of [-1, 1] as const) {
    // Striated Masseter jaw muscle slab (signature ZBrush ecorché face detail!)
    addBelly(
      headGroup,
      {
        points: [
          [side * 0.068, 0.004, 0.016],
          [side * 0.064, -0.025, 0.014],
          [side * 0.056, -0.05, 0.006],
        ],
        rx: 0.016,
        rz: 0.022,
        flatten: 0.45,
        fluteCount: 5,
        fluteAmp: 0.1,
        refAxis: [side, 0, 0.3],
      },
      clayBodyMat
    );
    // Temporalis muscle fan sweeping along side of skull
    addBelly(
      headGroup,
      {
        points: [
          [side * 0.072, 0.068, -0.014],
          [side * 0.077, 0.042, 0.004],
          [side * 0.068, 0.012, 0.018],
        ],
        rx: 0.022,
        rz: 0.012,
        flatten: 0.52,
        fluteCount: 6,
        fluteAmp: 0.08,
        refAxis: [side, 0, 0],
      },
      clayBodyMat
    );
    // Sculpted anatomical Ear shell
    const ear = cast(new THREE.Mesh(regGeo(new THREE.TorusGeometry(0.017, 0.0055, 10, 18, Math.PI * 1.45)), solidClayMat));
    ear.position.set(side * 0.083, 0.008, -0.012);
    ear.rotation.set(0.18, side * Math.PI * 0.46, side * 0.35);
    ear.scale.set(0.75, 1.38, 0.72);
    headGroup.add(ear);
  }
  athlete.add(headGroup);

  // ══════════════════════════════════════════════════════════════════════
  // 2. SCULPTED NECK (dark recessed throat core + twin SCM V-cords + nuchal pillars!)
  // ══════════════════════════════════════════════════════════════════════
  const neckGroup = new THREE.Group();
  const neckCore = cast(
    new THREE.Mesh(
      regGeo(
        buildFasciaCoreGeo(14, 24, (v, th) => {
          const y = -0.5 + v;
          const r = (0.045 + smoothstep(0.6, 0.08, v) * 0.018) * dome(v, 0.14);
          return [Math.sin(th) * r, y, Math.cos(th) * r * 1.04];
        }, 0.25)
      ),
      coreMat
    )
  );
  neckGroup.add(neckCore);

  // Trachea / larynx front column
  addBelly(
    neckGroup,
    {
      points: [
        [0, -0.42, 0.048],
        [0, -0.02, 0.044],
        [0, 0.38, 0.042],
      ],
      rx: 0.016,
      rz: 0.015,
      fluteCount: 0,
      peakT: 0.55,
      refAxis: [0, 0, 1],
    },
    tendonMat
  );

  for (const side of [-1, 1] as const) {
    // Sharp diagonal Sternocleidomastoid (SCM) V-cord from behind ear to sternum!
    addBelly(
      neckGroup,
      {
        points: [
          [side * 0.014, -0.46, 0.056],
          [side * 0.036, 0.0, 0.036],
          [side * 0.054, 0.42, -0.008],
        ],
        rx: 0.017,
        rz: 0.015,
        fluteCount: 4,
        fluteAmp: 0.09,
        refAxis: [side * 0.6, 0, 0.8],
      },
      clayBodyMat
    );
    // Lateral scalene / levator neck flank
    addBelly(
      neckGroup,
      {
        points: [
          [side * 0.068, -0.44, -0.01],
          [side * 0.054, 0.0, -0.018],
          [side * 0.044, 0.4, -0.024],
        ],
        rx: 0.018,
        rz: 0.018,
        fluteCount: 4,
        fluteAmp: 0.07,
        refAxis: [side, 0, 0],
      },
      groupMats.back
    );
    // Rear nuchal column flanking deep cervical spine groove
    addBelly(
      neckGroup,
      {
        points: [
          [side * 0.032, -0.46, -0.052],
          [side * 0.028, 0.02, -0.048],
          [side * 0.026, 0.42, -0.046],
        ],
        rx: 0.022,
        rz: 0.02,
        fluteCount: 4,
        fluteAmp: 0.08,
        refAxis: [0, 0, -1],
      },
      groupMats.back
    );
  }
  athlete.add(neckGroup);

  // ══════════════════════════════════════════════════════════════════════
  // 3. TORSO ECORCHÉ ASSEMBLY (deep dark ribcage core + ~48 REAL sculpted 3D muscles!)
  // ══════════════════════════════════════════════════════════════════════
  const torsoGroup = new THREE.Group();

  // Dark recessed ribcage/lumbar/pelvis fascia core (valleys between muscles become REAL deep shadows!)
  const torsoCore = cast(
    new THREE.Mesh(
      regGeo(
        buildFasciaCoreGeo(36, 40, (v, th) => {
          const y = -0.33 + v * 0.61;
          const env = dome(v, 0.14);
          const rx =
            (0.112 +
              0.054 * smoothstep(-0.08, 0.16, y) -
              0.016 * gauss(y, -0.095, 0.095) +
              0.016 * gauss(y, -0.22, 0.1)) *
            (1 - smoothstep(0.19, 0.28, y) * 0.42);
          const rz =
            (0.082 +
              0.018 * smoothstep(-0.06, 0.15, y) -
              0.006 * gauss(y, -0.1, 0.095) +
              0.01 * gauss(y, -0.22, 0.1)) *
            (1 - smoothstep(0.19, 0.28, y) * 0.34);
          return [Math.sin(th) * rx * env, y, Math.cos(th) * rz * env];
        }, 0.22)
      ),
      coreMat
    )
  );
  torsoGroup.add(torsoCore);

  // Modest contoured matte charcoal pelvic brief (smooth rounded form, zero boxy corners!)
  const briefMesh = cast(
    new THREE.Mesh(
      regGeo(
        buildFasciaCoreGeo(20, 32, (v, th) => {
          const y = -0.335 + v * 0.145;
          const env = dome(v, 0.26);
          const sinT = Math.sin(th);
          const cosT = Math.cos(th);
          const frontLift = Math.max(0, cosT) * 0.012;
          const backTuck = Math.max(0, -cosT) * 0.018;
          // Narrower waist band curving cleanly over hips
          const rx = (0.128 + 0.014 * smoothstep(0.3, 0.9, v)) * env;
          const rz = (0.098 + 0.008 * smoothstep(0.2, 0.8, v)) * env;
          const rise = (1 - Math.abs(sinT)) * (cosT > 0 ? -0.022 : -0.014) * (1 - v);
          return [sinT * rx, y + rise, cosT * rz + frontLift - backTuck * 0.25];
        }, 0.72)
      ),
      briefMat
    )
  );
  torsoGroup.add(briefMesh);

  for (const side of [-1, 1] as const) {
    // Clavicle (Collarbone) sculpted bone bar
    addBelly(
      torsoGroup,
      {
        points: [
          [side * 0.018, 0.222, 0.094],
          [side * 0.095, 0.23, 0.072],
          [side * 0.175, 0.22, 0.018],
        ],
        rx: 0.012,
        rz: 0.011,
        endTaper: 0.75,
        fluteCount: 0,
        refAxis: [0, 1, 0],
        crestShade: 0.98,
      },
      tendonMat
    );

    // ── PECTORALIS MAJOR (3 fanning 3D striated slabs per side — GLOW GROUP: CHEST!) ──
    // Clavicular (upper chest) fan
    addBelly(
      torsoGroup,
      {
        points: [
          [side * 0.022, 0.205, 0.098],
          [side * 0.1, 0.188, 0.106],
          [side * 0.182, 0.155, 0.052],
        ],
        rx: 0.032,
        rz: 0.022,
        flatten: 0.55,
        peakT: 0.42,
        fluteCount: 7,
        fluteAmp: 0.1,
        refAxis: [0, 1, 0],
      },
      groupMats.chest
    );
    // Sternocostal (mid thick heroic slab)
    addBelly(
      torsoGroup,
      {
        points: [
          [side * 0.016, 0.152, 0.108],
          [side * 0.098, 0.145, 0.122],
          [side * 0.188, 0.132, 0.044],
        ],
        rx: 0.042,
        rz: 0.027,
        flatten: 0.58,
        peakT: 0.46,
        fluteCount: 9,
        fluteAmp: 0.1,
        refAxis: [0, 1, 0],
      },
      groupMats.chest
    );
    // Lower abdominal pectoral shelf
    addBelly(
      torsoGroup,
      {
        points: [
          [side * 0.024, 0.095, 0.102],
          [side * 0.102, 0.098, 0.112],
          [side * 0.184, 0.116, 0.042],
        ],
        rx: 0.03,
        rz: 0.022,
        flatten: 0.55,
        peakT: 0.44,
        fluteCount: 6,
        fluteAmp: 0.09,
        refAxis: [0, 1, 0],
      },
      groupMats.chest
    );

    // ── RECTUS ABDOMINIS (Individually sculpted 6-Pack + lower V-taper — GLOW GROUP: CORE!) ──
    const abSpecs = [
      { y: 0.032, h: 0.03, w: 0.032, z: 0.105 },
      { y: -0.026, h: 0.031, w: 0.031, z: 0.104 },
      { y: -0.086, h: 0.032, w: 0.029, z: 0.1 },
      { y: -0.148, h: 0.036, w: 0.025, z: 0.094 },
    ];
    for (let r = 0; r < abSpecs.length; r++) {
      const ab = abSpecs[r];
      addBelly(
        torsoGroup,
        {
          points: [
            [side * 0.036, ab.y + ab.h, ab.z - 0.008],
            [side * 0.035, ab.y, ab.z + 0.012],
            [side * 0.032, ab.y - ab.h, ab.z - 0.006],
          ],
          rx: ab.w,
          rz: 0.019,
          flatten: 0.55,
          peakT: 0.5,
          fluteCount: 4,
          fluteAmp: 0.06,
          refAxis: [0, 0, 1],
        },
        groupMats.core
      );
    }

    // ── SERRATUS ANTERIOR (4 angled 3D rib fingers hugging side torso!) ──
    for (let k = 0; k < 4; k++) {
      const sy = 0.068 - k * 0.034;
      addBelly(
        torsoGroup,
        {
          points: [
            [side * 0.085, sy - 0.018, 0.082],
            [side * 0.128, sy - 0.002, 0.048],
            [side * 0.15, sy + 0.016, 0.002],
          ],
          rx: 0.014,
          rz: 0.016,
          flatten: 0.35,
          fluteCount: 3,
          fluteAmp: 0.07,
          refAxis: [side, 0, 0],
        },
        groupMats.core
      );
    }

    // ── EXTERNAL OBLIQUES + APOLLO V-CUT ILIAC CREST ──
    addBelly(
      torsoGroup,
      {
        points: [
          [side * 0.128, 0.005, 0.062],
          [side * 0.126, -0.078, 0.048],
          [side * 0.118, -0.16, 0.042],
        ],
        rx: 0.034,
        rz: 0.029,
        flatten: 0.42,
        fluteCount: 6,
        fluteAmp: 0.09,
        refAxis: [side, 0, 0.3],
      },
      groupMats.core
    );
    addBelly(
      torsoGroup,
      {
        points: [
          [side * 0.126, -0.145, 0.045],
          [side * 0.09, -0.188, 0.076],
          [side * 0.042, -0.232, 0.088],
        ],
        rx: 0.018,
        rz: 0.017,
        fluteCount: 4,
        fluteAmp: 0.06,
        refAxis: [0, 0, 1],
      },
      groupMats.core
    );

    // ── BACK: BUTTERFLY TRAPEZIUS DIAMOND (matching set-004!) — GLOW GROUP: BACK! ──
    // Upper sweeping trap yoke (neck -> shoulder!)
    addBelly(
      torsoGroup,
      {
        points: [
          [side * 0.032, 0.29, -0.044],
          [side * 0.096, 0.242, -0.04],
          [side * 0.186, 0.212, -0.016],
        ],
        rx: 0.034,
        rz: 0.032,
        flatten: 0.45,
        peakT: 0.44,
        fluteCount: 6,
        fluteAmp: 0.1,
        refAxis: [0, 0, -1],
      },
      groupMats.back
    );
    // Mid-to-Lower Trapezius Diamond Plate
    addBelly(
      torsoGroup,
      {
        points: [
          [side * 0.022, 0.238, -0.082],
          [side * 0.068, 0.15, -0.105],
          [side * 0.018, 0.018, -0.09],
        ],
        rx: 0.048,
        rz: 0.024,
        flatten: 0.62,
        peakT: 0.36,
        fluteCount: 7,
        fluteAmp: 0.11,
        refAxis: [0, 0, -1],
      },
      groupMats.back
    );

    // ── SCAPULAR SPINE + INFRASPINATUS + TERES MINOR/MAJOR CHEVRON PLATES! ──
    addBelly(
      torsoGroup,
      {
        points: [
          [side * 0.072, 0.17, -0.094],
          [side * 0.128, 0.182, -0.086],
          [side * 0.188, 0.194, -0.044],
        ],
        rx: 0.011,
        rz: 0.012,
        endTaper: 0.6,
        fluteCount: 0,
        refAxis: [0, 1, 0],
      },
      tendonMat
    );
    addBelly(
      torsoGroup,
      {
        points: [
          [side * 0.068, 0.132, -0.096],
          [side * 0.13, 0.146, -0.094],
          [side * 0.19, 0.166, -0.056],
        ],
        rx: 0.036,
        rz: 0.021,
        flatten: 0.56,
        fluteCount: 6,
        fluteAmp: 0.1,
        refAxis: [0, 0, -1],
      },
      groupMats.back
    );
    addBelly(
      torsoGroup,
      {
        points: [
          [side * 0.082, 0.095, -0.092],
          [side * 0.142, 0.116, -0.088],
          [side * 0.194, 0.142, -0.048],
        ],
        rx: 0.024,
        rz: 0.02,
        flatten: 0.42,
        fluteCount: 5,
        fluteAmp: 0.09,
        refAxis: [0, 0, -1],
      },
      groupMats.back
    );

    // ── BROAD SWEEPING LATISSIMUS DORSI V-TAPER WINGS! ──
    addBelly(
      torsoGroup,
      {
        points: [
          [side * 0.052, -0.145, -0.084],
          [side * 0.138, 0.008, -0.072],
          [side * 0.178, 0.132, -0.028],
        ],
        rx: 0.048,
        rz: 0.032,
        flatten: 0.5,
        peakT: 0.56,
        fluteCount: 8,
        fluteAmp: 0.1,
        refAxis: [side * 0.4, 0, -0.9],
      },
      groupMats.back
    );
    // Lateral Lat outer wing thickness (defines the heroic V-taper silhouette from front!)
    addBelly(
      torsoGroup,
      {
        points: [
          [side * 0.12, -0.068, -0.046],
          [side * 0.162, 0.048, -0.026],
          [side * 0.184, 0.126, -0.004],
        ],
        rx: 0.028,
        rz: 0.03,
        flatten: 0.4,
        peakT: 0.58,
        fluteCount: 6,
        fluteAmp: 0.09,
        refAxis: [side, 0, 0],
      },
      groupMats.back
    );

    // ── TWIN ERECTOR SPINAE COLUMNS (flanking deep lumbar furrow!) ──
    addBelly(
      torsoGroup,
      {
        points: [
          [side * 0.036, -0.185, -0.078],
          [side * 0.038, -0.04, -0.094],
          [side * 0.034, 0.095, -0.09],
        ],
        rx: 0.026,
        rz: 0.024,
        fluteCount: 5,
        fluteAmp: 0.08,
        refAxis: [0, 0, -1],
      },
      groupMats.back
    );

    // ── GLUTEUS MEDIUS + GLUTEUS MAXIMUS (firm sculpted 3D lobes — GLOW GROUP: GLUTES!) ──
    addBelly(
      torsoGroup,
      {
        points: [
          [side * 0.09, -0.145, -0.066],
          [side * 0.128, -0.185, -0.042],
          [side * 0.132, -0.228, -0.018],
        ],
        rx: 0.038,
        rz: 0.028,
        flatten: 0.35,
        fluteCount: 5,
        fluteAmp: 0.08,
        refAxis: [side, 0, -0.4],
      },
      groupMats.glutes
    );
    addBelly(
      torsoGroup,
      {
        points: [
          [side * 0.056, -0.182, -0.09],
          [side * 0.076, -0.242, -0.106],
          [side * 0.088, -0.302, -0.072],
        ],
        rx: 0.064,
        rz: 0.056,
        flatten: 0.25,
        peakT: 0.52,
        fluteCount: 6,
        fluteAmp: 0.06,
        refAxis: [0, 0, -1],
      },
      groupMats.glutes
    );
  }
  athlete.add(torsoGroup);

  // Subtle recessed dark joints (prevent pinholes at 130° bends without protruding!)
  const makeJoint = (r: number) =>
    cast(new THREE.Mesh(regGeo(new THREE.SphereGeometry(r, 18, 14)), jointClayMat));

  const shCapL = makeJoint(0.052);
  const shCapR = makeJoint(0.052);
  const elL = makeJoint(0.034);
  const elR = makeJoint(0.034);
  const wrL = makeJoint(0.02);
  const wrR = makeJoint(0.02);
  const knL = makeJoint(0.04);
  const knR = makeJoint(0.04);
  athlete.add(shCapL, shCapR, elL, elR, wrL, wrR, knL, knR);

  // ══════════════════════════════════════════════════════════════════════
  // 4. UPPER ARMS (3-Head Deltoid + Bicep Long/Short + Brachialis + Tricep Horseshoe!)
  // ══════════════════════════════════════════════════════════════════════
  const buildUpperArm = (sideSign: -1 | 1): THREE.Group => {
    const g = new THREE.Group();
    const core = cast(
      new THREE.Mesh(
        regGeo(
          buildFasciaCoreGeo(24, 24, (v, th) => {
            const y = -0.5 + v;
            const env = dome(v, 0.14);
            const r = (0.035 + 0.012 * smoothstep(0.15, 0.72, v)) * env;
            return [Math.sin(th) * r, y, Math.cos(th) * r];
          }, 0.22)
        ),
        coreMat
      )
    );
    g.add(core);

    // 3-HEAD DELTOID CAP (Anterior, Lateral, Posterior converging to sharp V-insertion!)
    addBelly(
      g,
      {
        points: [
          [sideSign * 0.028, 0.45, 0.042],
          [sideSign * 0.048, 0.3, 0.042],
          [sideSign * 0.05, 0.14, 0.012],
        ],
        rx: 0.03,
        rz: 0.026,
        flatten: 0.25,
        fluteCount: 6,
        fluteAmp: 0.1,
        refAxis: [sideSign * 0.5, 0, 0.86],
      },
      groupMats.shoulders
    );
    addBelly(
      g,
      {
        points: [
          [sideSign * 0.04, 0.46, 0.0],
          [sideSign * 0.072, 0.295, 0.0],
          [sideSign * 0.052, 0.115, 0.0],
        ],
        rx: 0.034,
        rz: 0.03,
        flatten: 0.28,
        peakT: 0.45,
        fluteCount: 7,
        fluteAmp: 0.11,
        refAxis: [sideSign, 0, 0],
      },
      groupMats.shoulders
    );
    addBelly(
      g,
      {
        points: [
          [sideSign * 0.024, 0.44, -0.042],
          [sideSign * 0.048, 0.295, -0.044],
          [sideSign * 0.048, 0.135, -0.01],
        ],
        rx: 0.029,
        rz: 0.026,
        flatten: 0.25,
        fluteCount: 6,
        fluteAmp: 0.1,
        refAxis: [sideSign * 0.5, 0, -0.86],
      },
      groupMats.shoulders
    );

    // BICEPS BRACHII (distinct Long Head + Short Head bulging spindles!)
    addBelly(
      g,
      {
        points: [
          [sideSign * 0.016, 0.34, 0.038],
          [sideSign * 0.018, -0.02, 0.052],
          [sideSign * 0.01, -0.36, 0.03],
        ],
        rx: 0.025,
        rz: 0.026,
        peakT: 0.54,
        fluteCount: 5,
        fluteAmp: 0.09,
        refAxis: [0, 0, 1],
      },
      groupMats.biceps
    );
    addBelly(
      g,
      {
        points: [
          [-sideSign * 0.016, 0.32, 0.036],
          [-sideSign * 0.018, -0.02, 0.05],
          [-sideSign * 0.008, -0.34, 0.03],
        ],
        rx: 0.024,
        rz: 0.025,
        peakT: 0.52,
        fluteCount: 5,
        fluteAmp: 0.09,
        refAxis: [0, 0, 1],
      },
      groupMats.biceps
    );
    // Outer Brachialis wedge
    addBelly(
      g,
      {
        points: [
          [sideSign * 0.042, 0.08, 0.012],
          [sideSign * 0.044, -0.14, 0.016],
          [sideSign * 0.034, -0.36, 0.014],
        ],
        rx: 0.018,
        rz: 0.018,
        fluteCount: 4,
        fluteAmp: 0.08,
        refAxis: [sideSign, 0, 0],
      },
      groupMats.biceps
    );

    // TRICEPS HORSESHOE (Long Head + Lateral Head + Flat Tendon Plate!)
    addBelly(
      g,
      {
        points: [
          [-sideSign * 0.016, 0.34, -0.038],
          [-sideSign * 0.024, 0.06, -0.054],
          [-sideSign * 0.006, -0.22, -0.04],
        ],
        rx: 0.027,
        rz: 0.028,
        peakT: 0.48,
        fluteCount: 6,
        fluteAmp: 0.09,
        refAxis: [0, 0, -1],
      },
      groupMats.triceps
    );
    addBelly(
      g,
      {
        points: [
          [sideSign * 0.026, 0.28, -0.032],
          [sideSign * 0.034, 0.04, -0.048],
          [sideSign * 0.012, -0.24, -0.036],
        ],
        rx: 0.026,
        rz: 0.026,
        peakT: 0.5,
        fluteCount: 6,
        fluteAmp: 0.09,
        refAxis: [sideSign * 0.4, 0, -0.9],
      },
      groupMats.triceps
    );
    // Flat distal triceps tendon anchoring into elbow
    addBelly(
      g,
      {
        points: [
          [0, -0.1, -0.036],
          [0, -0.26, -0.034],
          [0, -0.44, -0.026],
        ],
        rx: 0.022,
        rz: 0.012,
        flatten: 0.65,
        fluteCount: 0,
        refAxis: [0, 0, -1],
      },
      tendonMat
    );

    return g;
  };
  const uArmL = buildUpperArm(-1);
  const uArmR = buildUpperArm(1);

  // ══════════════════════════════════════════════════════════════════════
  // 5. FOREARMS (Brachioradialis spiral + Extensors + Flexors + Wrist Tendons!)
  // ══════════════════════════════════════════════════════════════════════
  const buildForearm = (sideSign: -1 | 1): THREE.Group => {
    const g = new THREE.Group();
    const core = cast(
      new THREE.Mesh(
        regGeo(
          buildFasciaCoreGeo(20, 22, (v, th) => {
            const y = -0.5 + v;
            const env = dome(v, 0.14);
            const r = (0.019 + 0.019 * smoothstep(0.1, 0.78, v)) * env;
            return [Math.sin(th) * r, y, Math.cos(th) * r];
          }, 0.24)
        ),
        coreMat
      )
    );
    g.add(core);

    // Spiraling Brachioradialis (gives heroic forearm silhouette!)
    addBelly(
      g,
      {
        points: [
          [sideSign * 0.036, 0.44, 0.016],
          [sideSign * 0.038, 0.12, 0.026],
          [sideSign * 0.02, -0.42, 0.014],
        ],
        rx: 0.021,
        rz: 0.02,
        peakT: 0.35,
        fluteCount: 5,
        fluteAmp: 0.09,
        refAxis: [sideSign, 0, 0.5],
      },
      groupMats.forearms
    );
    // Anterior Flexor carpi group
    addBelly(
      g,
      {
        points: [
          [-sideSign * 0.022, 0.42, 0.022],
          [-sideSign * 0.018, 0.1, 0.028],
          [-sideSign * 0.01, -0.42, 0.016],
        ],
        rx: 0.023,
        rz: 0.019,
        peakT: 0.34,
        fluteCount: 6,
        fluteAmp: 0.09,
        refAxis: [0, 0, 1],
      },
      groupMats.forearms
    );
    // Posterior Extensor group
    addBelly(
      g,
      {
        points: [
          [sideSign * 0.01, 0.42, -0.024],
          [sideSign * 0.006, 0.1, -0.028],
          [0, -0.42, -0.016],
        ],
        rx: 0.023,
        rz: 0.019,
        peakT: 0.34,
        fluteCount: 6,
        fluteAmp: 0.09,
        refAxis: [0, 0, -1],
      },
      groupMats.forearms
    );
    // Crisp radial wrist tendon cords
    for (const tx of [-0.01, 0.0, 0.01]) {
      addBelly(
        g,
        {
          points: [
            [tx, -0.1, 0.018],
            [tx, -0.28, 0.017],
            [tx, -0.46, 0.014],
          ],
          rx: 0.004,
          rz: 0.004,
          fluteCount: 0,
        },
        tendonMat
      );
    }
    return g;
  };
  const foreArmL = buildForearm(-1);
  const foreArmR = buildForearm(1);

  // ══════════════════════════════════════════════════════════════════════
  // 6. THIGHS (4-Head Quads + Teardrop VMO + Sartorius + Patella + Split Hamstrings!)
  // ══════════════════════════════════════════════════════════════════════
  const buildThigh = (sideSign: -1 | 1): THREE.Group => {
    const g = new THREE.Group();
    const core = cast(
      new THREE.Mesh(
        regGeo(
          buildFasciaCoreGeo(28, 28, (v, th) => {
            const y = -0.5 + v;
            const env = dome(v, 0.14);
            const r = (0.044 + 0.028 * smoothstep(0.14, 0.82, v)) * env;
            return [Math.sin(th) * r, y, Math.cos(th) * r * 1.03];
          }, 0.2)
        ),
        coreMat
      )
    );
    g.add(core);

    // Rectus Femoris central feathered blade!
    addBelly(
      g,
      {
        points: [
          [0, 0.42, 0.056],
          [0, 0.04, 0.072],
          [0, -0.34, 0.05],
        ],
        rx: 0.035,
        rz: 0.03,
        peakT: 0.5,
        fluteCount: 7,
        fluteAmp: 0.09,
        refAxis: [0, 0, 1],
      },
      groupMats.quads
    );
    // Vastus Lateralis massive outer quad sweep!
    addBelly(
      g,
      {
        points: [
          [sideSign * 0.058, 0.4, 0.016],
          [sideSign * 0.064, 0.04, 0.028],
          [sideSign * 0.036, -0.32, 0.026],
        ],
        rx: 0.04,
        rz: 0.042,
        peakT: 0.52,
        fluteCount: 8,
        fluteAmp: 0.09,
        refAxis: [sideSign, 0, 0.4],
      },
      groupMats.quads
    );
    // Vastus Medialis low bulging teardrop right above the knee!
    addBelly(
      g,
      {
        points: [
          [-sideSign * 0.038, 0.06, 0.044],
          [-sideSign * 0.044, -0.18, 0.048],
          [-sideSign * 0.028, -0.36, 0.036],
        ],
        rx: 0.034,
        rz: 0.033,
        peakT: 0.42,
        fluteCount: 5,
        fluteAmp: 0.08,
        refAxis: [-sideSign * 0.5, 0, 0.86],
      },
      groupMats.quads
    );

    // Diagonal Sartorius ribbon wrapping outer hip -> inner knee!
    addBelly(
      g,
      {
        points: [
          [sideSign * 0.048, 0.42, 0.052],
          [-sideSign * 0.032, 0.04, 0.064],
          [-sideSign * 0.056, -0.36, 0.014],
        ],
        rx: 0.014,
        rz: 0.013,
        fluteCount: 3,
        fluteAmp: 0.05,
        refAxis: [0, 0, 1],
      },
      clayBodyMat
    );

    // Inner Adductor / Gracilis cords
    addBelly(
      g,
      {
        points: [
          [-sideSign * 0.052, 0.36, -0.008],
          [-sideSign * 0.054, 0.06, -0.006],
          [-sideSign * 0.042, -0.26, -0.014],
        ],
        rx: 0.032,
        rz: 0.03,
        fluteCount: 5,
        fluteAmp: 0.08,
        refAxis: [-sideSign, 0, 0],
      },
      groupMats.quads
    );

    // Crisp sculpted Patella (kneecap) + Patellar Tendon!
    const patella = cast(new THREE.Mesh(regGeo(new THREE.SphereGeometry(0.028, 16, 12)), tendonMat));
    patella.position.set(0, -0.425, 0.049);
    patella.scale.set(0.95, 0.88, 0.58);
    g.add(patella);
    addBelly(
      g,
      {
        points: [
          [0, -0.43, 0.048],
          [0, -0.47, 0.045],
          [0, -0.51, 0.04],
        ],
        rx: 0.014,
        rz: 0.01,
        flatten: 0.5,
        fluteCount: 0,
      },
      tendonMat
    );

    // HAMSTRINGS (outer Biceps Femoris + inner Semitendinosus/Semimembranosus!)
    addBelly(
      g,
      {
        points: [
          [sideSign * 0.028, 0.38, -0.054],
          [sideSign * 0.032, 0.02, -0.068],
          [sideSign * 0.03, -0.38, -0.038],
        ],
        rx: 0.035,
        rz: 0.034,
        peakT: 0.5,
        fluteCount: 6,
        fluteAmp: 0.09,
        refAxis: [0, 0, -1],
      },
      groupMats.hamstrings
    );
    addBelly(
      g,
      {
        points: [
          [-sideSign * 0.028, 0.38, -0.054],
          [-sideSign * 0.032, 0.02, -0.068],
          [-sideSign * 0.03, -0.38, -0.038],
        ],
        rx: 0.034,
        rz: 0.033,
        peakT: 0.5,
        fluteCount: 6,
        fluteAmp: 0.09,
        refAxis: [0, 0, -1],
      },
      groupMats.hamstrings
    );

    return g;
  };
  const thighL = buildThigh(-1);
  const thighR = buildThigh(1);

  // ══════════════════════════════════════════════════════════════════════
  // 7. CALVES (High-Set Diamond Twin Gastrocnemius + Soleus + Razor Achilles + Shin!)
  // ══════════════════════════════════════════════════════════════════════
  const buildCalf = (sideSign: -1 | 1): THREE.Group => {
    const g = new THREE.Group();
    const core = cast(
      new THREE.Mesh(
        regGeo(
          buildFasciaCoreGeo(24, 24, (v, th) => {
            const y = -0.5 + v;
            const env = dome(v, 0.14);
            const r = (0.022 + 0.018 * smoothstep(0.14, 0.78, v)) * env;
            return [Math.sin(th) * r, y, Math.cos(th) * r];
          }, 0.22)
        ),
        coreMat
      )
    );
    g.add(core);

    // High-set Twin Diamond Gastrocnemius lobes (medial slightly lower & fuller than lateral!)
    addBelly(
      g,
      {
        points: [
          [-sideSign * 0.022, 0.44, -0.036],
          [-sideSign * 0.03, 0.16, -0.058],
          [-sideSign * 0.012, -0.06, -0.036],
        ],
        rx: 0.034,
        rz: 0.033,
        peakT: 0.44,
        fluteCount: 6,
        fluteAmp: 0.09,
        refAxis: [0, 0, -1],
      },
      groupMats.calves
    );
    addBelly(
      g,
      {
        points: [
          [sideSign * 0.022, 0.45, -0.036],
          [sideSign * 0.028, 0.2, -0.054],
          [sideSign * 0.01, -0.03, -0.034],
        ],
        rx: 0.032,
        rz: 0.031,
        peakT: 0.42,
        fluteCount: 6,
        fluteAmp: 0.09,
        refAxis: [0, 0, -1],
      },
      groupMats.calves
    );

    // Deep Soleus flare flanking lower calf
    addBelly(
      g,
      {
        points: [
          [0, 0.14, -0.032],
          [0, -0.06, -0.038],
          [0, -0.26, -0.026],
        ],
        rx: 0.038,
        rz: 0.024,
        flatten: 0.35,
        fluteCount: 5,
        fluteAmp: 0.07,
        refAxis: [0, 0, -1],
      },
      groupMats.calves
    );

    // Sleek cord-like Achilles Tendon anchoring into calcaneus heel!
    addBelly(
      g,
      {
        points: [
          [0, 0.02, -0.038],
          [0, -0.24, -0.036],
          [0, -0.49, -0.032],
        ],
        rx: 0.013,
        rz: 0.011,
        endTaper: 0.72,
        fluteCount: 0,
      },
      tendonMat
    );

    // Tibialis Anterior sharp shin crest (front) + Peroneal outer flank
    addBelly(
      g,
      {
        points: [
          [sideSign * 0.016, 0.38, 0.03],
          [sideSign * 0.018, 0.06, 0.032],
          [sideSign * 0.01, -0.44, 0.022],
        ],
        rx: 0.019,
        rz: 0.016,
        fluteCount: 4,
        fluteAmp: 0.07,
        refAxis: [0, 0, 1],
      },
      tendonMat
    );
    addBelly(
      g,
      {
        points: [
          [sideSign * 0.034, 0.34, 0.0],
          [sideSign * 0.032, 0.02, 0.0],
          [sideSign * 0.022, -0.4, -0.008],
        ],
        rx: 0.015,
        rz: 0.015,
        fluteCount: 4,
        fluteAmp: 0.07,
        refAxis: [sideSign, 0, 0],
      },
      groupMats.calves
    );

    return g;
  };
  const calfL = buildCalf(-1);
  const calfR = buildCalf(1);

  // ══════════════════════════════════════════════════════════════════════
  // 8. ANATOMICAL FEET (Heel, Arch, Ankle Bones, 5 Dorsal Tendons & 5 Toes!)
  // ══════════════════════════════════════════════════════════════════════
  const buildFoot = (): THREE.Group => {
    const g = new THREE.Group();
    const baseFoot = cast(
      new THREE.Mesh(
        regGeo(
          buildFasciaCoreGeo(18, 22, (v, th) => {
            const z = -0.068 + v * 0.165;
            const env = dome(v, 0.18);
            const sinT = -Math.sin(th);
            const cosT = Math.cos(th);
            const up = Math.max(0, cosT);
            const dn = Math.max(0, -cosT);
            const width = (0.033 + 0.013 * smoothstep(0.24, 0.78, v)) * env;
            const dorsal = (0.032 + 0.016 * gauss(v, 0.25, 0.24) - 0.016 * smoothstep(0.45, 0.9, v)) * env;
            const arch = gauss(v, 0.44, 0.16) * 0.01 * dn;
            return [sinT * width, up * dorsal - dn * 0.018 * env + arch, z];
          }, 0.62)
        ),
        clayBodyMat
      )
    );
    g.add(baseFoot);

    // Ankle malleoli bumps
    for (const side of [-1, 1] as const) {
      const mal = cast(new THREE.Mesh(regGeo(new THREE.SphereGeometry(0.012, 12, 10)), tendonMat));
      mal.position.set(side * 0.031, 0.022, -0.028);
      g.add(mal);
    }

    // 5 fanned dorsal extensor tendon cords + 5 sculpted toes!
    const toeXs = [-0.03, -0.015, 0.0, 0.015, 0.029];
    const toeLens = [0.026, 0.034, 0.038, 0.04, 0.046];
    for (let i = 0; i < 5; i++) {
      const tx = toeXs[i];
      addBelly(
        g,
        {
          points: [
            [tx * 0.25, 0.04, -0.018],
            [tx * 0.68, 0.026, 0.036],
            [tx, 0.008, 0.092],
          ],
          rx: 0.0036,
          rz: 0.0032,
          fluteCount: 0,
        },
        tendonMat
      );
      const toe = cast(
        new THREE.Mesh(
          regGeo(new THREE.CapsuleGeometry(i === 4 ? 0.009 : 0.0068, toeLens[i] * 0.55, 6, 10)),
          solidClayMat
        )
      );
      toe.rotation.x = Math.PI / 2;
      toe.position.set(tx, -0.006, 0.096 + toeLens[i] * 0.35);
      g.add(toe);
    }
    return g;
  };
  const footL = buildFoot();
  const footR = buildFoot();

  // ══════════════════════════════════════════════════════════════════════
  // 9. SCULPTED ANATOMICAL HANDS (ORIGIN (0,0,0) = EXACT BAR / GRIP CENTER!)
  // ══════════════════════════════════════════════════════════════════════
  const palmGeo = regGeo(new THREE.SphereGeometry(0.035, 20, 16));
  const cuffGeo = regGeo(new THREE.CylinderGeometry(0.024, 0.027, 0.032, 16));
  const fKnuckleGeo = regGeo(new THREE.SphereGeometry(0.0082, 12, 10));
  const fSegGeo = regGeo(new THREE.CapsuleGeometry(0.0068, 0.022, 8, 10));
  const fTipGeo = regGeo(new THREE.CapsuleGeometry(0.006, 0.018, 8, 10));
  const thumbSegGeo = regGeo(new THREE.CapsuleGeometry(0.0088, 0.022, 8, 10));
  const thumbTipGeo = regGeo(new THREE.CapsuleGeometry(0.008, 0.02, 8, 10));

  const buildHand = (thumbXSign: -1 | 1): EcorcheHandRig => {
    const root = new THREE.Group();
    const wristAnchor = new THREE.Object3D();
    wristAnchor.position.set(0, -0.068, 0.02);
    root.add(wristAnchor);

    const cuff = cast(new THREE.Mesh(cuffGeo, jointClayMat));
    cuff.position.set(0, -0.056, 0.021);
    root.add(cuff);

    const palm = cast(new THREE.Mesh(palmGeo, solidClayMat));
    palm.scale.set(1.12, 1.08, 0.42);
    palm.position.set(0, -0.016, 0.024);
    root.add(palm);

    // Thenar (thumb-base) sculpted muscle pad
    const thenar = cast(new THREE.Mesh(regGeo(new THREE.SphereGeometry(0.017, 12, 10)), solidClayMat));
    thenar.position.set(thumbXSign * 0.022, -0.022, 0.015);
    thenar.scale.set(0.95, 1.25, 0.65);
    root.add(thenar);

    const fingers: { basePivot: THREE.Group; midPivot: THREE.Group; tipPivot: THREE.Group }[] = [];
    const specs = [
      { x: thumbXSign * 0.026, len: 1.02 },
      { x: thumbXSign * 0.0085, len: 1.1 },
      { x: -thumbXSign * 0.0085, len: 1.0 },
      { x: -thumbXSign * 0.0255, len: 0.84 },
    ];

    for (const spec of specs) {
      // Dorsal metacarpal tendon ridge on back of hand
      addBelly(
        root,
        {
          points: [
            [spec.x * 0.62, -0.048, 0.032],
            [spec.x * 0.84, -0.012, 0.034],
            [spec.x, 0.018, 0.03],
          ],
          rx: 0.0032,
          rz: 0.003,
          fluteCount: 0,
        },
        tendonMat
      );

      const basePivot = new THREE.Group();
      basePivot.position.set(spec.x, 0.018, 0.021);
      basePivot.add(cast(new THREE.Mesh(fKnuckleGeo, tendonMat)));

      const prox = cast(new THREE.Mesh(fSegGeo, solidClayMat));
      prox.scale.set(1, spec.len, 1);
      prox.position.set(0, 0.018 * spec.len, 0);
      basePivot.add(prox);

      const midPivot = new THREE.Group();
      midPivot.position.set(0, 0.036 * spec.len, 0);
      const mid = cast(new THREE.Mesh(fSegGeo, solidClayMat));
      mid.scale.set(0.92, spec.len * 0.8, 0.92);
      mid.position.set(0, 0.014 * spec.len, 0);
      midPivot.add(mid);

      const tipPivot = new THREE.Group();
      tipPivot.position.set(0, 0.028 * spec.len, 0);
      const tip = cast(new THREE.Mesh(fTipGeo, solidClayMat));
      tip.scale.set(0.88, spec.len * 0.78, 0.88);
      tip.position.set(0, 0.011 * spec.len, 0);
      tipPivot.add(tip);

      midPivot.add(tipPivot);
      basePivot.add(midPivot);
      root.add(basePivot);
      fingers.push({ basePivot, midPivot, tipPivot });
    }

    const thumbBase = new THREE.Group();
    thumbBase.position.set(thumbXSign * 0.037, -0.028, 0.008);
    const thumbKn = cast(new THREE.Mesh(fKnuckleGeo, tendonMat));
    thumbKn.scale.setScalar(1.1);
    thumbBase.add(thumbKn);

    const thumbProx = cast(new THREE.Mesh(thumbSegGeo, solidClayMat));
    thumbProx.position.set(0, 0.018, 0);
    thumbBase.add(thumbProx);

    const thumbTip = new THREE.Group();
    thumbTip.position.set(0, 0.035, 0);
    const thumbDist = cast(new THREE.Mesh(thumbTipGeo, solidClayMat));
    thumbDist.position.set(0, 0.014, 0);
    thumbTip.add(thumbDist);
    thumbBase.add(thumbTip);
    root.add(thumbBase);

    const applyCurl = (grip: "overhand" | "underhand" | "neutral" | "rope" | "flat" | "open") => {
      if (grip === "flat") {
        palm.position.set(0, 0.012, 0.018);
        wristAnchor.position.set(0, -0.044, 0.016);
        cuff.position.set(0, -0.034, 0.016);
        for (const f of fingers) {
          f.basePivot.position.y = 0.042;
          f.basePivot.rotation.x = -0.04;
          f.midPivot.rotation.x = -0.03;
          f.tipPivot.rotation.x = -0.02;
        }
        thumbBase.position.set(thumbXSign * 0.036, 0.0, 0.012);
        thumbBase.rotation.set(-0.08, 0, -thumbXSign * 0.85);
        thumbTip.rotation.set(-0.05, 0, 0);
      } else if (grip === "open") {
        palm.position.set(0, 0.006, 0.02);
        wristAnchor.position.set(0, -0.048, 0.018);
        cuff.position.set(0, -0.038, 0.018);
        for (const f of fingers) {
          f.basePivot.position.y = 0.036;
          f.basePivot.rotation.x = -0.22;
          f.midPivot.rotation.x = -0.2;
          f.tipPivot.rotation.x = -0.14;
        }
        thumbBase.position.set(thumbXSign * 0.037, -0.01, 0.012);
        thumbBase.rotation.set(-0.2, thumbXSign * 0.16, -thumbXSign * 0.65);
        thumbTip.rotation.set(-0.14, 0, 0);
      } else {
        palm.position.set(0, -0.014, 0.025);
        wristAnchor.position.set(0, -0.068, 0.02);
        cuff.position.set(0, -0.054, 0.021);
        for (const f of fingers) {
          f.basePivot.position.y = 0.018;
          f.basePivot.rotation.x = -1.32;
          f.midPivot.rotation.x = -1.34;
          f.tipPivot.rotation.x = -0.95;
        }
        thumbBase.position.set(thumbXSign * 0.037, -0.026, 0.002);
        thumbBase.rotation.set(-1.12, thumbXSign * 0.42, thumbXSign * 0.62);
        thumbTip.rotation.set(-0.78, 0, -thumbXSign * 0.25);
      }
    };

    root.scale.setScalar(1.06);
    applyCurl("overhand");
    return { root, wristAnchor, applyCurl };
  };

  const handL = buildHand(-1);
  const handR = buildHand(1);
  athlete.add(
    handL.root,
    handR.root,
    uArmL,
    uArmR,
    foreArmL,
    foreArmR,
    thighL,
    thighR,
    calfL,
    calfR,
    footL,
    footR
  );

  // Direct 3D pulsing muscle-glow controller ("নিভে জ্বলে" right on the real sculpted 3D muscles!)
  const tmpColor = new THREE.Color();
  const groupKeys = Object.keys(groupMats) as Exclude<MuscleHighlight, "none">[];
  const setActiveMuscles = (active: MuscleHighlight, eased: number, nowMs: number) => {
    const heartbeat = 0.5 + 0.5 * Math.sin(nowMs * 0.0062);
    const fire = Math.max(0, Math.min(1, eased * 0.65 + heartbeat * 0.55));

    for (const k of groupKeys) {
      const m = groupMats[k];
      if (k === active) {
        const pal = MUSCLE_PALETTES[k];
        tmpColor.lerpColors(pal.base, pal.peak, fire);
        m.color.copy(tmpColor);
        m.emissive.copy(pal.emissive);
        m.emissiveIntensity = 0.22 + fire * 0.92;
      } else {
        m.color.copy(REST_COLOR);
        m.emissive.copy(REST_EMISSIVE);
        m.emissiveIntensity = 0.14;
      }
    }
  };

  return {
    athlete,
    headGroup,
    neckGroup,
    torsoGroup,
    uArmL,
    uArmR,
    foreArmL,
    foreArmR,
    thighL,
    thighR,
    calfL,
    calfR,
    footL,
    footR,
    shCapL,
    shCapR,
    elL,
    elR,
    wrL,
    wrR,
    knL,
    knR,
    handL,
    handR,
    setActiveMuscles,
  };
}
