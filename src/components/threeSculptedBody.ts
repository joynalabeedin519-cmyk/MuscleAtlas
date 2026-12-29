import * as THREE from "three";

export interface EcorchePBRSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

/**
 * Volume-preserving Taubin smoothing pass on a grid-lofted BufferGeometry.
 * Welds UV seam columns (ix = 0 and ix = segs) so ZERO vertical crease appears.
 */
function smoothLoftVertices(
  positions: Float32Array,
  rings: number,
  segs: number,
  poleBottomIdx: number,
  poleTopIdx: number,
  iterations = 4,
  lambda = 0.44,
  mu = -0.45
) {
  const rowLen = segs + 1;
  const totalVerts = positions.length / 3;
  const temp = new Float32Array(positions.length);

  const stepPass = (factor: number) => {
    temp.set(positions);
    for (let iy = 0; iy <= rings; iy++) {
      for (let ix = 0; ix < segs; ix++) {
        const idx = iy * rowLen + ix;
        const leftIdx = iy * rowLen + ((ix - 1 + segs) % segs);
        const rightIdx = iy * rowLen + ((ix + 1) % segs);

        let sx = positions[leftIdx * 3] + positions[rightIdx * 3];
        let sy = positions[leftIdx * 3 + 1] + positions[rightIdx * 3 + 1];
        let sz = positions[leftIdx * 3 + 2] + positions[rightIdx * 3 + 2];
        let count = 2;

        if (iy > 0) {
          const downIdx = (iy - 1) * rowLen + ix;
          sx += positions[downIdx * 3];
          sy += positions[downIdx * 3 + 1];
          sz += positions[downIdx * 3 + 2];
          count++;
        } else if (poleBottomIdx >= 0) {
          sx += positions[poleBottomIdx * 3];
          sy += positions[poleBottomIdx * 3 + 1];
          sz += positions[poleBottomIdx * 3 + 2];
          count++;
        }

        if (iy < rings) {
          const upIdx = (iy + 1) * rowLen + ix;
          sx += positions[upIdx * 3];
          sy += positions[upIdx * 3 + 1];
          sz += positions[upIdx * 3 + 2];
          count++;
        } else if (poleTopIdx >= 0) {
          sx += positions[poleTopIdx * 3];
          sy += positions[poleTopIdx * 3 + 1];
          sz += positions[poleTopIdx * 3 + 2];
          count++;
        }

        const nx = positions[idx * 3] + factor * (sx / count - positions[idx * 3]);
        const ny = positions[idx * 3 + 1] + factor * (sy / count - positions[idx * 3 + 1]);
        const nz = positions[idx * 3 + 2] + factor * (sz / count - positions[idx * 3 + 2]);
        temp[idx * 3] = nx;
        temp[idx * 3 + 1] = ny;
        temp[idx * 3 + 2] = nz;

        if (ix === 0) {
          const seamIdx = iy * rowLen + segs;
          temp[seamIdx * 3] = nx;
          temp[seamIdx * 3 + 1] = ny;
          temp[seamIdx * 3 + 2] = nz;
        }
      }
    }

    if (poleBottomIdx >= 0 && poleBottomIdx < totalVerts) {
      let bx = 0;
      let by = 0;
      let bz = 0;
      for (let ix = 0; ix < segs; ix++) {
        bx += positions[ix * 3];
        by += positions[ix * 3 + 1];
        bz += positions[ix * 3 + 2];
      }
      temp[poleBottomIdx * 3] = positions[poleBottomIdx * 3] + factor * (bx / segs - positions[poleBottomIdx * 3]);
      temp[poleBottomIdx * 3 + 1] = positions[poleBottomIdx * 3 + 1] + factor * (by / segs - positions[poleBottomIdx * 3 + 1]);
      temp[poleBottomIdx * 3 + 2] = positions[poleBottomIdx * 3 + 2] + factor * (bz / segs - positions[poleBottomIdx * 3 + 2]);
    }

    if (poleTopIdx >= 0 && poleTopIdx < totalVerts) {
      const base = rings * rowLen;
      let tx = 0;
      let ty = 0;
      let tz = 0;
      for (let ix = 0; ix < segs; ix++) {
        tx += positions[(base + ix) * 3];
        ty += positions[(base + ix) * 3 + 1];
        tz += positions[(base + ix) * 3 + 2];
      }
      temp[poleTopIdx * 3] = positions[poleTopIdx * 3] + factor * (tx / segs - positions[poleTopIdx * 3]);
      temp[poleTopIdx * 3 + 1] = positions[poleTopIdx * 3 + 1] + factor * (ty / segs - positions[poleTopIdx * 3 + 1]);
      temp[poleTopIdx * 3 + 2] = positions[poleTopIdx * 3 + 2] + factor * (tz / segs - positions[poleTopIdx * 3 + 2]);
    }

    positions.set(temp);
  };

  for (let i = 0; i < iterations; i++) {
    stepPass(lambda);
    stepPass(mu);
  }
}

/**
 * High-resolution seamless parametric BufferGeometry lofter with averaged seam normals
 * and tangent computation ready for crisp tangent-space normal maps!
 */
function buildLoftGeometry(
  rings: number,
  segs: number,
  evalPoint: (v: number, theta: number) => [number, number, number],
  capTop = true,
  capBottom = true,
  smoothIters = 4,
  poleOffset = 0
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= rings; iy++) {
    const v = iy / rings;
    for (let ix = 0; ix <= segs; ix++) {
      const u = ix / segs;
      const theta = u * Math.PI * 2;
      const [x, y, z] = evalPoint(v, theta);
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  const rowLen = segs + 1;
  for (let iy = 0; iy < rings; iy++) {
    for (let ix = 0; ix < segs; ix++) {
      const a = iy * rowLen + ix;
      const b = a + 1;
      const c = (iy + 1) * rowLen + ix;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  let poleBottomIdx = -1;
  if (capBottom) {
    let sx = 0;
    let sy = 0;
    let sz = 0;
    for (let ix = 0; ix < segs; ix++) {
      sx += positions[ix * 3];
      sy += positions[ix * 3 + 1];
      sz += positions[ix * 3 + 2];
    }
    poleBottomIdx = positions.length / 3;
    positions.push(sx / segs, sy / segs - poleOffset, sz / segs);
    uvs.push(0.5, 0);
    for (let ix = 0; ix < segs; ix++) indices.push(poleBottomIdx, ix + 1, ix);
  }

  let poleTopIdx = -1;
  if (capTop) {
    const base = rings * rowLen;
    let sx = 0;
    let sy = 0;
    let sz = 0;
    for (let ix = 0; ix < segs; ix++) {
      sx += positions[(base + ix) * 3];
      sy += positions[(base + ix) * 3 + 1];
      sz += positions[(base + ix) * 3 + 2];
    }
    poleTopIdx = positions.length / 3;
    positions.push(sx / segs, sy / segs + poleOffset, sz / segs);
    uvs.push(0.5, 1);
    for (let ix = 0; ix < segs; ix++) indices.push(poleTopIdx, base + ix, base + ix + 1);
  }

  const posArr = new Float32Array(positions);
  if (smoothIters > 0) smoothLoftVertices(posArr, rings, segs, poleBottomIdx, poleTopIdx, smoothIters);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const normAttr = geo.getAttribute("normal") as THREE.BufferAttribute;
  for (let iy = 0; iy <= rings; iy++) {
    const i0 = iy * rowLen;
    const i1 = iy * rowLen + segs;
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
 * Conformal surface muscle highlight patch sampled off the exact parent surface.
 */
export function buildConformalPatchGeo(
  evalPoint: (v: number, theta: number) => [number, number, number],
  vMin: number,
  vMax: number,
  thetaMin: number,
  thetaMax: number,
  offset = 0.0042,
  vSegs = 18,
  uSegs = 18
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const epsV = 0.006;
  const epsT = 0.016;

  const p0 = new THREE.Vector3();
  const pv = new THREE.Vector3();
  const pt = new THREE.Vector3();
  const dv = new THREE.Vector3();
  const dt = new THREE.Vector3();
  const n = new THREE.Vector3();

  for (let iy = 0; iy <= vSegs; iy++) {
    const wRaw = iy / vSegs;
    for (let ix = 0; ix <= uSegs; ix++) {
      const uRaw = ix / uSegs;
      const v = vMin + (vMax - vMin) * wRaw;
      const th = thetaMin + (thetaMax - thetaMin) * uRaw;

      const c0 = evalPoint(Math.max(0.002, Math.min(0.998, v)), th);
      const cv = evalPoint(Math.max(0.002, Math.min(0.998, v + epsV)), th);
      const ct = evalPoint(Math.max(0.002, Math.min(0.998, v)), th + epsT);

      p0.set(c0[0], c0[1], c0[2]);
      pv.set(cv[0], cv[1], cv[2]);
      pt.set(ct[0], ct[1], ct[2]);

      dv.subVectors(pv, p0);
      dt.subVectors(pt, p0);
      n.crossVectors(dv, dt);
      if (n.lengthSq() < 1e-9) n.set(Math.sin(th), 0, Math.cos(th));
      else n.normalize();
      if (n.x * Math.sin(th) + n.z * Math.cos(th) < 0) n.negate();

      const edgeFade = Math.sin(uRaw * Math.PI) * Math.sin(wRaw * Math.PI);
      const d = offset * (0.35 + 0.65 * Math.pow(edgeFade, 0.4));
      positions.push(p0.x + n.x * d, p0.y + n.y * d, p0.z + n.z * d);
      uvs.push(uRaw, wRaw);
    }
  }

  const row = uSegs + 1;
  for (let iy = 0; iy < vSegs; iy++) {
    for (let ix = 0; ix < uSegs; ix++) {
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
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

const gauss = (x: number, mu: number, sigma: number) =>
  Math.exp(-Math.pow((x - mu) / sigma, 2));

const smoothstep = (e0: number, e1: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

const smoothPos = (x: number, k = 0.12) => 0.5 * (x + Math.sqrt(x * x + k * k));
const smoothAbs = (x: number, k = 0.1) => Math.sqrt(x * x + k * k) - k * 0.65;

const angDiff = (a: number, b: number) => {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
};

const domeEnv = (v: number, endWidth = 0.15): number => {
  if (v < endWidth) {
    const t = Math.max(0, Math.min(1, v / endWidth));
    return Math.max(0.06, Math.sin(t * Math.PI * 0.5));
  }
  if (v > 1 - endWidth) {
    const t = Math.max(0, Math.min(1, (1 - v) / endWidth));
    return Math.max(0.06, Math.sin(t * Math.PI * 0.5));
  }
  return 1.0;
};

// ══════════════════════════════════════════════════════════════════════
// 1. SCULPTED ANATOMICAL 3D GEOMETRIES (Yacine Brinis Ecorché Silhouette)
// ══════════════════════════════════════════════════════════════════════

/** Sculpted anatomical head with brow ridge, eye sockets, nose bridge, cheekbones, jawline & chin */
export function buildSculptedHeadGeo(): THREE.BufferGeometry {
  return buildLoftGeometry(
    44,
    48,
    (v, theta) => {
      const phi = -Math.PI * 0.495 + v * Math.PI * 0.99;
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const absSin = smoothAbs(sinT, 0.06);

      let rx = 0.088;
      let rz = 0.104;
      const y = sinP * 0.118 + 0.012;

      const jawTaper = smoothstep(-0.04, -0.84, sinP);
      rx *= 1 - jawTaper * 0.34;
      rz *= 1 - jawTaper * 0.14;

      const craniumFull = gauss(sinP, 0.32, 0.54);
      rx *= 1 + craniumFull * 0.07;

      const front = smoothPos(cosT, 0.14);
      const back = smoothPos(-cosT, 0.14);

      // Facial anatomical landmarks matching the silver-clay ecorché turnaround sheet
      const brow = gauss(sinP, 0.19, 0.13) * front * front * 0.01;
      const eyeSocket =
        gauss(sinP, 0.02, 0.12) * gauss(absSin, 0.34, 0.15) * front * -0.011;
      const noseBridge =
        gauss(sinP, -0.05, 0.18) * gauss(angDiff(theta, 0), 0, 0.14) * front * 0.017;
      const noseTip =
        gauss(sinP, -0.22, 0.09) * gauss(angDiff(theta, 0), 0, 0.16) * front * 0.014;
      const cheekbones =
        gauss(sinP, -0.14, 0.13) * gauss(absSin, 0.62, 0.18) * front * 0.009;
      const jawCorner =
        gauss(sinP, -0.45, 0.18) * gauss(absSin, 0.72, 0.18) * 0.008;
      const lips =
        gauss(sinP, -0.44, 0.1) * gauss(angDiff(theta, 0), 0, 0.24) * front * 0.008;
      const chinPush =
        gauss(sinP, -0.68, 0.24) * gauss(angDiff(theta, 0), 0, 0.3) * front * 0.02;
      const occiput = gauss(sinP, 0.06, 0.48) * back * 0.013;

      const x = sinT * (rx * cosP + cheekbones * 0.55 + jawCorner);
      const z = cosT * rz * cosP + brow + eyeSocket + noseBridge + noseTip + lips + chinPush - occiput;
      return [x, y, z];
    },
    true,
    true,
    3,
    0.001
  );
}

/** Sculpted muscular neck with rounded dome ends tucked inside traps & cranium */
export function buildSculptedNeckGeo(): THREE.BufferGeometry {
  return buildLoftGeometry(
    28,
    36,
    (v, theta) => {
      const y = -0.5 + v;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const env = domeEnv(v, 0.12);
      const baseCurve = smoothstep(0.6, 0.08, v);
      const rx = (0.056 + baseCurve * 0.024) * env;
      const rz = (0.06 + baseCurve * 0.018) * env;

      const scmAngle = 0.6 - v * 0.16;
      const scm =
        (gauss(angDiff(theta, scmAngle), 0, 0.24) +
          gauss(angDiff(theta, -scmAngle), 0, 0.24)) *
        0.0055 *
        Math.sin(v * Math.PI);
      const nape = gauss(angDiff(theta, Math.PI), 0, 0.7) * baseCurve * 0.01 * env;
      return [sinT * (rx + scm), y, cosT * (rz + scm + nape)];
    },
    true,
    true,
    3,
    0.002
  );
}

/** Master Torso Evaluator (y in [-0.34, +0.295]) — lean athletic ecorché silhouette */
export function evalTorsoSurface(v: number, theta: number): [number, number, number] {
  const y = -0.34 + v * 0.635;
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const absSin = smoothAbs(sinT, 0.1);
  const front = smoothstep(-0.22, 0.56, cosT);
  const back = smoothstep(-0.22, 0.56, -cosT);
  const env = domeEnv(v, 0.15);

  const rx =
    (0.132 +
      0.062 * smoothstep(-0.08, 0.17, y) -
      0.018 * gauss(y, -0.095, 0.095) + // heroic lean waist taper
      0.019 * gauss(y, -0.22, 0.1)) *
    (1 - smoothstep(0.19, 0.295, y) * 0.44);

  const rz =
    (0.099 +
      0.019 * smoothstep(-0.06, 0.15, y) -
      0.006 * gauss(y, -0.1, 0.095) +
      0.011 * gauss(y, -0.22, 0.1)) *
    (1 - smoothstep(0.19, 0.295, y) * 0.36);

  const sq = 0.05 * smoothstep(-0.04, 0.16, y);
  const xBase = sinT * rx * (1 + sq * cosT * cosT);
  const zBase = cosT * rz * (1 + sq * sinT * sinT);

  // Broad sleek athletic anatomical relief (fine striations live in the Sobel normal map!)
  const pecY = gauss(y, 0.126, 0.078);
  const pecSide = gauss(absSin, 0.5, 0.38);
  const pecBulge = pecY * pecSide * front * 0.019;
  const sternumCleft = gauss(y, 0.126, 0.095) * gauss(angDiff(theta, 0), 0, 0.2) * -0.007;
  const pecShelf = gauss(y, 0.06, 0.025) * pecSide * front * -0.0055;

  const abMask =
    smoothstep(-0.155, -0.09, y) *
    (1 - smoothstep(0.055, 0.095, y)) *
    Math.pow(front, 1.35);
  const abWave = Math.cos(((y + 0.086) / 0.068) * Math.PI * 2);
  const abRow = 0.5 + 0.5 * abWave;
  const abCols = gauss(absSin, 0.24, 0.15);
  const lineaAlba = gauss(angDiff(theta, 0), 0, 0.11) * -0.005;
  const abBulge = abMask * (abRow * abCols * 0.0085 + lineaAlba);

  const oblique = gauss(y, -0.062, 0.082) * gauss(absSin, 0.86, 0.26) * (0.0085 + 0.002 * front);
  const trapY = gauss(y, 0.215, 0.068);
  const trapBack = (0.65 * back + 0.35 * absSin) * trapY * 0.02;

  const spineZone = smoothstep(-0.22, -0.14, y) * (1 - smoothstep(0.18, 0.25, y));
  const spineFurrow = spineZone * gauss(angDiff(theta, Math.PI), 0, 0.16) * -0.011;
  const erector = gauss(y, -0.02, 0.125) * gauss(absSin, 0.27, 0.19) * back * 0.012;

  const latY = gauss(y, 0.084, 0.105);
  const latSide = gauss(absSin, 0.84, 0.29);
  const latWingX = latY * latSide * (0.021 + 0.008 * back);
  const latWingZ = latY * gauss(absSin, 0.58, 0.34) * back * 0.013;

  const rhomY = gauss(y, 0.148, 0.072);
  const rhomSide = gauss(absSin, 0.44, 0.26);
  const rhomBulge = rhomY * rhomSide * back * 0.013;

  const gluteY = gauss(y, -0.225, 0.084);
  const gluteLobe = gluteY * gauss(absSin, 0.44, 0.31) * back * 0.023;
  const gluteCleft = gluteY * gauss(angDiff(theta, Math.PI), 0, 0.16) * -0.011;
  const gluteX = gluteY * absSin * 0.009;

  const muscleFade = smoothstep(0.03, 0.17, v) * smoothstep(0.97, 0.84, v);
  const dx = sinT * (latWingX + oblique + gluteX + pecBulge * 0.12) * muscleFade;
  const dz =
    (pecBulge + sternumCleft + pecShelf + abBulge -
      (erector + latWingZ + rhomBulge + gluteLobe + spineFurrow + gluteCleft + trapBack * 0.42)) *
    muscleFade;
  const dy = trapBack * 0.56 * smoothstep(0.15, 0.25, y) * muscleFade;

  return [(xBase + dx) * env, y + dy, (zBase + dz) * env];
}

export function buildSculptedTorsoGeo(): THREE.BufferGeometry {
  return buildLoftGeometry(64, 68, evalTorsoSurface, true, true, 3, 0.002);
}

/** Master Upper Arm Evaluator (y in [-0.5, +0.5], elbow -> shoulder) */
export function evalUpperArmSurface(
  v: number,
  theta: number,
  sideSign: -1 | 1 = 1
): [number, number, number] {
  const y = -0.5 + v;
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const front = smoothstep(-0.2, 0.6, cosT);
  const back = smoothstep(-0.2, 0.6, -cosT);
  const outerSide = smoothstep(-0.2, 0.72, sideSign * sinT);

  const env = domeEnv(v, 0.15);
  const muscleFade = smoothstep(0.04, 0.19, v) * smoothstep(0.96, 0.82, v);

  const r = 0.046 + 0.013 * smoothstep(0.12, 0.64, v) + 0.016 * gauss(v, 0.8, 0.27);
  const deltCap = gauss(v, 0.78, 0.25) * (0.01 + 0.009 * outerSide) * muscleFade;
  const deltInsert = gauss(v, 0.62, 0.08) * outerSide * -0.0028 * muscleFade;
  const bicepPeak = gauss(v, 0.43, 0.26) * front * 0.014 * muscleFade;
  const tricepPeak = gauss(v, 0.54, 0.26) * back * 0.013 * muscleFade;
  const tricepLat = gauss(v, 0.51, 0.24) * outerSide * back * 0.006 * muscleFade;
  const sideGroove = gauss(v, 0.45, 0.27) * gauss(cosT, 0, 0.28) * -0.0034 * muscleFade;

  const rx = (r + deltCap + deltInsert + tricepLat * 0.5 + sideGroove) * env;
  const rz = (r * 1.02 + deltCap * 0.45 + bicepPeak + tricepPeak) * env;
  const xShift = sideSign * gauss(v, 0.78, 0.25) * 0.006 * env;

  return [sinT * rx + xShift, y, cosT * rz];
}

export function buildSculptedUpperArmGeo(sideSign: -1 | 1): THREE.BufferGeometry {
  return buildLoftGeometry(44, 42, (v, th) => evalUpperArmSurface(v, th, sideSign), true, true, 3, 0.002);
}

/** Master Forearm Evaluator (y in [-0.5, +0.5], wrist -> elbow) */
export function evalForearmSurface(v: number, theta: number): [number, number, number] {
  const y = -0.5 + v;
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const front = smoothstep(-0.22, 0.62, cosT);
  const absSin = smoothAbs(sinT, 0.12);

  const env = domeEnv(v, 0.15);
  const muscleFade = smoothstep(0.05, 0.2, v) * smoothstep(0.95, 0.8, v);

  const r = 0.025 + 0.022 * smoothstep(0.1, 0.74, v) + 0.008 * gauss(v, 0.68, 0.24);
  const belly = gauss(v, 0.66, 0.25) * (0.0055 * absSin + 0.004 * front) * muscleFade;
  const wristOval = 1 - smoothstep(0.08, 0.45, v);

  const rx = (r + belly + wristOval * 0.003) * env;
  const rz = (r + belly * 0.8 - wristOval * 0.003) * env;
  return [sinT * rx, y, cosT * rz];
}

export function buildSculptedForearmGeo(): THREE.BufferGeometry {
  return buildLoftGeometry(36, 36, evalForearmSurface, true, true, 3, 0.002);
}

/** Master Thigh Evaluator (y in [-0.5, +0.5], knee -> hip) */
export function evalThighSurface(
  v: number,
  theta: number,
  sideSign: -1 | 1 = 1
): [number, number, number] {
  const y = -0.5 + v;
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const front = smoothstep(-0.22, 0.6, cosT);
  const back = smoothstep(-0.22, 0.6, -cosT);
  const outer = smoothstep(-0.2, 0.68, sideSign * sinT);
  const inner = smoothstep(-0.2, 0.68, -sideSign * sinT);

  const env = domeEnv(v, 0.16);
  const muscleFade = smoothstep(0.05, 0.2, v) * smoothstep(0.95, 0.8, v);

  const r = 0.053 + 0.03 * smoothstep(0.12, 0.78, v) + 0.011 * gauss(v, 0.56, 0.34);
  const outerSweep = gauss(v, 0.52, 0.27) * outer * 0.014 * muscleFade;
  const quadFront = gauss(v, 0.48, 0.27) * front * 0.013 * muscleFade;
  const teardrop = gauss(v, 0.26, 0.16) * inner * front * 0.009 * muscleFade;
  const ham = gauss(v, 0.52, 0.27) * back * 0.013 * muscleFade;
  const quadGroove = gauss(v, 0.44, 0.29) * gauss(cosT, 0, 0.26) * -0.0025 * muscleFade;

  const rx = (r + outerSweep + teardrop * 0.6 + quadGroove) * env;
  const rz = (r * 1.03 + quadFront + ham) * env;
  return [sinT * rx, y, cosT * rz];
}

export function buildSculptedThighGeo(sideSign: -1 | 1): THREE.BufferGeometry {
  return buildLoftGeometry(48, 44, (v, th) => evalThighSurface(v, th, sideSign), true, true, 3, 0.002);
}

/** Master Calf Evaluator (y in [-0.5, +0.5], ankle -> knee) — crisp athletic diamond calf tapering into Achilles! */
export function evalCalfSurface(v: number, theta: number): [number, number, number] {
  const y = -0.5 + v;
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const front = smoothstep(-0.22, 0.66, cosT);
  const back = smoothstep(-0.22, 0.62, -cosT);
  const absSin = smoothAbs(sinT, 0.12);

  const env = domeEnv(v, 0.15);
  const muscleFade = smoothstep(0.05, 0.2, v) * smoothstep(0.95, 0.8, v);

  // Sleek Achilles ankle tapering boldly into high diamond gastrocnemius
  const r = 0.025 + 0.023 * smoothstep(0.14, 0.72, v) + 0.007 * gauss(v, 0.8, 0.24);
  const gastrocY = gauss(v, 0.64, 0.21);
  const twinLobe = gauss(absSin, 0.42, 0.34);
  const gastrocCleft = gauss(angDiff(theta, Math.PI), 0, 0.16) * -0.0038;
  const gastrocBack = gastrocY * back * (0.017 * twinLobe + gastrocCleft) * muscleFade;
  const gastrocWide = gastrocY * absSin * 0.01 * muscleFade;
  const shin = gauss(v, 0.46, 0.36) * front * 0.003 * muscleFade;

  const rx = (r + gastrocWide) * env;
  const rz = (r + gastrocBack + shin) * env;
  return [sinT * rx, y, cosT * rz];
}

export function buildSculptedCalfGeo(): THREE.BufferGeometry {
  return buildLoftGeometry(40, 38, evalCalfSurface, true, true, 3, 0.002);
}

/** Sculpted anatomical foot along +Z */
export function buildSculptedFootGeo(): THREE.BufferGeometry {
  return buildLoftGeometry(
    30,
    28,
    (v, theta) => {
      const z = -0.072 + v * 0.205;
      const sinT = -Math.sin(theta);
      const cosT = Math.cos(theta);
      const up = smoothPos(cosT, 0.16);
      const down = smoothPos(-cosT, 0.16);
      const env = domeEnv(v, 0.18);
      const width = (0.035 + 0.013 * smoothstep(0.24, 0.74, v)) * env;
      const dorsalH =
        (0.035 + 0.016 * gauss(v, 0.26, 0.26) - 0.017 * smoothstep(0.45, 0.9, v)) * env;
      const archLift = gauss(v, 0.42, 0.16) * 0.01 * down;
      const soleDepth = 0.019 * env;
      return [sinT * width, (up * dorsalH - down * soleDepth) * 0.96 + archLift, z];
    },
    true,
    true,
    3,
    0
  );
}

// ══════════════════════════════════════════════════════════════════════
// 2. HEIGHTFIELD -> SOBEL TANGENT-SPACE NORMAL MAP + PBR ECORCHÉ ENGINE
// ══════════════════════════════════════════════════════════════════════

function wrapBlob(
  ctx: CanvasRenderingContext2D,
  w: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  colorIn: string,
  colorOut: string,
  rot = 0
) {
  for (const ox of [-w, 0, w]) {
    const x = cx + ox;
    if (x + Math.max(rx, ry) * 1.4 < 0 || x - Math.max(rx, ry) * 1.4 > w) continue;
    ctx.save();
    ctx.translate(x, cy);
    if (rot !== 0) ctx.rotate(rot);
    ctx.scale(rx, ry);
    const g = ctx.createRadialGradient(0, 0, 0.04, 0, 0, 1);
    g.addColorStop(0.0, colorIn);
    g.addColorStop(1.0, colorOut);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function wrapLine(
  ctx: CanvasRenderingContext2D,
  w: number,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  width: number,
  strokeStyle: string
) {
  for (const ox of [-w, 0, w]) {
    ctx.save();
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x0 + ox, y0);
    ctx.quadraticCurveTo(cx + ox, cy, x1 + ox, y1);
    ctx.stroke();
    ctx.restore();
  }
}

/** Paint a tight fanned bundle of sculpted muscle fibers into the heightfield! */
function wrapFiberFan(
  ctx: CanvasRenderingContext2D,
  w: number,
  xA0: number,
  yA0: number,
  xA1: number,
  yA1: number,
  xB0: number,
  yB0: number,
  xB1: number,
  yB1: number,
  count: number,
  lineW: number,
  hiAlpha: number,
  loAlpha: number
) {
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const sx = xA0 + (xA1 - xA0) * t;
    const sy = yA0 + (yA1 - yA0) * t;
    const ex = xB0 + (xB1 - xB0) * t;
    const ey = yB0 + (yB1 - yB0) * t;
    const mx = (sx + ex) * 0.5;
    const my = (sy + ey) * 0.5 + (t - 0.5) * 8;
    // Alternate crisp bright fiber ridge + dark inter-fascicle groove
    wrapLine(
      ctx,
      w,
      sx,
      sy,
      mx,
      my,
      ex,
      ey,
      lineW,
      i % 2 === 0 ? `rgba(255,255,255,${hiAlpha})` : `rgba(0,0,0,${loAlpha})`
    );
  }
}

/**
 * Generates synchronized Albedo (classic silver-slate ZBrush ecorché clay),
 * Sobel tangent-space NormalMap (real 3D grazing light across every muscle fiber & crease!),
 * and RoughnessMap (satin clay bellies vs matte fascia valleys).
 */
function buildEcorchePBRMaps(
  width: number,
  height: number,
  paintHeight: (hCtx: CanvasRenderingContext2D, w: number, h: number) => void,
  paintAlbedoOverlay: (aCtx: CanvasRenderingContext2D, w: number, h: number) => void,
  normalStrength = 4.2
): EcorchePBRSet {
  const hCanvas = document.createElement("canvas");
  hCanvas.width = width;
  hCanvas.height = height;
  const hCtx = hCanvas.getContext("2d")!;
  hCtx.fillStyle = "rgb(128,128,128)";
  hCtx.fillRect(0, 0, width, height);
  paintHeight(hCtx, width, height);

  const hData = hCtx.getImageData(0, 0, width, height).data;

  // Build Albedo directly from heightfield (AO crevices = dark pewter, crests = luminous silver clay!)
  const aCanvas = document.createElement("canvas");
  aCanvas.width = width;
  aCanvas.height = height;
  const aCtx = aCanvas.getContext("2d")!;
  const aImg = aCtx.createImageData(width, height);
  const aData = aImg.data;

  // Build Roughness directly from heightfield (crevices = matte 0.72, bellies = satin 0.34!)
  const rCanvas = document.createElement("canvas");
  rCanvas.width = width;
  rCanvas.height = height;
  const rCtx = rCanvas.getContext("2d")!;
  const rImg = rCtx.createImageData(width, height);
  const rData = rImg.data;

  // Build tangent-space Normal Map via seamless-X 3×3 Sobel derivative
  const nCanvas = document.createElement("canvas");
  nCanvas.width = width;
  nCanvas.height = height;
  const nCtx = nCanvas.getContext("2d")!;
  const nImg = nCtx.createImageData(width, height);
  const nData = nImg.data;

  const sampleH = (x: number, y: number): number => {
    const wx = ((x % width) + width) % width;
    const wy = Math.max(0, Math.min(height - 1, y));
    return hData[(wy * width + wx) * 4] / 255;
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const h = hData[i] / 255;

      // Rich ZBrush monochrome silver-slate ecorché clay curve (dramatic AO valleys!)
      const tone = Math.pow(h, 0.85);
      const baseR = Math.round(28 + tone * 162);
      const baseG = Math.round(31 + tone * 166);
      const baseB = Math.round(37 + tone * 172);
      aData[i] = Math.min(255, baseR);
      aData[i + 1] = Math.min(255, baseG);
      aData[i + 2] = Math.min(255, baseB);
      aData[i + 3] = 255;

      // Satin muscle belly vs matte deep fascia groove
      const rough = Math.round((0.76 - tone * 0.42) * 255);
      rData[i] = rough;
      rData[i + 1] = rough;
      rData[i + 2] = rough;
      rData[i + 3] = 255;

      // Sobel gradient (seamless wrap horizontally across UV seam!)
      const tl = sampleH(x - 1, y - 1);
      const t = sampleH(x, y - 1);
      const tr = sampleH(x + 1, y - 1);
      const l = sampleH(x - 1, y);
      const r = sampleH(x + 1, y);
      const bl = sampleH(x - 1, y + 1);
      const b = sampleH(x, y + 1);
      const br = sampleH(x + 1, y + 1);

      const dX = (tr + 2 * r + br - (tl + 2 * l + bl)) * normalStrength;
      const dY = (bl + 2 * b + br - (tl + 2 * t + tr)) * normalStrength;
      const nx = -dX;
      const ny = dY;
      const nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);

      nData[i] = Math.round((nx * invLen * 0.5 + 0.5) * 255);
      nData[i + 1] = Math.round((ny * invLen * 0.5 + 0.5) * 255);
      nData[i + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
      nData[i + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  paintAlbedoOverlay(aCtx, width, height);
  rCtx.putImageData(rImg, 0, 0);
  nCtx.putImageData(nImg, 0, 0);

  const map = new THREE.CanvasTexture(aCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;

  const normalMap = new THREE.CanvasTexture(nCanvas);
  normalMap.colorSpace = THREE.NoColorSpace;
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.ClampToEdgeWrapping;

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;

  return { map, normalMap, roughnessMap };
}

/** 1. HEAD ECORCHÉ PBR (exact Yacine Brinis sculpted face, cheekbones, masseter, jaw & temporalis!) */
export function buildHeadEcorchePBR(): EcorchePBRSet {
  return buildEcorchePBRMaps(
    512,
    256,
    (ctx, w) => {
      // Forehead / frontalis + cranium crown
      wrapBlob(ctx, w, 0, 82, 54, 34, "rgba(245,245,245,0.45)", "rgba(128,128,128,0)");
      wrapFiberFan(ctx, w, -34, 70, 34, 70, -40, 102, 40, 102, 8, 2.5, 0.25, 0.22);
      // Brow ridge & deep orbital sockets
      wrapLine(ctx, w, -44, 112, 0, 118, 44, 112, 8, "rgba(255,255,255,0.45)");
      wrapBlob(ctx, w, 30, 126, 22, 14, "rgba(12,12,12,0.8)", "rgba(128,128,128,0)");
      wrapBlob(ctx, w, w - 30, 126, 22, 14, "rgba(12,12,12,0.8)", "rgba(128,128,128,0)");
      // Sculpted closed statue eyeballs
      wrapBlob(ctx, w, 30, 126, 11, 8, "rgba(220,220,220,0.65)", "rgba(128,128,128,0)");
      wrapBlob(ctx, w, w - 30, 126, 11, 8, "rgba(220,220,220,0.65)", "rgba(128,128,128,0)");
      // Nose bridge & nostrils
      wrapLine(ctx, w, 0, 112, 0, 134, 0, 152, 9, "rgba(255,255,255,0.55)");
      wrapBlob(ctx, w, 12, 156, 7, 5, "rgba(18,18,18,0.7)", "rgba(128,128,128,0)");
      wrapBlob(ctx, w, w - 12, 156, 7, 5, "rgba(18,18,18,0.7)", "rgba(128,128,128,0)");
      // Zygomatic cheekbones & Masseter jaw muscle striations
      for (const side of [-1, 1]) {
        const cx = side === 1 ? 56 : w - 56;
        wrapBlob(ctx, w, cx, 144, 28, 12, "rgba(245,245,245,0.52)", "rgba(128,128,128,0)", side * -0.2);
        const mx = side === 1 ? 76 : w - 76;
        wrapBlob(ctx, w, mx, 174, 22, 26, "rgba(232,232,232,0.48)", "rgba(128,128,128,0)", side * 0.16);
        wrapFiberFan(ctx, w, mx - 14, 152, mx + 14, 152, mx - 12, 198, mx + 12, 198, 7, 2.2, 0.3, 0.32);
        // Hollow cheek groove & sharp jawline
        wrapLine(ctx, w, side === 1 ? 36 : w - 36, 158, side === 1 ? 58 : w - 58, 168, side === 1 ? 82 : w - 82, 152, 7, "rgba(15,15,15,0.55)");
        wrapLine(ctx, w, side === 1 ? 24 : w - 24, 206, side === 1 ? 66 : w - 66, 202, side === 1 ? 98 : w - 98, 180, 6, "rgba(255,255,255,0.38)");
        // Temporalis fan on side of skull
        const tx = side === 1 ? 104 : w - 104;
        wrapFiberFan(ctx, w, tx - 26, 78, tx + 26, 78, tx - 14, 124, tx + 14, 124, 9, 2.2, 0.22, 0.24);
      }
      // Lips & chin
      wrapLine(ctx, w, -22, 176, 0, 174, 22, 176, 6, "rgba(245,245,245,0.42)");
      wrapLine(ctx, w, -20, 180, 0, 180, 20, 180, 4, "rgba(12,12,12,0.75)");
      wrapBlob(ctx, w, 0, 198, 18, 14, "rgba(245,245,245,0.45)", "rgba(128,128,128,0)");
      // Subtle occiput / nape sculpting at back (x = 256)
      wrapBlob(ctx, w, 256, 152, 58, 28, "rgba(215,215,215,0.35)", "rgba(128,128,128,0)");
      wrapLine(ctx, w, 256, 168, 256, 210, 256, 248, 8, "rgba(16,16,16,0.5)");
    },
    () => {},
    4.0
  );
}

/** 2. NECK ECORCHÉ PBR (bold SCM V-cords + tracheal ridge + posterior nuchal cords!) */
export function buildNeckEcorchePBR(): EcorchePBRSet {
  return buildEcorchePBRMaps(
    256,
    256,
    (ctx, w) => {
      // Twin Sternocleidomastoid (SCM) diagonal V-cords from behind ears to sternum
      for (const side of [-1, 1]) {
        wrapLine(ctx, w, side * 48, 16, side * 26, 128, side * 12, 244, 18, "rgba(248,248,248,0.68)");
        wrapFiberFan(ctx, w, side * 40, 20, side * 56, 20, side * 6, 240, side * 20, 240, 5, 2.2, 0.34, 0.32);
        wrapLine(ctx, w, side * 32, 24, side * 14, 128, side * 4, 236, 6, "rgba(12,12,12,0.58)");
      }
      // Tracheal throat ridge & deep central sternal notch
      wrapLine(ctx, w, 0, 24, 0, 128, 0, 224, 9, "rgba(215,215,215,0.4)");
      wrapBlob(ctx, w, 0, 236, 14, 16, "rgba(10,10,10,0.7)", "rgba(128,128,128,0)");
      // Back nuchal columns flanking deep rear spine groove (x = 128)
      wrapLine(ctx, w, 128, 12, 128, 128, 128, 248, 10, "rgba(10,10,10,0.75)");
      wrapLine(ctx, w, 108, 16, 104, 128, 92, 244, 22, "rgba(242,242,242,0.58)");
      wrapLine(ctx, w, 148, 16, 152, 128, 164, 244, 22, "rgba(242,242,242,0.58)");
    },
    () => {},
    4.5
  );
}

/**
 * 3. TORSO ECORCHÉ PBR (1024×1024 HERO PIECE — exact Yacine Brinis front & back turnaround!)
 * UV: x=0/1024 (+Z front), x=256 (+X right), x=512 (-Z back), x=768 (-X left)
 * y=0 top (+0.295 neck), y=1024 bottom (-0.34 pelvis)
 */
export function buildTorsoEcorchePBR(): EcorchePBRSet {
  return buildEcorchePBRMaps(
    1024,
    1024,
    (ctx, w) => {
      // ════════════════ FRONT (+Z at x = 0 / 1024) ════════════════
      // Collarbone / Clavicles
      for (const side of [-1, 1]) {
        wrapLine(ctx, w, side * 14, 178, side * 96, 164, side * 188, 176, 16, "rgba(255,255,255,0.55)");
        wrapLine(ctx, w, side * 14, 194, side * 96, 180, side * 188, 192, 8, "rgba(14,14,14,0.62)");
      }
      // Sternum cleft & deep Linea Alba
      wrapLine(ctx, w, 0, 182, 0, 272, 0, 362, 20, "rgba(8,8,8,0.88)");
      wrapLine(ctx, w, 0, 362, 0, 540, 0, 740, 16, "rgba(10,10,10,0.82)");

      // Fanning Pectoralis Major striations (left & right mirrored!)
      for (const side of [-1, 1]) {
        wrapBlob(ctx, w, side * 96, 272, 92, 74, "rgba(255,255,255,0.62)", "rgba(128,128,128,0)", side * -0.06);
        wrapFiberFan(
          ctx,
          w,
          side * 16,
          198,
          side * 16,
          340,
          side * 198,
          208,
          side * 196,
          286,
          22,
          3.4,
          0.42,
          0.38
        );
        // Deep lower pectoral shelf crease + deltopectoral groove
        wrapLine(ctx, w, side * 12, 344, side * 102, 362, side * 196, 304, 16, "rgba(8,8,8,0.86)");
        wrapLine(ctx, w, side * 164, 178, side * 192, 232, side * 212, 294, 14, "rgba(8,8,8,0.82)");
      }

      // Chiseled 6-Pack Rectus Abdominis (3 rows × 2 columns + crisp horizontal tendinous inscriptions!)
      const abRows = [
        { y: 398, h: 42 },
        { y: 498, h: 44 },
        { y: 604, h: 48 },
      ];
      for (const r of abRows) {
        for (const side of [-1, 1]) {
          wrapBlob(ctx, w, side * 46, r.y, 40, r.h, "rgba(255,255,255,0.62)", "rgba(128,128,128,0)", side * 0.06);
          wrapFiberFan(ctx, w, side * 18, r.y - r.h * 0.72, side * 74, r.y - r.h * 0.72, side * 18, r.y + r.h * 0.72, side * 74, r.y + r.h * 0.72, 7, 2.2, 0.2, 0.18);
        }
        wrapLine(ctx, w, -94, r.y + r.h + 2, 0, r.y + r.h + 10, 94, r.y + r.h + 2, 14, "rgba(8,8,8,0.8)");
      }
      // Tapered lower ab V-belly
      for (const side of [-1, 1]) {
        wrapBlob(ctx, w, side * 32, 704, 30, 54, "rgba(235,235,235,0.45)", "rgba(128,128,128,0)", side * 0.26);
        // Deep semilunaris groove flanking 6-pack
        wrapLine(ctx, w, side * 96, 362, side * 102, 520, side * 80, 712, 13, "rgba(8,8,8,0.78)");
        // Interdigitating Serratus Anterior fingers hugging side ribcage
        for (let k = 0; k < 4; k++) {
          const sy = 368 + k * 40;
          wrapLine(ctx, w, side * 114, sy + 18, side * 164, sy, side * 212, sy - 22, 18, "rgba(248,248,248,0.58)");
          wrapLine(ctx, w, side * 114, sy + 32, side * 164, sy + 14, side * 212, sy - 8, 9, "rgba(10,10,10,0.76)");
        }
        // Sculpted External Oblique waves & sharp Apollo V-cut iliac furrow!
        wrapBlob(ctx, w, side * 170, 560, 60, 96, "rgba(245,245,245,0.52)", "rgba(128,128,128,0)", side * -0.18);
        wrapFiberFan(ctx, w, side * 124, 496, side * 212, 464, side * 104, 650, side * 192, 646, 12, 2.6, 0.24, 0.24);
        wrapLine(ctx, w, side * 192, 636, side * 134, 718, side * 52, 822, 18, "rgba(8,8,8,0.88)");
        wrapLine(ctx, w, side * 192, 622, side * 134, 704, side * 52, 808, 12, "rgba(248,248,248,0.42)");
      }

      // ════════════════ BACK (-Z at x = 512) ════════════════
      // Deep velvety median spinal furrow + thoracic vertebra ridge accents
      wrapLine(ctx, w, 512, 130, 512, 430, 512, 740, 26, "rgba(8,8,8,0.92)");
      for (let vy = 190; vy < 700; vy += 44) {
        wrapBlob(ctx, w, 512, vy, 12, 10, "rgba(195,195,195,0.34)", "rgba(128,128,128,0)");
      }

      for (const side of [-1, 1]) {
        // Signature Yacine Brinis BUTTERFLY TRAPEZIUS DIAMOND wrapping neck -> shoulders -> mid-back!
        wrapBlob(ctx, w, 512 + side * 66, 206, 82, 54, "rgba(255,255,255,0.62)", "rgba(128,128,128,0)", side * -0.32);
        wrapFiberFan(
          ctx,
          w,
          512 + side * 12,
          126,
          512 + side * 12,
          496,
          512 + side * 196,
          216,
          512 + side * 114,
          286,
          18,
          3.2,
          0.38,
          0.34
        );
        // Clean diamond border edge of lower trapezius
        wrapLine(ctx, w, 512 + side * 196, 240, 512 + side * 112, 378, 512 + side * 10, 502, 14, "rgba(8,8,8,0.88)");

        // Scapular Spine Ridge + Infraspinatus + Teres Minor/Major chevron plates!
        wrapLine(ctx, w, 512 + side * 98, 286, 512 + side * 158, 268, 512 + side * 218, 250, 12, "rgba(255,255,255,0.52)");
        wrapLine(ctx, w, 512 + side * 98, 298, 512 + side * 158, 280, 512 + side * 218, 262, 10, "rgba(8,8,8,0.84)");
        wrapBlob(ctx, w, 512 + side * 136, 336, 54, 40, "rgba(250,250,250,0.58)", "rgba(128,128,128,0)", side * -0.35);
        wrapFiberFan(ctx, w, 512 + side * 92, 306, 512 + side * 128, 376, 512 + side * 212, 268, 512 + side * 224, 316, 10, 2.5, 0.34, 0.3);
        wrapLine(ctx, w, 512 + side * 98, 398, 512 + side * 170, 368, 512 + side * 234, 336, 14, "rgba(8,8,8,0.86)");

        // Broad Sweeping Latissimus Dorsi V-Taper Wings
        wrapBlob(ctx, w, 512 + side * 176, 488, 76, 134, "rgba(248,248,248,0.54)", "rgba(128,128,128,0)", side * 0.24);
        wrapFiberFan(
          ctx,
          w,
          512 + side * 122,
          442,
          512 + side * 86,
          644,
          512 + side * 246,
          362,
          512 + side * 212,
          598,
          18,
          3.2,
          0.32,
          0.3
        );
        // Deep Thoracolumbar Fascia Diamond & Twin Erector Spinae columns!
        wrapLine(ctx, w, 512 + side * 14, 520, 512 + side * 66, 616, 512 + side * 42, 728, 14, "rgba(8,8,8,0.84)");
        wrapBlob(ctx, w, 512 + side * 44, 594, 34, 118, "rgba(255,255,255,0.58)", "rgba(128,128,128,0)");
        wrapFiberFan(ctx, w, 512 + side * 22, 480, 512 + side * 68, 480, 512 + side * 24, 712, 512 + side * 72, 712, 7, 2.5, 0.24, 0.24);

        // Sculpted Gluteus Medius + Gluteus Maximus lobes
        wrapBlob(ctx, w, 512 + side * 138, 726, 62, 48, "rgba(235,235,235,0.48)", "rgba(128,128,128,0)", side * 0.25);
        wrapLine(ctx, w, 512 + side * 42, 730, 512 + side * 124, 704, 512 + side * 196, 738, 16, "rgba(8,8,8,0.84)");
        wrapBlob(ctx, w, 512 + side * 98, 826, 86, 84, "rgba(255,255,255,0.62)", "rgba(128,128,128,0)");
        wrapFiberFan(
          ctx,
          w,
          512 + side * 20,
          752,
          512 + side * 38,
          898,
          512 + side * 176,
          778,
          512 + side * 178,
          896,
          14,
          3.0,
          0.28,
          0.26
        );
      }
      // Deep gluteal cleft
      wrapLine(ctx, w, 512, 742, 512, 848, 512, 956, 26, "rgba(6,6,6,0.95)");
    },
    (aCtx, w) => {
      // Minimal tasteful matte charcoal athletic compression brief over lower groin & rear center seam ONLY
      // Feathered softly with zero boxy edges so iliac V-cut, abs, glute cheeks & back anatomy stay crisp!
      aCtx.save();
      for (const ox of [0, w]) {
        const frontGrad = aCtx.createRadialGradient(ox, 905, 32, ox, 905, 195);
        frontGrad.addColorStop(0.0, "rgba(18,20,26,0.98)");
        frontGrad.addColorStop(0.55, "rgba(20,22,28,0.92)");
        frontGrad.addColorStop(0.78, "rgba(22,24,30,0.48)");
        frontGrad.addColorStop(1.0, "rgba(22,24,30,0)");
        aCtx.fillStyle = frontGrad;
        aCtx.beginPath();
        aCtx.ellipse(ox, 905, 178, 175, 0, 0, Math.PI * 2);
        aCtx.fill();
      }
      // Subtle contoured rear center seam coverage while sculpted glute cheeks stay clearly visible
      const rearGrad = aCtx.createRadialGradient(512, 912, 24, 512, 912, 165);
      rearGrad.addColorStop(0.0, "rgba(18,20,26,0.95)");
      rearGrad.addColorStop(0.5, "rgba(22,24,30,0.78)");
      rearGrad.addColorStop(0.8, "rgba(22,24,30,0.28)");
      rearGrad.addColorStop(1.0, "rgba(22,24,30,0)");
      aCtx.fillStyle = rearGrad;
      aCtx.beginPath();
      aCtx.ellipse(512, 912, 130, 176, 0, 0, Math.PI * 2);
      aCtx.fill();
      aCtx.restore();
    },
    5.2
  );
}

/** 4. UPPER ARM ECORCHÉ PBR (3-head deltoid, biceps split, brachialis, triceps horseshoe & tendon!) */
export function buildUpperArmEcorchePBR(sideSign: -1 | 1): EcorchePBRSet {
  return buildEcorchePBRMaps(
    512,
    512,
    (ctx, w) => {
      const outerX = sideSign === 1 ? 128 : 384;
      const innerX = sideSign === 1 ? 384 : 128;

      // Sculpted 3-Head Deltoid cap radiating to crisp V-insertion!
      wrapBlob(ctx, w, outerX, 128, 108, 102, "rgba(255,255,255,0.62)", "rgba(128,128,128,0)");
      wrapFiberFan(ctx, w, outerX - 88, 42, outerX + 88, 42, outerX - 18, 212, outerX + 18, 212, 18, 3.0, 0.38, 0.36);
      wrapLine(ctx, w, outerX - 78, 126, outerX - 42, 178, outerX, 218, 12, "rgba(8,8,8,0.86)");
      wrapLine(ctx, w, outerX + 78, 126, outerX + 42, 178, outerX, 218, 12, "rgba(8,8,8,0.86)");

      // Lush Biceps Long + Short Head split (+Z at x=0/512)
      wrapBlob(ctx, w, -24, 304, 42, 118, "rgba(255,255,255,0.64)", "rgba(128,128,128,0)");
      wrapBlob(ctx, w, 24, 304, 42, 118, "rgba(255,255,255,0.64)", "rgba(128,128,128,0)");
      wrapLine(ctx, w, 0, 200, 0, 304, 0, 412, 10, "rgba(8,8,8,0.78)");
      wrapFiberFan(ctx, w, -56, 204, 56, 204, -44, 408, 44, 408, 16, 2.6, 0.32, 0.3);

      // Sharp Triceps Horseshoe (Long + Lateral heads merging into flat elbow tendon, -Z at x=256)
      wrapBlob(ctx, w, 256 - 46, 248, 48, 106, "rgba(255,255,255,0.62)", "rgba(128,128,128,0)");
      wrapBlob(ctx, w, 256 + 46, 248, 48, 106, "rgba(255,255,255,0.62)", "rgba(128,128,128,0)");
      wrapLine(ctx, w, 256, 172, 256, 258, 256, 336, 12, "rgba(8,8,8,0.84)");
      // Flat triceps tendon plate above elbow
      wrapBlob(ctx, w, 256, 396, 34, 62, "rgba(210,210,210,0.45)", "rgba(128,128,128,0)");
      wrapFiberFan(ctx, w, 256 - 78, 180, 256 + 78, 180, 256 - 38, 348, 256 + 38, 348, 14, 2.6, 0.32, 0.28);

      // Deep lateral & medial Y-grooves separating biceps, brachialis & triceps!
      wrapLine(ctx, w, outerX, 212, outerX, 316, outerX, 424, 14, "rgba(8,8,8,0.86)");
      wrapLine(ctx, w, innerX, 186, innerX, 304, innerX, 418, 12, "rgba(8,8,8,0.82)");
    },
    () => {},
    4.8
  );
}

/** 5. FOREARM ECORCHÉ PBR (brachioradialis spiral + flexor/extensor cords + wrist tendons!) */
export function buildForearmEcorchePBR(): EcorchePBRSet {
  return buildEcorchePBRMaps(
    512,
    256,
    (ctx, w) => {
      wrapFiberFan(ctx, w, 0, 12, 120, 12, -20, 240, 100, 240, 18, 2.6, 0.36, 0.36);
      wrapFiberFan(ctx, w, 128, 12, 256, 12, 118, 240, 246, 240, 18, 2.6, 0.34, 0.36);
      wrapFiberFan(ctx, w, 256, 12, 384, 12, 248, 240, 374, 240, 18, 2.6, 0.34, 0.36);
      wrapFiberFan(ctx, w, 384, 12, 512, 12, 380, 240, 502, 240, 18, 2.6, 0.36, 0.36);
      wrapLine(ctx, w, 128, 8, 128, 128, 128, 248, 10, "rgba(8,8,8,0.82)");
      wrapLine(ctx, w, 384, 8, 384, 128, 384, 248, 10, "rgba(8,8,8,0.82)");
      wrapLine(ctx, w, 256, 16, 256, 128, 256, 244, 9, "rgba(8,8,8,0.75)");
      // Crisp radial wrist tendon cords tapering down to hand
      for (const tx of [12, 34, 478, 500, 240, 272]) {
        wrapLine(ctx, w, tx, 178, tx, 212, tx, 248, 4, "rgba(255,255,255,0.5)");
      }
    },
    () => {},
    4.6
  );
}

/** 6. THIGH ECORCHÉ PBR (4-head quads, vastus medialis teardrop, sartorius, hamstrings & patella!) */
export function buildThighEcorchePBR(sideSign: -1 | 1): EcorchePBRSet {
  return buildEcorchePBRMaps(
    512,
    512,
    (ctx, w) => {
      const outerX = sideSign === 1 ? 104 : w - 104;
      const innerX = sideSign === 1 ? w - 104 : 104;

      // Rectus Femoris central feather belly (+Z at x=0/512)
      wrapBlob(ctx, w, 0, 260, 46, 162, "rgba(255,255,255,0.64)", "rgba(128,128,128,0)");
      wrapFiberFan(ctx, w, -34, 98, 34, 98, -28, 412, 28, 412, 12, 2.5, 0.34, 0.32);
      // Vastus Lateralis sweeping outer quad
      wrapBlob(ctx, w, outerX, 248, 66, 152, "rgba(255,255,255,0.6)", "rgba(128,128,128,0)");
      wrapFiberFan(ctx, w, outerX - 48, 92, outerX + 48, 108, outerX - 58, 396, outerX + 34, 412, 14, 2.6, 0.34, 0.32);
      // Vastus Medialis bulging teardrop just above knee!
      wrapBlob(ctx, w, sideSign === 1 ? w - 58 : 58, 368, 44, 68, "rgba(255,255,255,0.68)", "rgba(128,128,128,0)");
      // Deep quad separation valleys + IT band outer crease
      wrapLine(ctx, w, sideSign === 1 ? 48 : w - 48, 106, sideSign === 1 ? 52 : w - 52, 258, sideSign === 1 ? 38 : w - 38, 418, 13, "rgba(8,8,8,0.86)");
      wrapLine(ctx, w, sideSign === 1 ? w - 44 : 44, 112, sideSign === 1 ? w - 46 : 46, 266, sideSign === 1 ? w - 32 : 32, 414, 13, "rgba(8,8,8,0.84)");
      wrapLine(ctx, w, sideSign === 1 ? 148 : w - 148, 86, sideSign === 1 ? 146 : w - 146, 266, sideSign === 1 ? 140 : w - 140, 446, 11, "rgba(8,8,8,0.84)");

      // Crisp Patella kneecap + patellar tendon at bottom front
      wrapBlob(ctx, w, 0, 456, 28, 26, "rgba(255,255,255,0.7)", "rgba(128,128,128,0)");
      wrapLine(ctx, w, 0, 474, 0, 492, 0, 510, 12, "rgba(235,235,235,0.55)");

      // Sculpted Hamstrings (Biceps Femoris + Semitendinosus/Semimembranosus, -Z at x=256)
      wrapBlob(ctx, w, 256 - 46, 258, 48, 152, "rgba(255,255,255,0.62)", "rgba(128,128,128,0)");
      wrapBlob(ctx, w, 256 + 46, 258, 48, 152, "rgba(255,255,255,0.62)", "rgba(128,128,128,0)");
      wrapLine(ctx, w, 256, 86, 256, 268, 256, 448, 16, "rgba(8,8,8,0.9)");
      wrapFiberFan(ctx, w, 256 - 86, 108, 256 - 14, 108, 256 - 78, 408, 256 - 16, 412, 11, 2.5, 0.34, 0.3);
      wrapFiberFan(ctx, w, 256 + 14, 108, 256 + 86, 108, 256 + 16, 412, 256 + 78, 408, 11, 2.5, 0.34, 0.3);

      // Diagonal Sartorius ribbon wrapping from outer hip down to inner knee
      wrapLine(ctx, w, outerX - sideSign * 24, 96, 0, 212, innerX, 438, 12, "rgba(240,240,240,0.44)");
      // Adductor split inside thigh
      wrapLine(ctx, w, innerX, 110, innerX, 260, innerX, 412, 12, "rgba(8,8,8,0.78)");
    },
    (aCtx, w) => {
      // Subtle matte charcoal upper blend matching torso trunks seamlessly at hip!
      const g = aCtx.createLinearGradient(0, 0, 0, 128);
      g.addColorStop(0.0, "rgba(22,24,30,0.9)");
      g.addColorStop(0.55, "rgba(22,24,30,0.55)");
      g.addColorStop(1.0, "rgba(22,24,30,0)");
      aCtx.fillStyle = g;
      aCtx.fillRect(0, 0, w, 128);
    },
    5.0
  );
}

/** 7. CALF ECORCHÉ PBR (diamond twin gastrocnemius, soleus, shin ridge & crisp Achilles tendon!) */
export function buildCalfEcorchePBR(): EcorchePBRSet {
  return buildEcorchePBRMaps(
    512,
    256,
    (ctx, w) => {
      // Twin-lobed diamond Gastrocnemius (-Z at x=256)
      wrapBlob(ctx, w, 256 - 46, 86, 46, 62, "rgba(255,255,255,0.68)", "rgba(128,128,128,0)");
      wrapBlob(ctx, w, 256 + 46, 86, 46, 62, "rgba(255,255,255,0.68)", "rgba(128,128,128,0)");
      wrapLine(ctx, w, 256, 16, 256, 88, 256, 146, 14, "rgba(8,8,8,0.9)");
      wrapFiberFan(ctx, w, 256 - 84, 34, 256 - 14, 34, 256 - 68, 134, 256 - 12, 142, 10, 2.2, 0.32, 0.3);
      wrapFiberFan(ctx, w, 256 + 14, 34, 256 + 84, 34, 256 + 12, 142, 256 + 68, 134, 10, 2.2, 0.32, 0.3);
      // Soleus flanks + razor-crisp Achilles tendon tapering into heel
      wrapLine(ctx, w, 256 - 58, 128, 256 - 38, 184, 256 - 18, 248, 10, "rgba(8,8,8,0.78)");
      wrapLine(ctx, w, 256 + 58, 128, 256 + 38, 184, 256 + 18, 248, 10, "rgba(8,8,8,0.78)");
      wrapLine(ctx, w, 256, 136, 256, 196, 256, 250, 14, "rgba(255,255,255,0.62)");
      // Tibialis Anterior shin crest (+Z at x=0/512) & flanking peroneal groove
      wrapLine(ctx, w, 0, 16, 0, 128, 0, 246, 12, "rgba(255,255,255,0.58)");
      wrapLine(ctx, w, 46, 24, 48, 128, 36, 240, 10, "rgba(8,8,8,0.76)");
      wrapLine(ctx, w, w - 46, 24, w - 48, 128, w - 36, 240, 10, "rgba(8,8,8,0.76)");
      wrapLine(ctx, w, 128, 26, 128, 136, 128, 240, 9, "rgba(8,8,8,0.74)");
      wrapLine(ctx, w, 384, 26, 384, 136, 384, 240, 9, "rgba(8,8,8,0.74)");
    },
    () => {},
    4.8
  );
}

/** 8. FOOT ECORCHÉ PBR (dorsal extensor tendon rays fanning cleanly to toes!) */
export function buildFootEcorchePBR(): EcorchePBRSet {
  return buildEcorchePBRMaps(
    256,
    256,
    (ctx, w) => {
      // Dorsal extensor tendons fanning from narrow ankle (y=236) out to wide toes (y=22)
      for (const offset of [-38, -19, 0, 19, 38]) {
        wrapLine(ctx, w, offset * 0.36, 236, offset * 0.72, 130, offset, 22, 6, "rgba(255,255,255,0.58)");
        wrapLine(ctx, w, offset * 0.36 + 6, 236, offset * 0.72 + 6, 130, offset + 7, 22, 4, "rgba(10,10,10,0.68)");
      }
      wrapLine(ctx, w, 128, 28, 128, 128, 128, 224, 10, "rgba(16,16,16,0.55)");
    },
    () => {},
    4.2
  );
}

/**
 * Crisp Glowing Striated Active-Muscle Highlight Decal Texture.
 * Pulses vividly over the monochrome silver-slate ecorché clay during each rep!
 */
export function createMusclePatchDecalTexture(
  colorDeep: string,
  colorBright: string,
  outlineColor: string,
  fiberAngle = 0
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);

    const drawShapePath = () => {
      ctx.beginPath();
      const cx = 128;
      const cy = 128;
      for (let i = 0; i <= 72; i++) {
        const t = (i / 72) * Math.PI * 2;
        const ct = Math.cos(t);
        const st = Math.sin(t);
        const rx = 98 * (1 + 0.08 * Math.sin(t));
        const ry = 104 * (1 - 0.06 * ct * ct);
        const px = cx + ct * rx;
        const py = cy + st * ry;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    ctx.save();
    ctx.shadowColor = colorBright;
    ctx.shadowBlur = 18;
    drawShapePath();
    const fillGrad = ctx.createRadialGradient(128, 128, 14, 128, 128, 112);
    fillGrad.addColorStop(0.0, colorBright);
    fillGrad.addColorStop(0.68, colorDeep);
    fillGrad.addColorStop(1.0, colorDeep);
    ctx.fillStyle = fillGrad;
    ctx.fill();
    ctx.restore();

    ctx.save();
    drawShapePath();
    ctx.clip();
    ctx.translate(128, 128);
    ctx.rotate(fiberAngle);
    for (let i = -14; i <= 14; i++) {
      const y = i * 9;
      const bow = (i / 14) * 28;
      ctx.strokeStyle = i % 2 === 0 ? "rgba(255,255,255,0.68)" : "rgba(255,255,255,0.28)";
      ctx.lineWidth = i % 3 === 0 ? 2.4 : 1.2;
      ctx.beginPath();
      ctx.moveTo(-140, y - bow * 0.28);
      ctx.quadraticCurveTo(0, y + bow * 0.58, 140, y - bow * 0.28);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.shadowColor = outlineColor;
    ctx.shadowBlur = 10;
    drawShapePath();
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
