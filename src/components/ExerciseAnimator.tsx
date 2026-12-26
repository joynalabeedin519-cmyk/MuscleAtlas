import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Download, Pause, Play, RotateCcw } from "lucide-react";
import { AnimationMotionId, Exercise, Language } from "../types";
import { getPosePair3D, MachineKind, MuscleHighlight, Pose3D, Vec3Tuple } from "./threePoses";
import {
  buildBenchRackRig,
  buildCableRowMachine,
  buildCableTowerMachine,
  buildChestPressMachine,
  buildDualCrossoverRig,
  buildHipAbductorMachine,
  buildLatPulldownMachine,
  buildLegMachine,
  buildLegPressMachine,
  buildPecDeckMachine,
  buildPreacherBench,
  buildRomanChair,
  buildSeatedCalfMachine,
  buildSmithMachine,
  MachineMaterials,
} from "./threeMachines";

interface ExerciseAnimatorProps {
  exercise: Exercise;
  language: Language;
}

type CamPreset = "threequarter" | "front" | "side" | "back";
type GripMode = "overhand" | "underhand" | "neutral" | "rope" | "flat" | "open";

function getGripMode(motionId: AnimationMotionId): GripMode {
  switch (motionId) {
    case "bench_press":
    case "incline_press":
    case "incline_barbell_press":
    case "decline_press":
    case "close_grip_bench":
    case "smith_incline_press":
    case "machine_chest_press":
    case "machine_shoulder_press":
    case "overhead_press":
    case "pullup":
    case "lat_pulldown":
    case "straight_arm_pulldown":
    case "deadlift":
    case "sumo_deadlift":
    case "rdl":
    case "bent_row":
    case "skullcrusher":
    case "shrug":
    case "barbell_shrug":
    case "lateral_raise":
    case "squat":
    case "smith_squat":
    case "front_squat":
    case "good_morning":
    case "hip_thrust":
    case "reverse_curl":
    case "reverse_wrist_curl":
      return "overhand";
    case "bicep_curl":
    case "preacher_curl":
    case "cable_curl":
    case "wrist_curl":
    case "chin_up":
    case "hanging_knee_raise":
      return "underhand";
    case "tricep_pushdown":
    case "face_pull":
    case "cable_crunch":
    case "cable_overhead_tricep":
      return "rope";
    case "pushup":
    case "diamond_pushup":
    case "plank":
    case "side_plank":
    case "mountain_climber":
    case "cat_cow":
    case "wrist_mobility":
      return "flat";
    case "hammer_curl":
    case "dips":
    case "cable_row":
    case "tbar_row":
    case "single_arm_row":
    case "front_raise":
    case "chest_fly":
    case "pec_deck_fly":
    case "reverse_pec_deck":
    case "cable_crossover":
    case "cable_lateral_raise":
    case "rear_delt_fly":
    case "overhead_tricep":
    case "db_tricep_kickback":
    case "arnold_press":
    case "kettlebell_swing":
    case "russian_twist":
    case "lunge":
    case "bulgarian_split_squat":
    case "band_pull_apart":
    case "shoulder_mobility":
      return "neutral";
    default:
      return "open";
  }
}

function getCamPreset(preset: CamPreset, machine: MachineKind, hasRig: boolean): {
  pos: [number, number, number];
  target: [number, number, number];
} {
  const isLarge =
    machine === "lat_pulldown" ||
    machine === "cable_row" ||
    machine === "cable_crossover" ||
    machine === "cable_tower" ||
    machine === "leg_press" ||
    machine === "leg_extension" ||
    machine === "leg_curl" ||
    machine === "bench_rack" ||
    machine === "pec_deck" ||
    machine === "chest_press_machine" ||
    machine === "smith_machine" ||
    machine === "preacher_bench" ||
    machine === "roman_chair" ||
    machine === "seated_calf_machine" ||
    machine === "hip_abductor_machine" ||
    hasRig;

  if (isLarge) {
    switch (preset) {
      case "front":
        return { pos: [0, 1.5, 4.15], target: [0, 1.02, 0.12] };
      case "side":
        return { pos: [4.25, 1.48, 0.18], target: [0, 1.0, 0.18] };
      case "back":
        return { pos: [0, 1.55, -4.15], target: [0, 1.02, 0.05] };
      default:
        return machine === "cable_crossover"
          ? { pos: [2.75, 1.85, 3.65], target: [0, 1.08, -0.22] }
          : machine === "cable_row" || machine === "lat_pulldown"
            ? { pos: [3.2, 1.75, 2.55], target: [0, 1.02, 0.36] }
            : machine === "cable_tower"
              ? { pos: [3.1, 1.75, 2.75], target: [0, 1.06, 0.42] }
              : machine === "leg_press"
                ? { pos: [3.15, 1.62, 2.35], target: [0, 0.85, 0.28] }
                : machine === "leg_extension" || machine === "leg_curl"
                  ? { pos: [-2.85, 1.58, 2.65], target: [-0.18, 0.82, 0.14] }
                  : machine === "smith_machine"
                    ? { pos: [3.15, 1.85, 3.55], target: [0, 1.08, 0.05] }
                    : machine === "pec_deck" || machine === "chest_press_machine"
                      ? { pos: [2.95, 1.65, 2.85], target: [0, 0.96, -0.08] }
                      : machine === "roman_chair" || machine === "seated_calf_machine" || machine === "preacher_bench"
                        ? { pos: [2.65, 1.48, 2.25], target: [0, 0.78, 0.06] }
                        : machine === "hip_abductor_machine"
                          ? { pos: [2.45, 1.62, 2.75], target: [0, 0.82, 0.12] }
                          : { pos: [2.75, 1.68, 2.95], target: [0, 0.96, 0.05] };
    }
  }

  switch (preset) {
    case "front":
      return { pos: [0, 1.32, 2.95], target: [0, 0.88, 0] };
    case "side":
      return { pos: [3.05, 1.28, 0], target: [0, 0.86, 0] };
    case "back":
      return { pos: [0, 1.38, -2.95], target: [0, 0.88, 0] };
    default:
      return { pos: [2.05, 1.55, 2.38], target: [0, 0.88, 0] };
  }
}

// Pre-allocated math helpers (zero GC inside animation loop)
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vC = new THREE.Vector3();
const _vMid = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _right = new THREE.Vector3();
const _fwd = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _unitX = new THREE.Vector3(1, 0, 0);
const _hX = new THREE.Vector3();
const _hY = new THREE.Vector3();
const _hZ = new THREE.Vector3();
const _basis = new THREE.Matrix4();
const _camGoal = new THREE.Vector3();
const _targetGoal = new THREE.Vector3(0, 0.88, 0);

function lerpTuple(a: Vec3Tuple, b: Vec3Tuple, t: number, out: THREE.Vector3) {
  out.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

/** Align a unit-height (+Y) mesh cleanly from a to b (for cables, bands, neck) */
function alignLimb(mesh: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, scaleXZ = 1) {
  _vMid.addVectors(a, b).multiplyScalar(0.5);
  _dir.subVectors(b, a);
  const len = Math.max(0.01, _dir.length());
  mesh.position.copy(_vMid);
  _dir.divideScalar(len);
  mesh.quaternion.setFromUnitVectors(_up, _dir);
  mesh.scale.set(scaleXZ, len, scaleXZ);
}

/**
 * Orthonormal limb alignment: local +Y points a -> b, local +Z faces frontHint.
 * Prevents biceps/triceps/quads/hamstrings/calves from rolling sideways or backwards!
 */
function alignLimbOriented(
  mesh: THREE.Object3D,
  a: THREE.Vector3,
  b: THREE.Vector3,
  frontHint: THREE.Vector3
) {
  _vMid.addVectors(a, b).multiplyScalar(0.5);
  _hY.subVectors(b, a);
  const len = Math.max(0.01, _hY.length());
  _hY.divideScalar(len);

  // Project frontHint perpendicular to _hY
  _hZ.copy(frontHint);
  const dot = _hZ.dot(_hY);
  _hZ.addScaledVector(_hY, -dot);
  if (_hZ.lengthSq() < 0.0001) {
    _hZ.set(0, 0, 1);
    const dot2 = _hZ.dot(_hY);
    _hZ.addScaledVector(_hY, -dot2);
    if (_hZ.lengthSq() < 0.0001) _hZ.set(1, 0, 0);
  }
  _hZ.normalize();

  _hX.crossVectors(_hY, _hZ).normalize();
  _hZ.crossVectors(_hX, _hY).normalize();
  _basis.makeBasis(_hX, _hY, _hZ);
  mesh.position.copy(_vMid);
  mesh.quaternion.setFromRotationMatrix(_basis);
  mesh.scale.set(1, len, 1);
}

/** Orthonormal torso basis from hip/shoulder landmarks + optional facing hint */
function computeBodyQuaternion(
  hipMid: THREE.Vector3,
  shMid: THREE.Vector3,
  shL: THREE.Vector3,
  shR: THREE.Vector3,
  facingHint: Vec3Tuple | undefined,
  outQuat: THREE.Quaternion
) {
  _dir.subVectors(shMid, hipMid).normalize(); // local +Y (spine)
  _right.subVectors(shR, shL); // anatomical +X
  if (_right.lengthSq() < 0.0001) _right.set(1, 0, 0);
  _right.normalize();

  _fwd.crossVectors(_right, _dir);
  if (_fwd.lengthSq() < 0.0001) _fwd.set(0, 0, 1);
  _fwd.normalize();

  if (facingHint) {
    _vC.set(facingHint[0], facingHint[1], facingHint[2]).normalize();
    if (_fwd.dot(_vC) < 0) _fwd.negate();
  }

  _right.crossVectors(_dir, _fwd).normalize();
  _fwd.crossVectors(_right, _dir).normalize();
  _basis.makeBasis(_right, _dir, _fwd);
  outQuat.setFromRotationMatrix(_basis);
}

/** Orient a sculpted hand mesh with guaranteed right-handed basis (local +X = bar shaft axis!) */
function orientHand(
  handObj: THREE.Object3D,
  fingerDir: THREE.Vector3,
  knuckleDir: THREE.Vector3
) {
  _hY.copy(fingerDir).normalize();
  _hZ.copy(knuckleDir).normalize();
  _hX.crossVectors(_hY, _hZ);
  if (_hX.lengthSq() < 0.0001) _hX.set(1, 0, 0);
  _hX.normalize();
  _hZ.crossVectors(_hX, _hY).normalize();
  _basis.makeBasis(_hX, _hY, _hZ);
  handObj.quaternion.setFromRotationMatrix(_basis);
}

/** Smooth organic unit-height LatheGeometry profile (y in [-0.5, +0.5]) */
function createOrganicLimbGeo(
  radii: Array<[number, number]>,
  segments = 28
): THREE.LatheGeometry {
  const pts = radii.map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(pts, segments);
  geo.computeVertexNormals();
  return geo;
}

/** Procedural rubber-grain gym mat floor texture */
function createRubberFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#12151C";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3600; i++) {
      const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const y = (Math.sin(i * 78.233) * 19341.1234) % 1;
      ctx.fillStyle = i % 3 === 0 ? "rgba(255,255,255,0.032)" : "rgba(0,0,0,0.22)";
      ctx.fillRect(Math.abs(x) * 256, Math.abs(y) * 256, 2, 2);
    }
    ctx.strokeStyle = "rgba(148,163,184,0.06)";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 254, 254);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/** Subtle satin micro-weave bump map for smooth anatomical skin/suit finish */
function createSuitBumpTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = "#878787";
    for (let y = 0; y < 128; y += 4) {
      for (let x = y % 8 === 0 ? 0 : 2; x < 128; x += 4) {
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

function detectSoftwareGl(): boolean {
  const probe = document.createElement("canvas");
  const gl = probe.getContext("webgl2");
  if (!gl) return true;
  const ext = gl.getExtension("WEBGL_debug_renderer_info");
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

interface FingerRig {
  basePivot: THREE.Group;
  midPivot: THREE.Group;
  tipPivot: THREE.Group;
}

interface SculptedHandRig {
  root: THREE.Group;
  wristAnchor: THREE.Object3D;
  fingers: FingerRig[];
  thumbBase: THREE.Group;
  thumbTip: THREE.Group;
  applyCurl: (grip: GripMode) => void;
}

export const ExerciseAnimator: React.FC<ExerciseAnimatorProps> = ({ exercise, language }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 1.5>(1);
  const [progress, setProgress] = useState(0);
  const [repCount, setRepCount] = useState(1);
  const [camPreset, setCamPreset] = useState<CamPreset>("threequarter");
  const [recording, setRecording] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const recordTimerRef = useRef<number | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);

  const stateRef = useRef({
    motionId: exercise.motionId,
    playing: true,
    speed: 1,
    progress: 0,
    camPreset: "threequarter" as CamPreset,
    transitioningCam: true,
    onProgress: (p: number, repInc: boolean) => {
      void p;
      void repInc;
    },
  });

  stateRef.current.motionId = exercise.motionId;
  stateRef.current.playing = playing;
  stateRef.current.speed = speed;

  useEffect(() => {
    setProgress(0);
    setRepCount(1);
    setPlaying(true);
    setCamPreset("threequarter");
    stateRef.current.progress = 0;
    stateRef.current.playing = true;
    stateRef.current.camPreset = "threequarter";
    stateRef.current.transitioningCam = true;
  }, [exercise.id, exercise.motionId]);

  useEffect(() => {
    let lastReport = 0;
    stateRef.current.onProgress = (p, repInc) => {
      const now = performance.now();
      if (repInc) setRepCount((c) => c + 1);
      if (now - lastReport > 90) {
        lastReport = now;
        setProgress(p);
      }
    };
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;

    // Resource tracking for clean disposal
    const trackedGeos: THREE.BufferGeometry[] = [];
    const trackedMats: THREE.Material[] = [];
    const trackedTex: THREE.Texture[] = [];
    const regGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      trackedGeos.push(g);
      return g;
    };
    const regMat = <T extends THREE.Material>(m: T): T => {
      trackedMats.push(m);
      return m;
    };
    const regTex = <T extends THREE.Texture>(t: T): T => {
      trackedTex.push(t);
      return t;
    };

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0d12);
    scene.fog = new THREE.Fog(0x0b0d12, 7.0, 16);

    const camera = new THREE.PerspectiveCamera(39, width / height, 0.1, 45);
    const [initPose] = getPosePair3D(stateRef.current.motionId);
    const initCam = getCamPreset(
      "threequarter",
      initPose.machine ?? "none",
      initPose.prop === "pullup_bar" || initPose.prop === "dip_bars"
    );
    camera.position.set(...initCam.pos);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: "high-performance",
        preserveDrawingBuffer: false,
      });
    } catch {
      setWebglError(true);
      return;
    }
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.26;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";

    // Studio PBR environment reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = regTex(pmrem.fromScene(new RoomEnvironment(), 0.04).texture);
    scene.environment = envTex;
    pmrem.dispose();

    // Sculptural 3-Point Dark Studio Lighting (warm key + cool rim so EVERY muscle contour pops)
    const hemi = new THREE.HemisphereLight(0xe2e8f0, 0x111827, 0.96);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff6ed, 2.55);
    keyLight.position.set(3.4, 5.6, 4.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -2.8;
    keyLight.shadow.camera.right = 2.8;
    keyLight.shadow.camera.top = 3.0;
    keyLight.shadow.camera.bottom = -1.6;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 1.65);
    rimLight.position.set(-3.8, 3.6, -3.4);
    scene.add(rimLight);

    const sideFill = new THREE.DirectionalLight(0xcbd5e1, 0.72);
    sideFill.position.set(-3.0, 2.2, 2.8);
    scene.add(sideFill);

    const crimsonFill = new THREE.PointLight(0xc9a474, 0.9, 5.5, 2);
    crimsonFill.position.set(0.6, 1.5, 2.1);
    scene.add(crimsonFill);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initCam.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 0.65;
    controls.maxDistance = 7.6;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.addEventListener("start", () => {
      stateRef.current.transitioningCam = false;
    });
    controls.update();

    // Procedural Textured Rubber Gym Floor
    const floorTex = regTex(createRubberFloorTexture(renderer.capabilities.getMaxAnisotropy()));
    const suitBumpTex = regTex(createSuitBumpTexture());
    const floorMat = regMat(
      new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.88,
        metalness: 0.08,
      })
    );
    const floorGeo = regGeo(new THREE.CircleGeometry(8.5, 64));
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const ringGeo = regGeo(new THREE.RingGeometry(1.52, 1.55, 72));
    const ringMat = regMat(
      new THREE.MeshBasicMaterial({
        color: 0x334155,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.48,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.008;
    scene.add(ring);

    const grid = new THREE.GridHelper(12, 24, 0x243044, 0x151923);
    grid.position.y = 0.004;
    scene.add(grid);

    // Contact shadow plane
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sctx = shadowCanvas.getContext("2d");
    if (sctx) {
      const grad = sctx.createRadialGradient(64, 64, 10, 64, 64, 62);
      grad.addColorStop(0, "rgba(0,0,0,0.68)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 128, 128);
    }
    const shadowTex = regTex(new THREE.CanvasTexture(shadowCanvas));
    const contactShadow = new THREE.Mesh(
      regGeo(new THREE.PlaneGeometry(1.5, 1.5)),
      regMat(
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.72,
        })
      )
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.012;
    scene.add(contactShadow);

    // ── Smooth Satin Stylized 3D-Cartoon Anatomy Materials ─────
    // Deep recessed base frame so every plump rounded muscle belly pops with soft contrast
    const coreMat = regMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x1b212c,
        roughness: 0.56,
        metalness: 0.14,
        clearcoat: 0.08,
        clearcoatRoughness: 0.62,
        bumpMap: suitBumpTex,
        bumpScale: 0.0014,
      })
    );
    // Smooth plump resting muscles with subtle satin cartoon sheen
    const muscleMat = regMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x3f4e67,
        roughness: 0.34,
        metalness: 0.08,
        clearcoat: 0.16,
        clearcoatRoughness: 0.46,
        bumpMap: suitBumpTex,
        bumpScale: 0.0012,
      })
    );
    // Smooth warm sand-bronze active target muscle material
    const activeMat = regMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xd8b480,
        emissive: 0x7c592d,
        emissiveIntensity: 0.42,
        roughness: 0.3,
        metalness: 0.12,
        clearcoat: 0.22,
        clearcoatRoughness: 0.4,
      })
    );
    const headMat = regMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x45546d,
        roughness: 0.34,
        metalness: 0.08,
        clearcoat: 0.18,
        clearcoatRoughness: 0.42,
      })
    );
    const hairCapMat = regMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x171b24,
        roughness: 0.48,
        metalness: 0.18,
        clearcoat: 0.12,
        clearcoatRoughness: 0.52,
      })
    );
    const shortsMat = regMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x1f2633,
        roughness: 0.68,
        metalness: 0.08,
        clearcoat: 0.06,
        clearcoatRoughness: 0.72,
      })
    );
    const jointMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0x181f2a,
        roughness: 0.34,
        metalness: 0.42,
      })
    );
    const handPalmMat = regMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x526179,
        roughness: 0.4,
        metalness: 0.08,
        clearcoat: 0.1,
        clearcoatRoughness: 0.55,
      })
    );
    const fingerMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        roughness: 0.34,
        metalness: 0.08,
      })
    );
    const thumbMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0x8ca6c2,
        emissive: 0x2f435a,
        emissiveIntensity: 0.24,
        roughness: 0.32,
        metalness: 0.12,
      })
    );
    const shoeMat = regMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x1c222e,
        roughness: 0.42,
        metalness: 0.16,
        clearcoat: 0.12,
        clearcoatRoughness: 0.5,
      })
    );
    const soleMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        roughness: 0.64,
        metalness: 0.04,
      })
    );
    const frameMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0x1c212b,
        roughness: 0.48,
        metalness: 0.68,
      })
    );
    const chromeMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        roughness: 0.15,
        metalness: 0.94,
      })
    );
    const ironMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0x161920,
        roughness: 0.56,
        metalness: 0.76,
      })
    );
    const leatherMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0x1b1e26,
        roughness: 0.78,
        metalness: 0.06,
      })
    );
    const rubberMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0x111318,
        roughness: 0.9,
        metalness: 0.05,
      })
    );
    const cableMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        roughness: 0.32,
        metalness: 0.85,
      })
    );
    const accentMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xc9a474,
        roughness: 0.4,
        metalness: 0.3,
      })
    );
    const pinMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xd8b888,
        emissive: 0x6f5129,
        emissiveIntensity: 0.36,
        roughness: 0.3,
        metalness: 0.38,
      })
    );
    const bandMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0x8ca6c2,
        emissive: 0x2f435a,
        emissiveIntensity: 0.24,
        roughness: 0.42,
        metalness: 0.12,
      })
    );

    const machineMats: MachineMaterials = {
      frameMat,
      chromeMat,
      ironMat,
      leatherMat,
      accentMat,
      rubberMat,
      cableMat,
      pinMat,
    };

    const cast = (m: THREE.Mesh) => {
      m.castShadow = !isSoftwareGl;
      m.receiveShadow = true;
      return m;
    };

    const cylUnit = regGeo(new THREE.CylinderGeometry(1, 1, 1, 24));

    // Smooth organic Lathe geometries for seamless sculpted limbs
    const upperArmCoreGeo = regGeo(
      createOrganicLimbGeo(
        [
          [0.036, -0.5],
          [0.041, -0.35],
          [0.044, 0.0],
          [0.046, 0.35],
          [0.04, 0.5],
        ],
        28
      )
    );
    const forearmCoreGeo = regGeo(
      createOrganicLimbGeo(
        [
          [0.025, -0.5],
          [0.028, -0.3],
          [0.036, 0.05],
          [0.043, 0.34],
          [0.037, 0.5],
        ],
        28
      )
    );
    const thighCoreGeo = regGeo(
      createOrganicLimbGeo(
        [
          [0.048, -0.5],
          [0.058, -0.3],
          [0.068, 0.05],
          [0.076, 0.35],
          [0.068, 0.5],
        ],
        28
      )
    );
    const calfCoreGeo = regGeo(
      createOrganicLimbGeo(
        [
          [0.03, -0.5],
          [0.033, -0.22],
          [0.044, 0.14],
          [0.046, 0.36],
          [0.041, 0.5],
        ],
        28
      )
    );
    const torsoLatheGeo = regGeo(
      createOrganicLimbGeo(
        [
          [0.108, -0.23],
          [0.118, -0.14],
          [0.128, -0.02],
          [0.146, 0.1],
          [0.158, 0.19],
          [0.132, 0.25],
          [0.078, 0.28],
        ],
        32
      )
    );

    // ── Detailed Stylized 3D-Cartoon Athletic Character ───────
    const athlete = new THREE.Group();
    scene.add(athlete);

    // Stylized Head: smooth cranium + sculpted jaw/chin + brow ridge + visor + sand-bronze brow strip + ears + athletic hair crown
    const headGroup = new THREE.Group();
    const cranium = cast(new THREE.Mesh(regGeo(new THREE.SphereGeometry(0.104, 36, 26)), headMat));
    cranium.scale.set(0.89, 1.06, 0.96);
    headGroup.add(cranium);

    const jaw = cast(new THREE.Mesh(regGeo(new THREE.SphereGeometry(0.071, 28, 20)), headMat));
    jaw.scale.set(0.8, 0.72, 0.86);
    jaw.position.set(0, -0.056, 0.025);
    headGroup.add(jaw);

    const chin = cast(new THREE.Mesh(regGeo(new THREE.SphereGeometry(0.032, 20, 14)), headMat));
    chin.scale.set(1.12, 0.76, 0.9);
    chin.position.set(0, -0.086, 0.058);
    headGroup.add(chin);

    const brow = cast(new THREE.Mesh(regGeo(new THREE.CapsuleGeometry(0.014, 0.092, 10, 16)), headMat));
    brow.rotation.z = Math.PI / 2;
    brow.scale.set(0.9, 1.0, 0.95);
    brow.position.set(0, 0.032, 0.08);
    headGroup.add(brow);

    // Curved wrap-around glossy dark visor with subtle sand-bronze accent line
    const visor = cast(
      new THREE.Mesh(
        regGeo(new THREE.CylinderGeometry(0.097, 0.093, 0.028, 36, 1, false, -0.86, 1.72)),
        hairCapMat
      )
    );
    visor.position.set(0, 0.012, 0.012);
    headGroup.add(visor);

    const visorTrim = new THREE.Mesh(
      regGeo(new THREE.CylinderGeometry(0.0985, 0.0985, 0.0045, 36, 1, false, -0.78, 1.56)),
      accentMat
    );
    visorTrim.position.set(0, 0.027, 0.013);
    headGroup.add(visorTrim);

    // Sleek sculpted 3D-cartoon athletic hair crest / crown cap
    const capShell = cast(
      new THREE.Mesh(
        regGeo(new THREE.SphereGeometry(0.106, 32, 22, 0, Math.PI * 2, 0, Math.PI * 0.56)),
        hairCapMat
      )
    );
    capShell.scale.set(0.91, 1.02, 0.99);
    capShell.position.set(0, 0.014, -0.012);
    capShell.rotation.x = -0.28;
    headGroup.add(capShell);

    const crest = cast(new THREE.Mesh(regGeo(new THREE.CapsuleGeometry(0.036, 0.092, 12, 20)), hairCapMat));
    crest.rotation.x = Math.PI / 2 - 0.14;
    crest.scale.set(1.06, 1.0, 0.56);
    crest.position.set(0, 0.108, 0.006);
    headGroup.add(crest);

    const earGeo = regGeo(new THREE.SphereGeometry(0.019, 18, 12));
    for (const sx of [-1, 1]) {
      const ear = cast(new THREE.Mesh(earGeo, headMat));
      ear.scale.set(0.48, 1.18, 0.84);
      ear.position.set(sx * 0.089, -0.005, -0.006);
      headGroup.add(ear);
    }
    athlete.add(headGroup);

    // Muscular Neck with sculpted sternocleidomastoid side pillars
    const neckGroup = new THREE.Group();
    const neckCore = cast(new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.05, 0.064, 1, 24)), coreMat));
    neckGroup.add(neckCore);
    const scmGeo = regGeo(new THREE.CapsuleGeometry(0.02, 0.62, 10, 14));
    for (const sx of [-1, 1]) {
      const scm = cast(new THREE.Mesh(scmGeo, muscleMat));
      scm.position.set(sx * 0.032, 0.02, 0.028);
      scm.rotation.z = sx * 0.16;
      scm.rotation.x = -0.08;
      neckGroup.add(scm);
    }
    athlete.add(neckGroup);

    // ── Sculpted Heroic V-Taper Torso (plump smooth rounded cartoon bellies!) ──
    const torsoGroup = new THREE.Group();
    const torsoCore = cast(new THREE.Mesh(torsoLatheGeo, coreMat));
    torsoCore.scale.set(1.16, 1.0, 0.7);
    torsoGroup.add(torsoCore);

    // Full Upper Traps Yoke + twin sculpted neck trap domes
    const trapsCollar = cast(
      new THREE.Mesh(regGeo(new THREE.CapsuleGeometry(0.068, 0.17, 16, 26)), muscleMat)
    );
    trapsCollar.rotation.z = Math.PI / 2;
    trapsCollar.scale.set(0.92, 1.0, 0.76);
    trapsCollar.position.set(0, 0.224, -0.024);
    torsoGroup.add(trapsCollar);

    const trapDomeGeo = regGeo(new THREE.SphereGeometry(0.056, 22, 16));
    const trapL = cast(new THREE.Mesh(trapDomeGeo, muscleMat));
    trapL.scale.set(1.22, 0.72, 0.9);
    trapL.position.set(-0.082, 0.242, -0.02);
    trapL.rotation.z = -0.34;
    const trapR = cast(new THREE.Mesh(trapDomeGeo, muscleMat));
    trapR.scale.set(1.22, 0.72, 0.9);
    trapR.position.set(0.082, 0.242, -0.02);
    trapR.rotation.z = 0.34;
    torsoGroup.add(trapL, trapR);

    // Plump Rounded Upper & Lower Pectoral Plates L/R (smooth sternum cleft)
    const pecGeo = regGeo(new THREE.SphereGeometry(0.102, 30, 22));
    const pecL = cast(new THREE.Mesh(pecGeo, muscleMat));
    pecL.scale.set(1.14, 0.8, 0.62);
    pecL.position.set(-0.088, 0.128, 0.074);
    pecL.rotation.y = -0.16;
    const pecR = cast(new THREE.Mesh(pecGeo, muscleMat));
    pecR.scale.set(1.14, 0.8, 0.62);
    pecR.position.set(0.088, 0.128, 0.074);
    pecR.rotation.y = 0.16;
    const pecUpperGeo = regGeo(new THREE.SphereGeometry(0.068, 24, 18));
    const pecUpperL = cast(new THREE.Mesh(pecUpperGeo, muscleMat));
    pecUpperL.scale.set(1.36, 0.56, 0.62);
    pecUpperL.position.set(-0.082, 0.178, 0.064);
    pecUpperL.rotation.set(-0.18, -0.18, 0.12);
    const pecUpperR = cast(new THREE.Mesh(pecUpperGeo, muscleMat));
    pecUpperR.scale.set(1.36, 0.56, 0.62);
    pecUpperR.position.set(0.082, 0.178, 0.064);
    pecUpperR.rotation.set(-0.18, 0.18, -0.12);
    torsoGroup.add(pecL, pecR, pecUpperL, pecUpperR);

    // Pillowed 3D-Cartoon 6-Pack Abs + Serratus Anterior Ribs + Sweeping Obliques
    const abPlateGeo = regGeo(new THREE.SphereGeometry(0.039, 22, 16));
    const abPlates: THREE.Mesh[] = [];
    for (let row = 0; row < 3; row++) {
      for (const sx of [-0.04, 0.04]) {
        const ab = cast(new THREE.Mesh(abPlateGeo, muscleMat));
        ab.scale.set(0.98, 0.86, 0.56);
        ab.position.set(sx, 0.012 - row * 0.066, 0.092 - row * 0.004);
        torsoGroup.add(ab);
        abPlates.push(ab);
      }
    }

    const serratusGeo = regGeo(new THREE.CapsuleGeometry(0.014, 0.046, 8, 12));
    const serratusPlates: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      for (const sx of [-1, 1]) {
        const sr = cast(new THREE.Mesh(serratusGeo, muscleMat));
        sr.position.set(sx * 0.126, 0.048 - i * 0.036, 0.056 - i * 0.006);
        sr.rotation.z = sx * 1.15;
        sr.rotation.y = sx * 0.42;
        torsoGroup.add(sr);
        serratusPlates.push(sr);
      }
    }

    const obliqueGeo = regGeo(new THREE.CapsuleGeometry(0.042, 0.145, 14, 22));
    const obL = cast(new THREE.Mesh(obliqueGeo, muscleMat));
    obL.position.set(-0.114, -0.068, 0.046);
    obL.rotation.z = -0.14;
    obL.scale.set(0.94, 1.0, 0.78);
    const obR = cast(new THREE.Mesh(obliqueGeo, muscleMat));
    obR.position.set(0.114, -0.068, 0.046);
    obR.rotation.z = 0.14;
    obR.scale.set(0.94, 1.0, 0.78);
    torsoGroup.add(obL, obR);

    // Smooth Sculpted Back (Erector Spine Columns + Broad V-Taper Lat Wings + Mid-Back Rhomboid Cushions)
    const backErectorGeo = regGeo(new THREE.CapsuleGeometry(0.048, 0.25, 14, 22));
    const backL = cast(new THREE.Mesh(backErectorGeo, muscleMat));
    backL.position.set(-0.048, 0.042, -0.072);
    backL.scale.set(1.08, 1.0, 0.66);
    const backR = cast(new THREE.Mesh(backErectorGeo, muscleMat));
    backR.position.set(0.048, 0.042, -0.072);
    backR.scale.set(1.08, 1.0, 0.66);

    const latGeo = regGeo(new THREE.CapsuleGeometry(0.074, 0.23, 16, 26));
    const latWingL = cast(new THREE.Mesh(latGeo, muscleMat));
    latWingL.scale.set(1.12, 1.0, 0.68);
    latWingL.position.set(-0.122, 0.072, -0.044);
    latWingL.rotation.z = -0.3;
    const latWingR = cast(new THREE.Mesh(latGeo, muscleMat));
    latWingR.scale.set(1.12, 1.0, 0.68);
    latWingR.position.set(0.122, 0.072, -0.044);
    latWingR.rotation.z = 0.3;

    const rhomboidGeo = regGeo(new THREE.SphereGeometry(0.068, 22, 16));
    const rhomL = cast(new THREE.Mesh(rhomboidGeo, muscleMat));
    rhomL.scale.set(1.02, 1.18, 0.62);
    rhomL.position.set(-0.064, 0.148, -0.076);
    rhomL.rotation.z = -0.18;
    const rhomR = cast(new THREE.Mesh(rhomboidGeo, muscleMat));
    rhomR.scale.set(1.02, 1.18, 0.62);
    rhomR.position.set(0.064, 0.148, -0.076);
    rhomR.rotation.z = 0.18;
    torsoGroup.add(backL, backR, latWingL, latWingR, rhomL, rhomR);

    // Smooth Athletic Compression Shorts Waistband + Pelvis + Plump Rounded Glutes
    const pelvis = cast(
      new THREE.Mesh(regGeo(new THREE.CapsuleGeometry(0.102, 0.094, 16, 26)), shortsMat)
    );
    pelvis.rotation.z = Math.PI / 2;
    pelvis.scale.set(0.8, 1.02, 0.92);
    pelvis.position.set(0, -0.214, 0);
    torsoGroup.add(pelvis);

    const waistband = cast(
      new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.126, 0.122, 0.036, 32)), jointMat)
    );
    waistband.scale.set(1.06, 1.0, 0.72);
    waistband.position.set(0, -0.158, 0.002);
    torsoGroup.add(waistband);

    const waistStripe = new THREE.Mesh(
      regGeo(new THREE.CylinderGeometry(0.128, 0.128, 0.008, 32)),
      accentMat
    );
    waistStripe.scale.set(1.06, 1.0, 0.725);
    waistStripe.position.set(0, -0.146, 0.002);
    torsoGroup.add(waistStripe);

    const gluteGeo = regGeo(new THREE.SphereGeometry(0.1, 28, 22));
    const gluteL = cast(new THREE.Mesh(gluteGeo, muscleMat));
    gluteL.scale.set(1.06, 1.0, 0.98);
    gluteL.position.set(-0.076, -0.228, -0.07);
    const gluteR = cast(new THREE.Mesh(gluteGeo, muscleMat));
    gluteR.scale.set(1.06, 1.0, 0.98);
    gluteR.position.set(0.076, -0.228, -0.07);
    torsoGroup.add(gluteL, gluteR);

    athlete.add(torsoGroup);

    // Bold 3-Head Capped Deltoids (Anterior / Lateral / Posterior rounded overlapping lobes!)
    const deltCoreGeo = regGeo(new THREE.SphereGeometry(0.08, 26, 20));
    const deltLobeGeo = regGeo(new THREE.SphereGeometry(0.06, 22, 18));
    const buildDeltoid = (sx: -1 | 1) => {
      const g = new THREE.Group();
      const cap = cast(new THREE.Mesh(deltCoreGeo, muscleMat));
      cap.scale.set(1.0, 1.14, 1.0);
      const side = cast(new THREE.Mesh(deltLobeGeo, muscleMat));
      side.scale.set(0.92, 1.38, 1.04);
      side.position.set(sx * 0.028, -0.026, 0);
      const front = cast(new THREE.Mesh(deltLobeGeo, muscleMat));
      front.scale.set(0.86, 1.18, 0.88);
      front.position.set(sx * 0.006, -0.018, 0.036);
      const rear = cast(new THREE.Mesh(deltLobeGeo, muscleMat));
      rear.scale.set(0.86, 1.16, 0.88);
      rear.position.set(sx * 0.006, -0.016, -0.036);
      g.add(cap, side, front, rear);
      return { g, cap, side, front, rear };
    };
    const deltL = buildDeltoid(-1);
    const deltR = buildDeltoid(1);

    const makeJoint = (r: number) =>
      cast(new THREE.Mesh(regGeo(new THREE.SphereGeometry(r, 24, 18)), jointMat));

    const elL = makeJoint(0.046);
    const elR = makeJoint(0.046);
    const wrL = makeJoint(0.029);
    const wrR = makeJoint(0.029);
    const knL = makeJoint(0.056);
    const knR = makeJoint(0.056);

    // Sculpted Kneecap Shields (Patella)
    const patellaGeo = regGeo(new THREE.SphereGeometry(0.036, 18, 14));
    const patL = cast(new THREE.Mesh(patellaGeo, muscleMat));
    patL.scale.set(0.92, 1.05, 0.65);
    patL.position.set(0, 0, 0.044);
    const patR = cast(new THREE.Mesh(patellaGeo, muscleMat));
    patR.scale.set(0.92, 1.05, 0.65);
    patR.position.set(0, 0, 0.044);
    knL.add(patL);
    knR.add(patR);

    athlete.add(deltL.g, deltR.g, elL, elR, wrL, wrR, knL, knR);

    // ── Articulated Sculpted Hands (ORIGIN (0,0,0) = EXACT BAR / GRIP CENTER!) ──
    const palmGeo = regGeo(new THREE.SphereGeometry(0.036, 22, 18));
    const cuffGeo = regGeo(new THREE.CylinderGeometry(0.026, 0.031, 0.028, 20));
    const fKnuckleGeo = regGeo(new THREE.SphereGeometry(0.0086, 14, 10));
    const fSegGeo = regGeo(new THREE.CapsuleGeometry(0.0074, 0.022, 10, 12));
    const fTipGeo = regGeo(new THREE.CapsuleGeometry(0.0066, 0.018, 10, 12));
    const thumbSegGeo = regGeo(new THREE.CapsuleGeometry(0.0094, 0.022, 10, 12));
    const thumbTipGeo = regGeo(new THREE.CapsuleGeometry(0.0086, 0.02, 10, 12));

    /**
     * Grip-centered sculpted hand!
     * Origin (0, 0, 0) = EXACT CENTER OF THE BAR / DUMBBELL / HANDLE!
     * Local +X = Bar shaft axis | +Y = wrist -> fingertips | +Z = back of hand | -Z = grip curl pocket
     */
    const buildSculptedHand = (thumbXSign: -1 | 1): SculptedHandRig => {
      const root = new THREE.Group();

      // Wrist anchor sitting directly behind the palm so forearms meet wrist cuffs seamlessly!
      const wristAnchor = new THREE.Object3D();
      wristAnchor.position.set(0, -0.068, 0.02);
      root.add(wristAnchor);

      // Wrist cuff
      const cuff = cast(new THREE.Mesh(cuffGeo, jointMat));
      cuff.position.set(0, -0.056, 0.021);
      root.add(cuff);

      // Palm pad cradled cleanly behind the bar center (+Z side of bar)
      const palm = cast(new THREE.Mesh(palmGeo, handPalmMat));
      palm.scale.set(1.12, 1.06, 0.44);
      palm.position.set(0, -0.016, 0.024);
      root.add(palm);

      // 4 Individual Articulated Fingers curling tightly AROUND (0, 0, 0) bar axis!
      const fingers: FingerRig[] = [];
      const fingerSpecs = [
        { x: thumbXSign * 0.026, len: 1.02 }, // Index
        { x: thumbXSign * 0.0085, len: 1.1 }, // Middle
        { x: -thumbXSign * 0.0085, len: 1.0 }, // Ring
        { x: -thumbXSign * 0.0255, len: 0.84 }, // Pinky
      ];

      for (const spec of fingerSpecs) {
        const basePivot = new THREE.Group();
        basePivot.position.set(spec.x, 0.018, 0.021);

        const knuckle = cast(new THREE.Mesh(fKnuckleGeo, fingerMat));
        basePivot.add(knuckle);

        const prox = cast(new THREE.Mesh(fSegGeo, fingerMat));
        prox.scale.set(1, spec.len, 1);
        prox.position.set(0, 0.018 * spec.len, 0);
        basePivot.add(prox);

        const midPivot = new THREE.Group();
        midPivot.position.set(0, 0.036 * spec.len, 0);
        const mid = cast(new THREE.Mesh(fSegGeo, fingerMat));
        mid.scale.set(0.92, spec.len * 0.8, 0.92);
        mid.position.set(0, 0.014 * spec.len, 0);
        midPivot.add(mid);

        const tipPivot = new THREE.Group();
        tipPivot.position.set(0, 0.028 * spec.len, 0);
        const tip = cast(new THREE.Mesh(fTipGeo, fingerMat));
        tip.scale.set(0.88, spec.len * 0.78, 0.88);
        tip.position.set(0, 0.011 * spec.len, 0);
        tipPivot.add(tip);

        midPivot.add(tipPivot);
        basePivot.add(midPivot);
        root.add(basePivot);

        fingers.push({ basePivot, midPivot, tipPivot });
      }

      // Opposable Thumb wrapping cleanly across the opposite underside of the bar!
      const thumbBase = new THREE.Group();
      thumbBase.position.set(thumbXSign * 0.037, -0.028, 0.008);
      const thumbKn = cast(new THREE.Mesh(fKnuckleGeo, thumbMat));
      thumbKn.scale.setScalar(1.12);
      thumbBase.add(thumbKn);

      const thumbProx = cast(new THREE.Mesh(thumbSegGeo, thumbMat));
      thumbProx.position.set(0, 0.018, 0);
      thumbBase.add(thumbProx);

      const thumbTip = new THREE.Group();
      thumbTip.position.set(0, 0.035, 0);
      const thumbDist = cast(new THREE.Mesh(thumbTipGeo, thumbMat));
      thumbDist.position.set(0, 0.014, 0);
      thumbTip.add(thumbDist);
      thumbBase.add(thumbTip);
      root.add(thumbBase);

      const applyCurl = (grip: GripMode) => {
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
          // Closed tight anatomical fist hugging exact radius 0.020 around bar at (0,0,0)!
          palm.position.set(0, -0.014, 0.025);
          wristAnchor.position.set(0, -0.068, 0.02);
          cuff.position.set(0, -0.054, 0.021);
          for (const f of fingers) {
            f.basePivot.position.y = 0.018;
            f.basePivot.rotation.x = -1.32;
            f.midPivot.rotation.x = -1.34;
            f.tipPivot.rotation.x = -0.95;
          }
          // Opposable thumb wraps underneath bar axis locking grip closed!
          thumbBase.position.set(thumbXSign * 0.037, -0.026, 0.002);
          thumbBase.rotation.set(-1.12, thumbXSign * 0.42, thumbXSign * 0.62);
          thumbTip.rotation.set(-0.78, 0, -thumbXSign * 0.25);
        }
      };

      root.scale.setScalar(1.08);
      applyCurl("overhand");

      return { root, wristAnchor, fingers, thumbBase, thumbTip, applyCurl };
    };

    const handL = buildSculptedHand(-1);
    const handR = buildSculptedHand(1);
    athlete.add(handL.root, handR.root);

    // ── Plump Stylized 3D-Cartoon Upper Arms (Double-Head Bicep Peaks & Tricep Horseshoe!) ──
    const bicepPeakGeo = regGeo(new THREE.SphereGeometry(0.052, 26, 20));
    const bicepSideGeo = regGeo(new THREE.SphereGeometry(0.036, 20, 16));
    const tricepPeakGeo = regGeo(new THREE.SphereGeometry(0.05, 26, 20));
    const buildSplitArm = (sx: -1 | 1) => {
      const g = new THREE.Group();
      const core = cast(new THREE.Mesh(upperArmCoreGeo, coreMat));
      // Full rounded main bicep belly + subtle outer head fullness
      const bicep = cast(new THREE.Mesh(bicepPeakGeo, muscleMat));
      bicep.scale.set(1.02, 2.46, 1.04);
      bicep.position.set(0, -0.035, 0.036);
      const bicepOuter = cast(new THREE.Mesh(bicepSideGeo, muscleMat));
      bicepOuter.scale.set(0.84, 2.4, 0.92);
      bicepOuter.position.set(sx * 0.022, -0.02, 0.024);
      // Distinct lateral/long Tricep horseshoe along -Z
      const tricep = cast(new THREE.Mesh(tricepPeakGeo, muscleMat));
      tricep.scale.set(1.06, 2.52, 0.94);
      tricep.position.set(0, 0.045, -0.034);
      const tricepLat = cast(new THREE.Mesh(bicepSideGeo, muscleMat));
      tricepLat.scale.set(0.86, 2.1, 0.94);
      tricepLat.position.set(sx * 0.024, 0.03, -0.026);
      g.add(core, bicep, bicepOuter, tricep, tricepLat);
      return { g, bicep, bicepOuter, tricep, tricepLat };
    };
    const uArmL = buildSplitArm(-1);
    const uArmR = buildSplitArm(1);

    // Sculpted Tapered Forearms with Brachioradialis belly + subtle wrist cuff band
    const forearmBellyGeo = regGeo(new THREE.SphereGeometry(0.042, 22, 18));
    const wristBandGeo = regGeo(new THREE.CylinderGeometry(0.033, 0.035, 0.055, 20));
    const buildForearm = () => {
      const g = new THREE.Group();
      const core = cast(new THREE.Mesh(forearmCoreGeo, coreMat));
      const belly = cast(new THREE.Mesh(forearmBellyGeo, muscleMat));
      belly.scale.set(1.02, 2.6, 0.98);
      belly.position.set(0, 0.14, 0.014);
      const wristBand = cast(new THREE.Mesh(wristBandGeo, jointMat));
      wristBand.position.set(0, -0.36, 0);
      g.add(core, belly, wristBand);
      return { g, core, belly };
    };
    const foreArmL = buildForearm();
    const foreArmR = buildForearm();

    // Smooth Plump Thighs with 3-Head Sweeping Quads (Outer Sweep + Center + Teardrop!) & Double-Belly Hamstrings
    const quadSweepGeo = regGeo(new THREE.SphereGeometry(0.072, 28, 22));
    const quadSideGeo = regGeo(new THREE.SphereGeometry(0.052, 22, 18));
    const hamBellyGeo = regGeo(new THREE.SphereGeometry(0.064, 28, 22));
    const buildSplitThigh = (sx: -1 | 1) => {
      const g = new THREE.Group();
      const core = cast(new THREE.Mesh(thighCoreGeo, shortsMat));
      const quad = cast(new THREE.Mesh(quadSweepGeo, muscleMat));
      quad.scale.set(1.04, 2.75, 0.94);
      quad.position.set(0, 0.02, 0.044);
      const quadOut = cast(new THREE.Mesh(quadSideGeo, muscleMat));
      quadOut.scale.set(0.86, 2.85, 0.92);
      quadOut.position.set(sx * 0.036, 0.03, 0.016);
      const quadTear = cast(new THREE.Mesh(quadSideGeo, muscleMat));
      quadTear.scale.set(0.8, 1.55, 0.88);
      quadTear.position.set(-sx * 0.032, -0.18, 0.036);
      const ham = cast(new THREE.Mesh(hamBellyGeo, muscleMat));
      ham.scale.set(0.98, 2.55, 0.9);
      ham.position.set(0, 0.03, -0.042);
      g.add(core, quad, quadOut, quadTear, ham);
      return { g, quad, quadOut, quadTear, ham };
    };
    const thighL = buildSplitThigh(-1);
    const thighR = buildSplitThigh(1);

    // Smooth Full Diamond Gastrocnemius Calves (Twin Medial + Lateral Lobes)
    const gastrocGeo = regGeo(new THREE.SphereGeometry(0.052, 24, 18));
    const buildCalf = () => {
      const g = new THREE.Group();
      const core = cast(new THREE.Mesh(calfCoreGeo, coreMat));
      const gastrocL = cast(new THREE.Mesh(gastrocGeo, muscleMat));
      gastrocL.scale.set(0.74, 2.18, 0.98);
      gastrocL.position.set(-0.018, 0.14, -0.034);
      const gastrocR = cast(new THREE.Mesh(gastrocGeo, muscleMat));
      gastrocR.scale.set(0.74, 2.18, 0.98);
      gastrocR.position.set(0.018, 0.14, -0.034);
      g.add(core, gastrocL, gastrocR);
      return { g, gastrocL, gastrocR };
    };
    const calfL = buildCalf();
    const calfR = buildCalf();

    // Stylized 3D-Cartoon Athletic Sneakers (plump rounded upper, toe bumper, chunky contoured midsole, collar & heel band)
    const shoeUpperGeo = regGeo(new THREE.CapsuleGeometry(0.048, 0.128, 14, 22));
    const shoeSoleGeo = regGeo(new THREE.CapsuleGeometry(0.052, 0.138, 12, 22));
    const shoeToeGeo = regGeo(new THREE.SphereGeometry(0.048, 20, 14));
    const shoeCollarGeo = regGeo(new THREE.TorusGeometry(0.036, 0.012, 10, 20));
    const shoeHeelGeo = regGeo(new THREE.TorusGeometry(0.042, 0.009, 10, 22, Math.PI));

    const buildShoe = () => {
      const g = new THREE.Group();
      const upper = cast(new THREE.Mesh(shoeUpperGeo, shoeMat));
      upper.rotation.x = Math.PI / 2;
      upper.scale.set(1.06, 1.0, 0.72);
      upper.position.set(0, 0.014, 0);

      const toe = cast(new THREE.Mesh(shoeToeGeo, shoeMat));
      toe.scale.set(1.04, 0.56, 1.15);
      toe.position.set(0, -0.002, 0.082);

      const sole = cast(new THREE.Mesh(shoeSoleGeo, soleMat));
      sole.rotation.x = Math.PI / 2;
      sole.scale.set(1.12, 1.02, 0.38);
      sole.position.set(0, -0.02, 0.004);

      const collar = cast(new THREE.Mesh(shoeCollarGeo, jointMat));
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, 0.042, -0.038);

      const heelBand = new THREE.Mesh(shoeHeelGeo, accentMat);
      heelBand.rotation.x = Math.PI / 2;
      heelBand.rotation.z = Math.PI;
      heelBand.position.set(0, 0.014, -0.072);

      g.add(upper, toe, sole, collar, heelBand);
      return g;
    };
    const shoeL = buildShoe();
    const shoeR = buildShoe();

    athlete.add(
      uArmL.g,
      uArmR.g,
      foreArmL.g,
      foreArmR.g,
      thighL.g,
      thighR.g,
      calfL.g,
      calfR.g,
      shoeL,
      shoeR
    );

    // ── Free-Weight Equipment Props ───────────────────────────
    const barbellGroup = new THREE.Group();
    const shaft = cast(
      new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.015, 0.015, 1.62, 20)), chromeMat)
    );
    shaft.rotation.z = Math.PI / 2;
    barbellGroup.add(shaft);
    for (const side of [-1, 1]) {
      const collar = cast(
        new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 18)), chromeMat)
      );
      collar.rotation.z = Math.PI / 2;
      collar.position.x = side * 0.56;
      barbellGroup.add(collar);

      const p1 = cast(
        new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.19, 0.19, 0.044, 32)), ironMat)
      );
      p1.rotation.z = Math.PI / 2;
      p1.position.x = side * 0.61;
      barbellGroup.add(p1);

      const p2 = cast(
        new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.145, 0.145, 0.034, 28)), ironMat)
      );
      p2.rotation.z = Math.PI / 2;
      p2.position.x = side * 0.67;
      barbellGroup.add(p2);

      const ringCap = new THREE.Mesh(regGeo(new THREE.TorusGeometry(0.085, 0.009, 10, 28)), accentMat);
      ringCap.rotation.y = Math.PI / 2;
      ringCap.position.x = side * 0.692;
      barbellGroup.add(ringCap);
    }
    scene.add(barbellGroup);

    // Hex Dumbbells (local X = chrome handle shaft axis -> matches hand local X!)
    const dbHandleGeo = regGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.17, 16));
    const dbWeightGeo = regGeo(new THREE.CylinderGeometry(0.068, 0.068, 0.056, 6));
    const dbStripeGeo = regGeo(new THREE.CylinderGeometry(0.07, 0.07, 0.009, 6));
    const makeDumbbell = () => {
      const g = new THREE.Group();
      const handle = cast(new THREE.Mesh(dbHandleGeo, chromeMat));
      handle.rotation.z = Math.PI / 2;
      g.add(handle);
      for (const s of [-1, 1]) {
        const w = cast(new THREE.Mesh(dbWeightGeo, ironMat));
        w.rotation.z = Math.PI / 2;
        w.position.x = s * 0.092;
        const stripe = new THREE.Mesh(dbStripeGeo, accentMat);
        stripe.rotation.z = Math.PI / 2;
        stripe.position.x = s * 0.092;
        g.add(w, stripe);
      }
      return g;
    };
    const dbL = makeDumbbell();
    const dbR = makeDumbbell();
    scene.add(dbL, dbR);

    // Cast-Iron Kettlebell (top chrome handle sits straight at y = 0!)
    const kbGroup = new THREE.Group();
    const kbBall = cast(new THREE.Mesh(regGeo(new THREE.SphereGeometry(0.096, 24, 18)), ironMat));
    kbBall.position.y = -0.145;
    const kbBase = cast(
      new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.066, 0.07, 0.02, 20)), rubberMat)
    );
    kbBase.position.y = -0.232;
    const kbHandle = cast(
      new THREE.Mesh(regGeo(new THREE.TorusGeometry(0.064, 0.015, 12, 24, Math.PI)), chromeMat)
    );
    kbHandle.position.y = -0.062;
    kbGroup.add(kbBall, kbBase, kbHandle);
    scene.add(kbGroup);

    // Resistance Band
    const bandMesh = new THREE.Mesh(cylUnit, bandMat);
    scene.add(bandMesh);

    // Pull-Up Rig (topBar at y = 1.96, z = 0)
    const pullupRig = new THREE.Group();
    const topBar = cast(
      new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.02, 0.02, 1.38, 18)), chromeMat)
    );
    topBar.rotation.z = Math.PI / 2;
    topBar.position.set(0, 1.96, 0);
    pullupRig.add(topBar);
    const barBand = new THREE.Mesh(
      regGeo(new THREE.CylinderGeometry(0.023, 0.023, 0.14, 18)),
      accentMat
    );
    barBand.rotation.z = Math.PI / 2;
    barBand.position.set(0, 1.96, 0);
    pullupRig.add(barBand);
    for (const sx of [-0.68, 0.68]) {
      const post = cast(new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.065, 2.04, 0.065)), frameMat));
      post.position.set(sx, 1.02, 0);
      const foot = cast(new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.12, 0.045, 0.84)), rubberMat));
      foot.position.set(sx, 0.022, 0);
      const gusset = cast(new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.05, 0.05, 0.36)), frameMat));
      gusset.position.set(sx, 0.22, -0.18);
      gusset.rotation.x = 0.65;
      pullupRig.add(post, foot, gusset);
    }
    const topCross = cast(new THREE.Mesh(regGeo(new THREE.BoxGeometry(1.42, 0.065, 0.065)), frameMat));
    topCross.position.set(0, 2.05, -0.06);
    pullupRig.add(topCross);
    scene.add(pullupRig);

    // Dip Station (rails at x = ±0.30, y = 0.83)
    const dipRig = new THREE.Group();
    const dipBase = cast(new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.72, 0.045, 0.84)), rubberMat));
    dipBase.position.set(0, 0.022, -0.05);
    dipRig.add(dipBase);
    for (const sx of [-0.3, 0.3]) {
      const rail = cast(
        new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.88, 16)), chromeMat)
      );
      rail.rotation.x = Math.PI / 2;
      rail.position.set(sx, 0.83, -0.05);
      const grip = cast(
        new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.023, 0.023, 0.28, 16)), rubberMat)
      );
      grip.rotation.x = Math.PI / 2;
      grip.position.set(sx, 0.83, 0);
      const leg1 = cast(new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.05, 0.82, 0.05)), frameMat));
      leg1.position.set(sx, 0.42, -0.35);
      const leg2 = cast(new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.05, 0.82, 0.05)), frameMat));
      leg2.position.set(sx, 0.42, 0.25);
      dipRig.add(rail, grip, leg1, leg2);
    }
    scene.add(dipRig);

    // ── FULL 3D GYM MACHINES (14 STATIONS) ────────────────────
    const latRig = buildLatPulldownMachine(machineMats, cylUnit, isSoftwareGl);
    const rowRig = buildCableRowMachine(machineMats, cylUnit, isSoftwareGl);
    const towerRig = buildCableTowerMachine(machineMats, cylUnit, isSoftwareGl);
    const crossoverRig = buildDualCrossoverRig(machineMats, cylUnit, isSoftwareGl);
    const legPressRig = buildLegPressMachine(machineMats, isSoftwareGl);
    const legMachineRig = buildLegMachine(machineMats, cylUnit, isSoftwareGl);
    const benchRackRig = buildBenchRackRig(machineMats, isSoftwareGl);
    const pecDeckRig = buildPecDeckMachine(machineMats, isSoftwareGl);
    const chestPressRig = buildChestPressMachine(machineMats, isSoftwareGl);
    const smithRig = buildSmithMachine(machineMats, isSoftwareGl);
    const preacherRig = buildPreacherBench(machineMats, isSoftwareGl);
    const romanChairRig = buildRomanChair(machineMats, isSoftwareGl);
    const seatedCalfRig = buildSeatedCalfMachine(machineMats, isSoftwareGl);
    const hipAbductorRig = buildHipAbductorMachine(machineMats, isSoftwareGl);

    scene.add(
      latRig.group,
      rowRig.group,
      towerRig.group,
      crossoverRig.group,
      legPressRig.group,
      legMachineRig.group,
      benchRackRig.group,
      pecDeckRig.group,
      chestPressRig.group,
      smithRig.group,
      preacherRig.group,
      romanChairRig.group,
      seatedCalfRig.group,
      hipAbductorRig.group
    );

    const setActiveMuscles = (active: MuscleHighlight, pulse: number) => {
      activeMat.emissiveIntensity = 0.44 + pulse * 1.08;
      const swell = 1 + pulse * 0.16;

      const isChest = active === "chest";
      pecL.material = isChest ? activeMat : muscleMat;
      pecR.material = isChest ? activeMat : muscleMat;
      pecUpperL.material = isChest ? activeMat : muscleMat;
      pecUpperR.material = isChest ? activeMat : muscleMat;
      pecL.scale.set(
        1.14 * (isChest ? swell : 1),
        0.8 * (isChest ? swell : 1),
        0.62 * (isChest ? swell * 1.08 : 1)
      );
      pecR.scale.set(
        1.14 * (isChest ? swell : 1),
        0.8 * (isChest ? swell : 1),
        0.62 * (isChest ? swell * 1.08 : 1)
      );

      const isSh = active === "shoulders";
      for (const d of [deltL, deltR]) {
        d.cap.material = isSh ? activeMat : muscleMat;
        d.side.material = isSh ? activeMat : muscleMat;
        d.front.material = isSh ? activeMat : muscleMat;
        d.rear.material = isSh ? activeMat : muscleMat;
        d.g.scale.setScalar(isSh ? 1 + pulse * 0.14 : 1);
      }

      const isBic = active === "biceps";
      const isTri = active === "triceps";
      for (const arm of [uArmL, uArmR]) {
        arm.bicep.material = isBic ? activeMat : muscleMat;
        arm.bicepOuter.material = isBic ? activeMat : muscleMat;
        arm.bicep.scale.set(
          1.02 * (isBic ? swell * 1.08 : 1),
          2.46,
          1.04 * (isBic ? swell * 1.18 : 1)
        );
        arm.bicepOuter.scale.set(
          0.84 * (isBic ? swell * 1.05 : 1),
          2.4,
          0.92 * (isBic ? swell * 1.12 : 1)
        );

        arm.tricep.material = isTri ? activeMat : muscleMat;
        arm.tricepLat.material = isTri ? activeMat : muscleMat;
        arm.tricep.scale.set(
          1.06 * (isTri ? swell * 1.08 : 1),
          2.52,
          0.94 * (isTri ? swell * 1.14 : 1)
        );
        arm.tricepLat.scale.set(
          0.86 * (isTri ? swell * 1.05 : 1),
          2.1,
          0.94 * (isTri ? swell * 1.1 : 1)
        );
      }

      const isFore = active === "forearms";
      foreArmL.belly.material = isFore ? activeMat : muscleMat;
      foreArmR.belly.material = isFore ? activeMat : muscleMat;
      foreArmL.belly.scale.set(
        1.02 * (isFore ? swell : 1),
        2.6,
        0.98 * (isFore ? swell * 1.08 : 1)
      );
      foreArmR.belly.scale.set(
        1.02 * (isFore ? swell : 1),
        2.6,
        0.98 * (isFore ? swell * 1.08 : 1)
      );

      const isBack = active === "back";
      backL.material = isBack ? activeMat : muscleMat;
      backR.material = isBack ? activeMat : muscleMat;
      latWingL.material = isBack ? activeMat : muscleMat;
      latWingR.material = isBack ? activeMat : muscleMat;
      rhomL.material = isBack ? activeMat : muscleMat;
      rhomR.material = isBack ? activeMat : muscleMat;
      trapsCollar.material = isBack ? activeMat : muscleMat;
      trapL.material = isBack ? activeMat : muscleMat;
      trapR.material = isBack ? activeMat : muscleMat;

      const isCore = active === "core";
      for (const ab of abPlates) ab.material = isCore ? activeMat : muscleMat;
      for (const sr of serratusPlates) sr.material = isCore ? activeMat : muscleMat;
      obL.material = isCore ? activeMat : muscleMat;
      obR.material = isCore ? activeMat : muscleMat;

      const isGlu = active === "glutes";
      gluteL.material = isGlu ? activeMat : muscleMat;
      gluteR.material = isGlu ? activeMat : muscleMat;
      gluteL.scale.set(
        1.06 * (isGlu ? swell * 0.96 : 1),
        1.0 * (isGlu ? swell * 0.96 : 1),
        0.98 * (isGlu ? swell * 1.04 : 1)
      );
      gluteR.scale.set(
        1.06 * (isGlu ? swell * 0.96 : 1),
        1.0 * (isGlu ? swell * 0.96 : 1),
        0.98 * (isGlu ? swell * 1.04 : 1)
      );

      const isQuad = active === "quads";
      const isHam = active === "hamstrings";
      for (const th of [thighL, thighR]) {
        th.quad.material = isQuad ? activeMat : muscleMat;
        th.quadOut.material = isQuad ? activeMat : muscleMat;
        th.quadTear.material = isQuad ? activeMat : muscleMat;
        th.ham.material = isHam ? activeMat : muscleMat;
      }

      const isCalf = active === "calves";
      for (const cf of [calfL, calfR]) {
        cf.gastrocL.material = isCalf ? activeMat : muscleMat;
        cf.gastrocR.material = isCalf ? activeMat : muscleMat;
        cf.gastrocL.scale.set(
          0.74 * (isCalf ? swell : 1),
          2.18,
          0.98 * (isCalf ? swell * 1.1 : 1)
        );
        cf.gastrocR.scale.set(
          0.74 * (isCalf ? swell : 1),
          2.18,
          0.98 * (isCalf ? swell * 1.1 : 1)
        );
      }
    };

    // Pre-allocated landmark & orientation vectors
    const pHead = new THREE.Vector3();
    const pNeck = new THREE.Vector3();
    const pShL = new THREE.Vector3();
    const pShR = new THREE.Vector3();
    const pElL = new THREE.Vector3();
    const pElR = new THREE.Vector3();
    const pWrL = new THREE.Vector3();
    const pWrR = new THREE.Vector3();
    const pWrSocketL = new THREE.Vector3();
    const pWrSocketR = new THREE.Vector3();
    const pHpL = new THREE.Vector3();
    const pHpR = new THREE.Vector3();
    const pKnL = new THREE.Vector3();
    const pKnR = new THREE.Vector3();
    const pAkL = new THREE.Vector3();
    const pAkR = new THREE.Vector3();
    const pHandMid = new THREE.Vector3();
    const pAnkleMid = new THREE.Vector3();
    const torsoFwd = new THREE.Vector3();
    const gFingerL = new THREE.Vector3();
    const gKnuckleL = new THREE.Vector3();
    const gFingerR = new THREE.Vector3();
    const gKnuckleR = new THREE.Vector3();
    const limbFrontL = new THREE.Vector3();
    const limbFrontR = new THREE.Vector3();
    const bodyQuat = new THREE.Quaternion();

    const applyGripPose = (motionId: AnimationMotionId) => {
      const mode = getGripMode(motionId);
      handL.applyCurl(mode);
      handR.applyCurl(mode);

      gFingerL.subVectors(pWrL, pElL).normalize();
      gFingerR.subVectors(pWrR, pElR).normalize();

      if (mode === "flat") {
        gFingerL.set(0, 0.04, 1);
        gKnuckleL.set(0, 1, 0);
        gFingerR.set(0, 0.04, 1);
        gKnuckleR.set(0, 1, 0);
      } else if (
        motionId === "bench_press" ||
        motionId === "decline_press" ||
        motionId === "close_grip_bench" ||
        motionId === "incline_press" ||
        motionId === "incline_barbell_press" ||
        motionId === "smith_incline_press"
      ) {
        gFingerL.set(0, 1, 0.14);
        gKnuckleL.set(0, -0.1, -1);
        gFingerR.set(0, 1, 0.14);
        gKnuckleR.set(0, -0.1, -1);
      } else if (motionId === "chest_fly") {
        // Lying chest fly: fingers point straight UP (+Y), palms face inward toward midline
        gFingerL.set(0, 1, 0);
        gKnuckleL.set(-1, 0, 0);
        gFingerR.set(0, 1, 0);
        gKnuckleR.set(1, 0, 0);
      } else if (motionId === "skullcrusher") {
        // Supine skullcrusher: fingers follow forearm direction upward/back
        gKnuckleL.set(0, 0.25, 1);
        gKnuckleR.set(0, 0.25, 1);
      } else if (motionId === "overhead_press" || motionId === "machine_shoulder_press") {
        // Overhead press: palms face forward (+Z), knuckles point slightly back/down
        gFingerL.set(0, 0.96, 0.25);
        gKnuckleL.set(0, 0.15, -1);
        gFingerR.set(0, 0.96, 0.25);
        gKnuckleR.set(0, 0.15, -1);
      } else if (motionId === "squat" || motionId === "smith_squat" || motionId === "good_morning") {
        // Back squat rack grip: palms wrap over bar behind traps
        gFingerL.set(0, 0.72, -0.68);
        gKnuckleL.set(0, 0.68, 0.72);
        gFingerR.set(0, 0.72, -0.68);
        gKnuckleR.set(0, 0.68, 0.72);
      } else if (mode === "overhand") {
        if (motionId === "pullup" || motionId === "lat_pulldown") {
          gFingerL.set(0, 0.25, 1);
          gKnuckleL.set(0, 0.85, -0.5);
          gFingerR.set(0, 0.25, 1);
          gKnuckleR.set(0, 0.85, -0.5);
        } else if (motionId === "machine_chest_press") {
          gFingerL.set(0, 0.2, 1);
          gKnuckleL.set(0, 1, -0.15);
          gFingerR.set(0, 0.2, 1);
          gKnuckleR.set(0, 1, -0.15);
        } else if (motionId === "lateral_raise" || motionId === "reverse_wrist_curl") {
          // Pronated: palms down, knuckles up
          gFingerL.set(0, 0.08, 1);
          gKnuckleL.set(0, 1, 0);
          gFingerR.set(0, 0.08, 1);
          gKnuckleR.set(0, 1, 0);
        } else {
          gFingerL.set(0, -0.95, 0.28);
          gKnuckleL.set(0, 0.28, 0.95);
          gFingerR.set(0, -0.95, 0.28);
          gKnuckleR.set(0, 0.28, 0.95);
        }
      } else if (mode === "underhand") {
        if (motionId === "wrist_curl") {
          // Seated palm-up wrist curl: fingers forward, knuckles DOWN (-Y)
          gFingerL.set(0, 0.12, 1);
          gKnuckleL.set(0, -1, 0.12);
          gFingerR.set(0, 0.12, 1);
          gKnuckleR.set(0, -1, 0.12);
        } else {
          gFingerL.set(0, 0.35, 0.92);
          gKnuckleL.set(0, -0.92, 0.35);
          gFingerR.set(0, 0.35, 0.92);
          gKnuckleR.set(0, -0.92, 0.35);
        }
      } else if (mode === "neutral") {
        if (motionId === "pec_deck_fly" || motionId === "reverse_pec_deck") {
          // Vertical grip bars: fingers point along horizontal forward, knuckles outward
          gFingerL.set(0, 0.1, 1);
          gKnuckleL.set(-1, 0, 0);
          gFingerR.set(0, 0.1, 1);
          gKnuckleR.set(1, 0, 0);
        } else {
          gFingerL.set(0, 0.1, 1);
          gKnuckleL.set(-1, 0.06, 0);
          gFingerR.set(0, 0.1, 1);
          gKnuckleR.set(1, 0.06, 0);
        }
      } else if (mode === "rope") {
        if (motionId === "face_pull" || motionId === "cable_crunch") {
          // Hands near temples/forehead pulling toward face
          gKnuckleL.set(-1, 0.1, 0.15);
          gKnuckleR.set(1, 0.1, 0.15);
        } else {
          gFingerL.set(0, -0.82, 0.56);
          gKnuckleL.set(-1, 0.14, 0.18);
          gFingerR.set(0, -0.82, 0.56);
          gKnuckleR.set(1, 0.14, 0.18);
        }
      } else {
        gKnuckleL.set(-1, 0.1, 0.2);
        gKnuckleR.set(1, 0.1, 0.2);
      }

      orientHand(handL.root, gFingerL, gKnuckleL);
      orientHand(handR.root, gFingerR, gKnuckleR);
    };

    const applyPose = (a: Pose3D, b: Pose3D, eased: number, motionId: AnimationMotionId) => {
      lerpTuple(a.head, b.head, eased, pHead);
      lerpTuple(a.neck, b.neck, eased, pNeck);
      lerpTuple(a.shoulderL, b.shoulderL, eased, pShL);
      lerpTuple(a.shoulderR, b.shoulderR, eased, pShR);
      lerpTuple(a.elbowL, b.elbowL, eased, pElL);
      lerpTuple(a.elbowR, b.elbowR, eased, pElR);
      lerpTuple(a.wristL, b.wristL, eased, pWrL);
      lerpTuple(a.wristR, b.wristR, eased, pWrR);
      lerpTuple(a.hipL, b.hipL, eased, pHpL);
      lerpTuple(a.hipR, b.hipR, eased, pHpR);
      lerpTuple(a.kneeL, b.kneeL, eased, pKnL);
      lerpTuple(a.kneeR, b.kneeR, eased, pKnR);
      lerpTuple(a.ankleL, b.ankleL, eased, pAkL);
      lerpTuple(a.ankleR, b.ankleR, eased, pAkR);

      // Lock hands tightly onto fixed gym rig bars so ZERO floating gap appears!
      if (a.prop === "pullup_bar") {
        pWrL.y = 1.96;
        pWrL.z = 0;
        pWrR.y = 1.96;
        pWrR.z = 0;
      } else if (a.prop === "dip_bars") {
        pWrL.x = -0.3;
        pWrL.y = 0.83;
        pWrR.x = 0.3;
        pWrR.y = 0.83;
      } else if (a.machine === "lat_pulldown") {
        pWrL.x = -0.42;
        pWrR.x = 0.42;
      } else if (a.machine === "cable_row") {
        pWrL.x = -0.075;
        pWrR.x = 0.075;
      }

      // Compute orthonormal torso basis (+Z forward)
      _vA.addVectors(pHpL, pHpR).multiplyScalar(0.5);
      _vB.addVectors(pShL, pShR).multiplyScalar(0.5);
      _vMid.addVectors(_vA, _vB).multiplyScalar(0.5);
      torsoGroup.position.copy(_vMid);
      computeBodyQuaternion(_vA, _vB, pShL, pShR, a.facingHint, bodyQuat);
      torsoGroup.quaternion.copy(bodyQuat);
      torsoFwd.set(0, 0, 1).applyQuaternion(bodyQuat);

      headGroup.position.copy(pHead);
      headGroup.quaternion.copy(bodyQuat);
      alignLimb(neckGroup, pNeck, pHead);

      deltL.g.position.copy(pShL);
      deltR.g.position.copy(pShR);
      deltL.g.quaternion.copy(bodyQuat);
      deltR.g.quaternion.copy(bodyQuat);
      elL.position.copy(pElL);
      elR.position.copy(pElR);
      knL.position.copy(pKnL);
      knR.position.copy(pKnR);

      // Position & orient grip-centered hands FIRST so wrist sockets are exact!
      handL.root.position.copy(pWrL);
      handR.root.position.copy(pWrR);
      applyGripPose(motionId);
      handL.root.updateMatrixWorld(true);
      handR.root.updateMatrixWorld(true);
      handL.wristAnchor.getWorldPosition(pWrSocketL);
      handR.wristAnchor.getWorldPosition(pWrSocketR);
      wrL.position.copy(pWrSocketL);
      wrR.position.copy(pWrSocketR);

      // Oriented upper arms: bicep peak (+Z) ALWAYS points cleanly toward anterior/curl direction!
      limbFrontL.copy(torsoFwd).addScaledVector(_vC.subVectors(pWrL, pElL).normalize(), 0.75).normalize();
      limbFrontR.copy(torsoFwd).addScaledVector(_vC.subVectors(pWrR, pElR).normalize(), 0.75).normalize();
      alignLimbOriented(uArmL.g, pElL, pShL, limbFrontL);
      alignLimbOriented(uArmR.g, pElR, pShR, limbFrontR);

      // Forearms run seamlessly from elbow straight to hand's wrist cuff socket!
      alignLimbOriented(foreArmL.g, pWrSocketL, pElL, torsoFwd);
      alignLimbOriented(foreArmR.g, pWrSocketR, pElR, torsoFwd);

      // Oriented thighs & calves: quads ALWAYS front (+Z), hamstrings & calves ALWAYS rear (-Z)!
      alignLimbOriented(thighL.g, pKnL, pHpL, torsoFwd);
      alignLimbOriented(thighR.g, pKnR, pHpR, torsoFwd);
      alignLimbOriented(calfL.g, pAkL, pKnL, torsoFwd);
      alignLimbOriented(calfR.g, pAkR, pKnR, torsoFwd);

      // Shoes sit flush on ground or angled on leg press / cable row footplates
      shoeL.position.set(pAkL.x, Math.max(0.036, pAkL.y - 0.03), pAkL.z + 0.05);
      shoeR.position.set(pAkR.x, Math.max(0.036, pAkR.y - 0.03), pAkR.z + 0.05);
      if (a.machine === "leg_press") {
        shoeL.rotation.x = -0.7;
        shoeR.rotation.x = -0.7;
      } else if (a.machine === "cable_row") {
        shoeL.rotation.x = -1.2;
        shoeR.rotation.x = -1.2;
      } else {
        shoeL.rotation.x = 0;
        shoeR.rotation.x = 0;
      }

      contactShadow.position.set(_vA.x, 0.012, _vA.z);
      setActiveMuscles(a.activeMuscle, eased);

      // ── Props LOCKED DEAD-CENTER INSIDE THE CURLED HANDS! ──
      barbellGroup.visible = a.prop === "barbell";
      if (barbellGroup.visible) {
        pHandMid.addVectors(pWrL, pWrR).multiplyScalar(0.5);
        barbellGroup.position.copy(pHandMid);
        _dir.subVectors(pWrR, pWrL).normalize();
        barbellGroup.quaternion.setFromUnitVectors(_unitX, _dir);
      }

      dbL.visible = a.prop === "dumbbells" && motionId !== "single_arm_row";
      dbR.visible = a.prop === "dumbbells";
      if (dbR.visible) {
        if (dbL.visible) {
          dbL.position.copy(pWrL);
          dbL.quaternion.copy(handL.root.quaternion);
        }
        dbR.position.copy(pWrR);
        dbR.quaternion.copy(handR.root.quaternion);
      }

      kbGroup.visible = a.prop === "kettlebell";
      if (kbGroup.visible) {
        pHandMid.addVectors(pWrL, pWrR).multiplyScalar(0.5);
        kbGroup.position.copy(pHandMid);
      }

      bandMesh.visible = a.prop === "band";
      if (bandMesh.visible) {
        alignLimb(bandMesh, pWrL, pWrR, 0.014);
      }

      pullupRig.visible = a.prop === "pullup_bar";
      dipRig.visible = a.prop === "dip_bars";

      // ── FULL 3D GYM MACHINES ────────────────────────────────
      const machine = a.machine ?? "none";

      latRig.group.visible = machine === "lat_pulldown";
      if (latRig.group.visible) {
        pHandMid.addVectors(pWrL, pWrR).multiplyScalar(0.5);
        // Shift bar UP +0.065 so angled rubber grip sleeves sit DEAD CENTER inside both fists!
        latRig.barMesh.position.set(pHandMid.x, pHandMid.y + 0.065, pHandMid.z);
        alignLimb(latRig.cableToBar, latRig.pulleyPos, latRig.barMesh.position, 0.006);
        const plateY = latRig.weightStack.baseY + eased * latRig.weightStack.maxTravel;
        latRig.weightStack.movingPlates.position.y = plateY;
        _vA.set(0, 2.09, 0.88);
        _vB.set(0, plateY + 0.5, 0.88);
        alignLimb(latRig.cableToStack, _vA, _vB, 0.006);
      }

      rowRig.group.visible = machine === "cable_row";
      if (rowRig.group.visible) {
        pHandMid.addVectors(pWrL, pWrR).multiplyScalar(0.5);
        rowRig.vHandle.position.set(pHandMid.x, pHandMid.y, pHandMid.z + 0.02);
        alignLimb(rowRig.cableToHandle, rowRig.pulleyPos, pHandMid, 0.006);
        const plateY = rowRig.weightStack.baseY + eased * rowRig.weightStack.maxTravel;
        rowRig.weightStack.movingPlates.position.y = plateY;
        _vA.set(0, 2.0, 1.18);
        _vB.set(0, plateY + 0.5, 1.18);
        alignLimb(rowRig.cableToStack, _vA, _vB, 0.006);
      }

      towerRig.group.visible = machine === "cable_tower";
      if (towerRig.group.visible && a.cableOrigin) {
        const behind = a.cableOrigin[2] < 0;
        const tz = behind ? a.cableOrigin[2] - 0.22 : a.cableOrigin[2] + 0.22;
        const py = a.cableOrigin[1];
        towerRig.group.position.set(0, 0, tz);
        towerRig.group.rotation.y = behind ? Math.PI : 0;
        towerRig.carriage.position.set(0, py, -0.14);

        const plateY = towerRig.weightStack.baseY + eased * towerRig.weightStack.maxTravel;
        towerRig.weightStack.movingPlates.position.y = plateY;

        _vA.set(0, 2.13, 0.1);
        _vB.set(0, plateY + 0.5, 0.1);
        alignLimb(towerRig.cableToStack, _vA, _vB, 0.006);

        _vA.set(0, py, -0.23);
        const isRope = a.cableAttachment === "rope";
        towerRig.ropeGroup.visible = isRope;
        towerRig.barMesh.visible = !isRope;

        const dzSign = behind ? -1 : 1;
        _vB.set(behind ? -pWrL.x : pWrL.x, pWrL.y, (pWrL.z - tz) * dzSign);
        _vC.set(behind ? -pWrR.x : pWrR.x, pWrR.y, (pWrR.z - tz) * dzSign);
        pHandMid.addVectors(_vB, _vC).multiplyScalar(0.5);

        if (isRope) {
          alignLimb(towerRig.cableL, _vA, pHandMid, 0.006);
          towerRig.cableR.visible = false;
          alignLimb(towerRig.ropeSegL, pHandMid, _vB, 0.017);
          alignLimb(towerRig.ropeSegR, pHandMid, _vC, 0.017);
        } else if (motionId === "cable_lateral_raise") {
          towerRig.barMesh.visible = false;
          alignLimb(towerRig.cableL, _vA, _vC, 0.006);
          towerRig.cableR.visible = false;
        } else {
          towerRig.barMesh.position.copy(pHandMid);
          alignLimb(towerRig.cableL, _vA, pHandMid, 0.006);
          towerRig.cableR.visible = false;
        }
      }

      crossoverRig.group.visible = machine === "cable_crossover";
      if (crossoverRig.group.visible) {
        alignLimb(crossoverRig.cableL, crossoverRig.pulleyL, pWrL, 0.006);
        alignLimb(crossoverRig.cableR, crossoverRig.pulleyR, pWrR, 0.006);
        crossoverRig.handleL.position.copy(pWrL);
        crossoverRig.handleL.quaternion.copy(handL.root.quaternion);
        crossoverRig.handleR.position.copy(pWrR);
        crossoverRig.handleR.quaternion.copy(handR.root.quaternion);
        crossoverRig.stackL.movingPlates.position.y =
          crossoverRig.stackL.baseY + eased * crossoverRig.stackL.maxTravel;
        crossoverRig.stackR.movingPlates.position.y =
          crossoverRig.stackR.baseY + eased * crossoverRig.stackR.maxTravel;
      }

      legPressRig.group.visible = machine === "leg_press";
      if (legPressRig.group.visible) {
        pAnkleMid.addVectors(pAkL, pAkR).multiplyScalar(0.5);
        legPressRig.sled.position.set(0, pAnkleMid.y + 0.05, pAnkleMid.z + 0.14);
      }

      const isLegMach = machine === "leg_extension" || machine === "leg_curl";
      legMachineRig.group.visible = isLegMach;
      if (isLegMach) {
        legMachineRig.thighPad.visible = machine === "leg_curl";
        // Roller sits on front shin for leg extension, behind Achilles tendon for leg curl!
        legMachineRig.rollerPad.position.z = machine === "leg_extension" ? 0.05 : -0.05;
        pAnkleMid.addVectors(pAkL, pAkR).multiplyScalar(0.5);
        const dy = pAnkleMid.y - 0.54;
        const dz = pAnkleMid.z - 0.3;
        const angle = Math.atan2(dz, -dy);
        legMachineRig.swingPivot.rotation.x = -angle;
        legMachineRig.weightStack.movingPlates.position.y =
          legMachineRig.weightStack.baseY + eased * legMachineRig.weightStack.maxTravel;

        _vA.set(-0.62, 1.38, -0.04);
        _vB.set(-0.26, 0.62, 0.24);
        alignLimb(legMachineRig.cableToCam, _vA, _vB, 0.006);
      }

      // 8. Pec Deck / Reverse Pec Deck Fly Machine (exact handle offset compensation!)
      pecDeckRig.group.visible = machine === "pec_deck";
      if (pecDeckRig.group.visible) {
        const handleAlpha = Math.atan2(0.08, 0.5);
        const angleL = Math.atan2(pWrL.z + 0.04, -(pWrL.x + 0.08)) - handleAlpha;
        const angleR = Math.atan2(pWrR.z + 0.04, pWrR.x - 0.08) - handleAlpha;
        pecDeckRig.armPivotL.rotation.y = Math.max(-0.25, Math.min(1.45, angleL));
        pecDeckRig.armPivotR.rotation.y = -Math.max(-0.25, Math.min(1.45, angleR));
        pecDeckRig.weightStack.movingPlates.position.y =
          pecDeckRig.weightStack.baseY + eased * pecDeckRig.weightStack.maxTravel;
      }

      // 9. Seated Chest Press / Shoulder Press Machine
      chestPressRig.group.visible = machine === "chest_press_machine";
      if (chestPressRig.group.visible) {
        chestPressRig.armL.position.copy(pWrL);
        chestPressRig.armR.position.copy(pWrR);
        chestPressRig.weightStack.movingPlates.position.y =
          chestPressRig.weightStack.baseY + eased * chestPressRig.weightStack.maxTravel;
      }

      // 10. Full Vertical Guided Smith Machine
      smithRig.group.visible = machine === "smith_machine";
      if (smithRig.group.visible) {
        pHandMid.addVectors(pWrL, pWrR).multiplyScalar(0.5);
        smithRig.carriage.position.set(0, pHandMid.y, 0);
        smithRig.benchGroup.visible = motionId === "smith_incline_press";
      }

      // 11. 45° Preacher Curl Station
      preacherRig.group.visible = machine === "preacher_bench";

      // 12. 45° Roman Chair / Hyperextension Bench
      romanChairRig.group.visible = machine === "roman_chair";

      // 13. Plate-Loaded Seated Calf Raise Machine
      seatedCalfRig.group.visible = machine === "seated_calf_machine";
      if (seatedCalfRig.group.visible) {
        const lift = (pKnL.y + pKnR.y) * 0.5 - 0.48;
        seatedCalfRig.leverPivot.rotation.x = Math.max(-0.1, lift * 1.85);
      }

      // 14. Seated Hip Abductor / Adductor Machine
      hipAbductorRig.group.visible = machine === "hip_abductor_machine";
      if (hipAbductorRig.group.visible) {
        const spread = Math.max(0.0, Math.min(0.65, (Math.abs(pKnR.x) - 0.12) * 2.2));
        hipAbductorRig.pivotL.rotation.y = -spread;
        hipAbductorRig.pivotR.rotation.y = spread;
        hipAbductorRig.weightStack.movingPlates.position.y =
          hipAbductorRig.weightStack.baseY + eased * hipAbductorRig.weightStack.maxTravel;
      }

      const showBench = Boolean(a.bench) || machine === "bench_rack";
      benchRackRig.group.visible = showBench;
      if (showBench) {
        benchRackRig.rackPosts.visible = machine === "bench_rack";
        benchRackRig.backPad.visible = a.bench === "incline";
        if (a.bench === "incline") {
          benchRackRig.pad.scale.set(1, 1, 0.36);
          benchRackRig.pad.position.set(0, 0.42, 0.18);
          benchRackRig.pad.rotation.x = 0;
          benchRackRig.backPad.position.set(0, 0.66, -0.26);
          benchRackRig.backPad.rotation.x = 0.65;
          benchRackRig.legF.visible = true;
          benchRackRig.legB.visible = true;
        } else if (a.bench === "decline") {
          benchRackRig.pad.scale.set(1, 1, 1);
          benchRackRig.pad.position.set(0, 0.42, -0.1);
          benchRackRig.pad.rotation.x = -0.26;
          benchRackRig.legF.visible = true;
          benchRackRig.legB.visible = true;
        } else if (a.bench === "seat") {
          benchRackRig.pad.scale.set(1.12, 1, 0.42);
          benchRackRig.pad.position.set(0, 0.44, -0.14);
          benchRackRig.pad.rotation.x = 0;
          benchRackRig.legF.visible = false;
          benchRackRig.legB.visible = true;
        } else if (a.bench === "hip_thrust") {
          benchRackRig.pad.scale.set(2.1, 1, 0.34);
          benchRackRig.pad.position.set(0, 0.42, -0.5);
          benchRackRig.pad.rotation.x = 0;
          benchRackRig.legF.visible = false;
          benchRackRig.legB.visible = true;
        } else {
          benchRackRig.pad.scale.set(1, 1, 1);
          benchRackRig.pad.position.set(0, 0.44, -0.1);
          benchRackRig.pad.rotation.x = 0;
          benchRackRig.legF.visible = true;
          benchRackRig.legB.visible = true;
        }
      }
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const st = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.08, (now - lastTime) / 1000);
      lastTime = now;

      const s = stateRef.current;
      let repInc = false;
      if (s.playing) {
        s.progress += (dt * s.speed) / 2.6;
        if (s.progress >= 1) {
          s.progress -= 1;
          repInc = true;
        }
      }

      const [poseA, poseB] = getPosePair3D(s.motionId);
      const rawCycle = s.progress < 0.5 ? s.progress * 2 : (1 - s.progress) * 2;
      const eased = easeInOut(Math.max(0, Math.min(1, rawCycle)));
      applyPose(poseA, poseB, eased, s.motionId);

      if (s.transitioningCam) {
        const goal = getCamPreset(
          s.camPreset,
          poseA.machine ?? "none",
          poseA.prop === "pullup_bar" || poseA.prop === "dip_bars"
        );
        _camGoal.set(...goal.pos);
        _targetGoal.set(...goal.target);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 6, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 6, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 6, dt);
        controls.target.lerp(_targetGoal, 1 - Math.exp(-6 * dt));
        if (camera.position.distanceTo(_camGoal) < 0.03) {
          s.transitioningCam = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);
      s.onProgress(s.progress, repInc);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    const ro = new ResizeObserver(() => {
      if (!container || disposed) return;
      const nw = container.clientWidth || 640;
      const nh = container.clientHeight || 420;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      if (recordTimerRef.current !== null) {
        window.clearTimeout(recordTimerRef.current);
        recordTimerRef.current = null;
      }
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        try {
          recorderRef.current.stop();
        } catch {
          // Ignore stop errors during teardown
        }
      }
      ro.disconnect();
      controls.dispose();
      const geoSet = new Set<THREE.BufferGeometry>(trackedGeos);
      const matSet = new Set<THREE.Material>(trackedMats);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
          if (obj.geometry) geoSet.add(obj.geometry);
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const mat of mats) {
            if (mat) matSet.add(mat);
          }
        }
      });
      for (const g of geoSet) g.dispose();
      for (const m of matSet) m.dispose();
      for (const t of trackedTex) t.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      rendererRef.current = null;
    };
  }, []);

  const selectPreset = (preset: CamPreset) => {
    setCamPreset(preset);
    stateRef.current.camPreset = preset;
    stateRef.current.transitioningCam = true;
  };

  const handleDownloadClip = () => {
    const canvas = rendererRef.current?.domElement;
    if (!canvas || typeof MediaRecorder === "undefined" || !canvas.captureStream) return;
    try {
      setRecording(true);
      setPlaying(true);
      stateRef.current.playing = true;
      stateRef.current.progress = 0;

      const stream = canvas.captureStream(30);
      const preferredMime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : MediaRecorder.isTypeSupported("video/webm")
          ? "video/webm"
          : undefined;
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);
      recorderRef.current = recorder;
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onerror = () => {
        setRecording(false);
        recorderRef.current = null;
      };
      recorder.onstop = () => {
        recorderRef.current = null;
        if (chunks.length > 0) {
          const blob = new Blob(chunks, { type: preferredMime || "video/webm" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `${exercise.id}-3d-tutorial.webm`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        }
        setRecording(false);
      };
      recorder.start();
      if (recordTimerRef.current !== null) {
        window.clearTimeout(recordTimerRef.current);
      }
      recordTimerRef.current = window.setTimeout(() => {
        recordTimerRef.current = null;
        if (recorder.state !== "inactive") recorder.stop();
      }, 3000);
    } catch {
      recorderRef.current = null;
      setRecording(false);
    }
  };

  const phaseLabel =
    progress < 0.14
      ? language === "bn"
        ? "প্রস্তুতি"
        : "Start"
      : progress < 0.45
        ? language === "bn"
          ? "সংকোচন"
          : "Working"
        : progress < 0.58
          ? language === "bn"
            ? "সর্বোচ্চ চাপ"
            : "Peak"
          : language === "bn"
            ? "ধীরে ফেরা"
            : "Return";

  return (
    <div className="flex flex-col gap-3">
      {/* Recessed Bezel 3D WebGL Stage (NO backdrop-filter over WebGL canvas) */}
      <div className="relative rounded-2xl overflow-hidden panel-well bg-[#0B0D12] h-[380px] sm:h-[440px]">
        {webglError ? (
          <div className="w-full h-full flex items-center justify-center p-6 text-center text-sm text-slate-400">
            {language === "bn"
              ? "এই ডিভাইসে ৩ডি ভিউ চালু করা যায়নি। নিচের ফর্ম স্টেপগুলো অনুসরণ করুন।"
              : "3D preview is unavailable on this device. Follow the form steps below."}
          </div>
        ) : (
          <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
        )}

        {/* Minimal solid translucent phase badge */}
        <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2 text-xs font-semibold text-slate-100 bg-[rgba(10,12,18,0.9)] border border-white/12 px-3 py-1.5 rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.65)]">
          <span className="w-2 h-2 rounded-full bg-[#d6b485]" aria-hidden="true" />
          <span>3D</span>
          <span className="text-slate-600">·</span>
          <span>{phaseLabel}</span>
          <span className="text-slate-600">·</span>
          <span className="font-mono tabular-nums text-white">
            {language === "bn" ? `রেপ ${repCount}` : `Rep ${repCount}`}
          </span>
        </div>

        {/* Solid RGBA camera angle preset keys */}
        <div className="absolute top-3 right-3 flex items-center gap-1 p-1 bg-[rgba(10,12,18,0.9)] border border-white/12 rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.65)]">
          {(
            [
              ["threequarter", "3/4"],
              ["front", language === "bn" ? "সামনে" : "Front"],
              ["side", language === "bn" ? "পাশ" : "Side"],
              ["back", language === "bn" ? "পেছনে" : "Back"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => selectPreset(id)}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                camPreset === id
                  ? "bg-white text-[#0A0C12] shadow-[0_2px_0_#64748b,0_0_12px_rgba(255,255,255,0.28)]"
                  : "text-slate-300 hover:text-white hover:bg-[rgba(255,255,255,0.08)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Bottom-left minimal drag hint */}
        <div className="pointer-events-none absolute bottom-3 left-3 text-[11px] text-slate-300 bg-[rgba(10,12,18,0.82)] border border-white/[0.08] px-2.5 py-1 rounded-lg">
          {language === "bn"
            ? "ঘোরাতে ড্র্যাগ করুন · জুম করতে স্ক্রল"
            : "Drag to rotate 360° · Scroll to zoom"}
        </div>
      </div>

      {/* Machined Tactile Control Bar */}
      <div className="panel-chassis rounded-2xl flex flex-wrap items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="btn-key-crimson w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          aria-label={playing ? "Pause animation" : "Play animation"}
        >
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>

        <button
          type="button"
          onClick={() => {
            stateRef.current.progress = 0;
            setProgress(0);
            setRepCount(1);
          }}
          className="btn-key w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          aria-label="Restart animation"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <div className="flex-1 min-w-[120px] panel-well rounded-full px-3 py-2 flex items-center">
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(progress * 100)}
            onChange={(e) => {
              const val = Number(e.target.value) / 100;
              setPlaying(false);
              stateRef.current.playing = false;
              stateRef.current.progress = val;
              setProgress(val);
            }}
            aria-label="Animation progress"
            className="w-full accent-[#c9a474] cursor-pointer"
          />
        </div>

        <div className="key-bay rounded-xl p-1 flex items-center gap-1 shrink-0">
          {([0.5, 1, 1.5] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSpeed(s)}
              className={`px-2.5 py-1 text-xs font-mono tabular-nums rounded-lg whitespace-nowrap shrink-0 font-semibold ${
                speed === s ? "btn-key-white" : "btn-key"
              }`}
            >
              {s}x
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={recording}
          onClick={handleDownloadClip}
          className="btn-key inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5 text-[#d6b485]" />
          {recording
            ? language === "bn"
              ? "সেভ হচ্ছে..."
              : "Saving..."
            : language === "bn"
              ? "ভিডিও সেভ"
              : "Save WebM"}
        </button>
      </div>
    </div>
  );
};
