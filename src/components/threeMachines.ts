import * as THREE from "three";

export interface MachineMaterials {
  frameMat: THREE.MeshStandardMaterial;
  chromeMat: THREE.MeshStandardMaterial;
  ironMat: THREE.MeshStandardMaterial;
  leatherMat: THREE.MeshStandardMaterial;
  accentMat: THREE.MeshStandardMaterial;
  rubberMat: THREE.MeshStandardMaterial;
  cableMat: THREE.MeshStandardMaterial;
  pinMat: THREE.MeshStandardMaterial;
}

export interface WeightStackController {
  group: THREE.Group;
  movingPlates: THREE.Group;
  baseY: number;
  maxTravel: number;
}

export interface LatPulldownRig {
  group: THREE.Group;
  weightStack: WeightStackController;
  pulleyPos: THREE.Vector3;
  barMesh: THREE.Group;
  cableToBar: THREE.Mesh;
  cableToStack: THREE.Mesh;
}

export interface CableRowRig {
  group: THREE.Group;
  weightStack: WeightStackController;
  pulleyPos: THREE.Vector3;
  vHandle: THREE.Group;
  cableToHandle: THREE.Mesh;
  cableToStack: THREE.Mesh;
}

export interface CableTowerRig {
  group: THREE.Group;
  weightStack: WeightStackController;
  carriage: THREE.Group;
  pulleyWheel: THREE.Group;
  cableToStack: THREE.Mesh;
  cableL: THREE.Mesh;
  cableR: THREE.Mesh;
  ropeGroup: THREE.Group;
  ropeSegL: THREE.Mesh;
  ropeSegR: THREE.Mesh;
  barMesh: THREE.Mesh;
}

export interface DualCrossoverRig {
  group: THREE.Group;
  stackL: WeightStackController;
  stackR: WeightStackController;
  pulleyL: THREE.Vector3;
  pulleyR: THREE.Vector3;
  cableL: THREE.Mesh;
  cableR: THREE.Mesh;
  handleL: THREE.Group;
  handleR: THREE.Group;
}

export interface LegPressRig {
  group: THREE.Group;
  sled: THREE.Group;
  basePlatePos: THREE.Vector3;
}

export interface LegMachineRig {
  group: THREE.Group;
  weightStack: WeightStackController;
  swingPivot: THREE.Group;
  rollerPad: THREE.Mesh;
  thighPad: THREE.Mesh;
  cableToCam: THREE.Mesh;
}

export interface BenchRackRig {
  group: THREE.Group;
  pad: THREE.Mesh;
  backPad: THREE.Mesh;
  legF: THREE.Mesh;
  legB: THREE.Mesh;
  rackPosts: THREE.Group;
}

export interface PecDeckRig {
  group: THREE.Group;
  weightStack: WeightStackController;
  armPivotL: THREE.Group;
  armPivotR: THREE.Group;
  handleL: THREE.Mesh;
  handleR: THREE.Mesh;
  backPad: THREE.Mesh;
}

export interface ChestPressMachineRig {
  group: THREE.Group;
  weightStack: WeightStackController;
  armL: THREE.Group;
  armR: THREE.Group;
  gripL: THREE.Mesh;
  gripR: THREE.Mesh;
  backPad: THREE.Mesh;
  seatPad: THREE.Mesh;
}

export interface SmithMachineRig {
  group: THREE.Group;
  carriage: THREE.Group;
  barShaft: THREE.Mesh;
  benchGroup: THREE.Group;
}

export interface PreacherBenchRig {
  group: THREE.Group;
  armPad: THREE.Mesh;
  seatPad: THREE.Mesh;
}

export interface RomanChairRig {
  group: THREE.Group;
  hipPad: THREE.Mesh;
  ankleRollers: THREE.Group;
}

export interface SeatedCalfRig {
  group: THREE.Group;
  leverPivot: THREE.Group;
  kneePad: THREE.Mesh;
}

export interface HipAbductorRig {
  group: THREE.Group;
  weightStack: WeightStackController;
  pivotL: THREE.Group;
  pivotR: THREE.Group;
}

const makeShadow = (m: THREE.Mesh, isSoftwareGl: boolean) => {
  m.castShadow = !isSoftwareGl;
  m.receiveShadow = true;
  return m;
};

/** Helper: reusable animated weight stack with guide rods & crimson selector pin */
function buildWeightStack(
  mats: MachineMaterials,
  isSoftwareGl: boolean,
  plateCount = 10,
  width = 0.28,
  depth = 0.12
): WeightStackController {
  const group = new THREE.Group();

  // Bottom rubber bumpers
  for (const sx of [-width * 0.36, width * 0.36]) {
    const bumper = makeShadow(
      new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.04, 10), mats.rubberMat),
      isSoftwareGl
    );
    bumper.position.set(sx, 0.06, 0);
    group.add(bumper);

    // Brushed chrome vertical guide rod
    const rod = makeShadow(
      new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.72, 10), mats.chromeMat),
      isSoftwareGl
    );
    rod.position.set(sx, 0.90, 0);
    group.add(rod);
  }

  // Stationary bottom plates (first 4 stay on base)
  const plateH = 0.048;
  const gap = 0.008;
  const basePlateCount = 3;
  for (let i = 0; i < basePlateCount; i++) {
    const p = makeShadow(
      new THREE.Mesh(new THREE.BoxGeometry(width, plateH, depth), mats.ironMat),
      isSoftwareGl
    );
    p.position.y = 0.105 + i * (plateH + gap);
    group.add(p);
  }

  // Moving upper stack (slides up/down synced to rep contraction)
  const movingPlates = new THREE.Group();
  const baseY = 0.105 + basePlateCount * (plateH + gap);
  const movingCount = Math.max(3, plateCount - basePlateCount);
  for (let i = 0; i < movingCount; i++) {
    const y = i * (plateH + gap);
    const p = makeShadow(
      new THREE.Mesh(new THREE.BoxGeometry(width, plateH, depth), mats.ironMat),
      isSoftwareGl
    );
    p.position.y = y;
    movingPlates.add(p);

    // Crimson selector pin on the 3rd moving plate
    if (i === 1) {
      const pin = makeShadow(
        new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, depth + 0.06, 10), mats.pinMat),
        isSoftwareGl
      );
      pin.rotation.x = Math.PI / 2;
      pin.position.set(0, y, 0.015);
      movingPlates.add(pin);
    }
  }

  // Center top selector stem
  const stem = makeShadow(
    new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 10), mats.chromeMat),
    isSoftwareGl
  );
  stem.position.y = movingCount * (plateH + gap) + 0.04;
  movingPlates.add(stem);

  // Top plate bracket ring for cable attachment
  const bracket = makeShadow(
    new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 8, 16), mats.chromeMat),
    isSoftwareGl
  );
  bracket.position.y = movingCount * (plateH + gap) + 0.12;
  movingPlates.add(bracket);

  movingPlates.position.y = baseY;
  group.add(movingPlates);

  return { group, movingPlates, baseY, maxTravel: 0.38 };
}

/** Grooved metal pulley wheel + steel bracket */
function buildPulleyWheel(mats: MachineMaterials, isSoftwareGl: boolean, radius = 0.062): THREE.Group {
  const g = new THREE.Group();
  const rim = makeShadow(
    new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.026, 20), mats.ironMat),
    isSoftwareGl
  );
  rim.rotation.z = Math.PI / 2;
  const groove = new THREE.Mesh(new THREE.TorusGeometry(radius - 0.006, 0.008, 8, 20), mats.chromeMat);
  groove.rotation.y = Math.PI / 2;
  const hub = makeShadow(
    new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.04, 12), mats.accentMat),
    isSoftwareGl
  );
  hub.rotation.z = Math.PI / 2;
  g.add(rim, groove, hub);
  return g;
}

/** Grounded steel base foot pad */
function addFoot(
  parent: THREE.Group,
  x: number,
  z: number,
  w: number,
  d: number,
  mats: MachineMaterials,
  isSoftwareGl: boolean
) {
  const f = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(w, 0.036, d), mats.rubberMat), isSoftwareGl);
  f.position.set(x, 0.018, z);
  parent.add(f);
}

/** 1. Full Seated Lat Pulldown Machine */
export function buildLatPulldownMachine(
  mats: MachineMaterials,
  cylUnit: THREE.CylinderGeometry,
  isSoftwareGl: boolean
): LatPulldownRig {
  const group = new THREE.Group();

  // Floor base frame connecting seat & weight stack tower
  const baseSpine = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 1.38), mats.frameMat), isSoftwareGl);
  baseSpine.position.set(0, 0.05, 0.34);
  group.add(baseSpine);
  const towerBase = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.06, 0.42), mats.frameMat), isSoftwareGl);
  towerBase.position.set(0, 0.05, 0.88);
  group.add(towerBase);
  addFoot(group, -0.32, 0.88, 0.14, 0.46, mats, isSoftwareGl);
  addFoot(group, 0.32, 0.88, 0.14, 0.46, mats, isSoftwareGl);
  addFoot(group, 0, -0.26, 0.56, 0.12, mats, isSoftwareGl);

  // Twin vertical tower columns + top cap
  for (const sx of [-0.24, 0.24]) {
    const col = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.065, 2.16, 0.065), mats.frameMat), isSoftwareGl);
    col.position.set(sx, 1.12, 0.88);
    group.add(col);
  }
  const shroudTop = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.075, 0.26), mats.frameMat), isSoftwareGl);
  shroudTop.position.set(0, 2.18, 0.88);
  group.add(shroudTop);

  // Overhanging horizontal boom arm reaching over athlete
  const boom = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.94), mats.frameMat), isSoftwareGl);
  boom.position.set(0, 2.18, 0.48);
  group.add(boom);

  // Angled gusset brace under boom
  const brace = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.46), mats.frameMat), isSoftwareGl);
  brace.position.set(0, 1.98, 0.72);
  brace.rotation.x = 0.72;
  group.add(brace);

  // Accent stripe along tower
  const accentStrip = new THREE.Mesh(new THREE.BoxGeometry(0.014, 1.75, 0.014), mats.accentMat);
  accentStrip.position.set(0.275, 1.12, 0.88);
  group.add(accentStrip);

  // Weight stack nested cleanly between uprights
  const weightStack = buildWeightStack(mats, isSoftwareGl, 10, 0.30, 0.13);
  weightStack.group.position.set(0, 0.04, 0.88);
  group.add(weightStack.group);

  // Front & rear pulley wheels
  const frontPulley = buildPulleyWheel(mats, isSoftwareGl, 0.065);
  frontPulley.position.set(0, 2.09, 0.10);
  group.add(frontPulley);
  const rearPulley = buildPulleyWheel(mats, isSoftwareGl, 0.06);
  rearPulley.position.set(0, 2.09, 0.88);
  group.add(rearPulley);

  // Overhead horizontal return cable between pulleys
  const topCable = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.78, 8), mats.cableMat);
  topCable.rotation.x = Math.PI / 2;
  topCable.position.set(0, 2.15, 0.49);
  group.add(topCable);

  // Seat column & padded seat
  const seatPost = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.42, 0.075), mats.frameMat), isSoftwareGl);
  seatPost.position.set(0, 0.24, 0.02);
  group.add(seatPost);
  const seatPad = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.075, 0.44), mats.leatherMat), isSoftwareGl);
  seatPad.position.set(0, 0.46, 0.02);
  group.add(seatPad);

  // Knee/thigh hold-down roller assembly
  const kneePost = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.06), mats.frameMat), isSoftwareGl);
  kneePost.position.set(0, 0.39, 0.42);
  group.add(kneePost);
  const kneeArm = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.22), mats.chromeMat), isSoftwareGl);
  kneeArm.position.set(0, 0.66, 0.34);
  group.add(kneeArm);
  for (const sx of [-0.14, 0.14]) {
    const roller = makeShadow(
      new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 16), mats.leatherMat),
      isSoftwareGl
    );
    roller.rotation.z = Math.PI / 2;
    roller.position.set(sx, 0.66, 0.26);
    group.add(roller);
  }

  // Wide bent lat pulldown bar (tracks athlete hands)
  const barMesh = new THREE.Group();
  const center = makeShadow(
    new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.56, 12), mats.chromeMat),
    isSoftwareGl
  );
  center.rotation.z = Math.PI / 2;
  barMesh.add(center);
  for (const sx of [-1, 1]) {
    const bend = makeShadow(
      new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.26, 12), mats.chromeMat),
      isSoftwareGl
    );
    bend.rotation.z = sx * 1.15;
    bend.position.set(sx * 0.39, -0.05, 0);
    barMesh.add(bend);
    const grip = makeShadow(
      new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 10), mats.rubberMat),
      isSoftwareGl
    );
    grip.rotation.z = sx * 1.15;
    grip.position.set(sx * 0.42, -0.065, 0);
    barMesh.add(grip);
  }
  group.add(barMesh);

  const cableToBar = new THREE.Mesh(cylUnit, mats.cableMat);
  const cableToStack = new THREE.Mesh(cylUnit, mats.cableMat);
  group.add(cableToBar, cableToStack);

  return {
    group,
    weightStack,
    pulleyPos: new THREE.Vector3(0, 2.09, 0.10),
    barMesh,
    cableToBar,
    cableToStack,
  };
}

/** 2. Full Seated Low Cable Row Machine */
export function buildCableRowMachine(
  mats: MachineMaterials,
  cylUnit: THREE.CylinderGeometry,
  isSoftwareGl: boolean
): CableRowRig {
  const group = new THREE.Group();

  // Long heavy base beam connecting seat to front tower
  const beam = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.065, 1.88), mats.frameMat), isSoftwareGl);
  beam.position.set(0, 0.05, 0.36);
  group.add(beam);
  addFoot(group, 0, -0.50, 0.56, 0.14, mats, isSoftwareGl);
  addFoot(group, 0, 1.18, 0.72, 0.24, mats, isSoftwareGl);

  // Upholstered low seat bench
  const seatPostF = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.40, 0.075), mats.frameMat), isSoftwareGl);
  seatPostF.position.set(0, 0.24, 0.04);
  const seatPostB = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.40, 0.075), mats.frameMat), isSoftwareGl);
  seatPostB.position.set(0, 0.24, -0.44);
  const seatPad = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.075, 0.68), mats.leatherMat), isSoftwareGl);
  seatPad.position.set(0, 0.46, -0.20);
  group.add(seatPostF, seatPostB, seatPad);

  // Twin angled diamond footplates (tilted so soles rest flush pushing against -Z face)
  for (const sx of [-0.17, 0.17]) {
    const plate = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.36, 0.032), mats.ironMat), isSoftwareGl);
    plate.position.set(sx, 0.36, 0.69);
    plate.rotation.x = 0.36;
    group.add(plate);
  }

  // Front cable tower housing the weight stack
  for (const sx of [-0.24, 0.24]) {
    const col = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.065, 2.02, 0.065), mats.frameMat), isSoftwareGl);
    col.position.set(sx, 1.05, 1.18);
    group.add(col);
  }
  const cap = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.075, 0.24), mats.frameMat), isSoftwareGl);
  cap.position.set(0, 2.06, 1.18);
  group.add(cap);

  const weightStack = buildWeightStack(mats, isSoftwareGl, 10, 0.30, 0.13);
  weightStack.group.position.set(0, 0.04, 1.18);
  group.add(weightStack.group);

  // Mid-height pulley wheel aligned to rowing hands + vertical return shaft
  const pulleyWheel = buildPulleyWheel(mats, isSoftwareGl, 0.062);
  pulleyWheel.position.set(0, 0.78, 1.09);
  group.add(pulleyWheel);
  const pulleyBracket = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.12, 0.14), mats.frameMat), isSoftwareGl);
  pulleyBracket.position.set(0, 0.78, 1.14);
  group.add(pulleyBracket);

  // V-handle attachment (tracks athlete hands)
  const vHandle = new THREE.Group();
  for (const sx of [-1, 1]) {
    const side = makeShadow(
      new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.16, 10), mats.chromeMat),
      isSoftwareGl
    );
    side.position.set(sx * 0.075, 0, -0.02);
    side.rotation.z = sx * 0.48;
    vHandle.add(side);
  }
  group.add(vHandle);

  const cableToHandle = new THREE.Mesh(cylUnit, mats.cableMat);
  const cableToStack = new THREE.Mesh(cylUnit, mats.cableMat);
  group.add(cableToHandle, cableToStack);

  return {
    group,
    weightStack,
    pulleyPos: new THREE.Vector3(0, 0.78, 1.09),
    vHandle,
    cableToHandle,
    cableToStack,
  };
}

/** 3. Single Adjustable Cable Column Tower (Face Pull, Tricep Pushdown, Cable Curl) */
export function buildCableTowerMachine(
  mats: MachineMaterials,
  cylUnit: THREE.CylinderGeometry,
  isSoftwareGl: boolean
): CableTowerRig {
  const group = new THREE.Group();

  // Floor H-base
  const basePlate = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.54), mats.frameMat), isSoftwareGl);
  basePlate.position.set(0, 0.045, 0);
  group.add(basePlate);
  addFoot(group, -0.28, 0, 0.16, 0.62, mats, isSoftwareGl);
  addFoot(group, 0.28, 0, 0.16, 0.62, mats, isSoftwareGl);

  // Tall rear uprights + chrome adjustment rail
  for (const sx of [-0.22, 0.22]) {
    const col = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.16, 0.06), mats.frameMat), isSoftwareGl);
    col.position.set(sx, 1.12, 0.10);
    group.add(col);
  }
  const topCap = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.075, 0.28), mats.frameMat), isSoftwareGl);
  topCap.position.set(0, 2.20, 0.04);
  group.add(topCap);

  // Front chrome adjustment column for sliding pulley carriage
  const rail = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 2.14, 14), mats.chromeMat), isSoftwareGl);
  rail.position.set(0, 1.10, -0.14);
  group.add(rail);

  // Weight stack inside column
  const weightStack = buildWeightStack(mats, isSoftwareGl, 10, 0.28, 0.13);
  weightStack.group.position.set(0, 0.04, 0.10);
  group.add(weightStack.group);

  // Top guide pulley wheel feeding weight stack
  const topPulley = buildPulleyWheel(mats, isSoftwareGl, 0.055);
  topPulley.position.set(0, 2.13, 0.02);
  group.add(topPulley);

  // Sliding carriage sleeve (moves vertically to match exercise cableOrigin.y!)
  const carriage = new THREE.Group();
  const sleeve = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.18, 0.12), mats.accentMat), isSoftwareGl);
  carriage.add(sleeve);
  const pulleyWheel = buildPulleyWheel(mats, isSoftwareGl, 0.058);
  pulleyWheel.position.set(0, 0, -0.09);
  carriage.add(pulleyWheel);
  carriage.position.set(0, 1.54, -0.14);
  group.add(carriage);

  // Attachments
  const ropeGroup = new THREE.Group();
  const ropeSegL = new THREE.Mesh(cylUnit, mats.rubberMat);
  const ropeSegR = new THREE.Mesh(cylUnit, mats.rubberMat);
  ropeGroup.add(ropeSegL, ropeSegR);
  group.add(ropeGroup);

  const barMesh = makeShadow(
    new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.56, 12), mats.chromeMat),
    isSoftwareGl
  );
  barMesh.rotation.z = Math.PI / 2;
  group.add(barMesh);

  const cableToStack = new THREE.Mesh(cylUnit, mats.cableMat);
  const cableL = new THREE.Mesh(cylUnit, mats.cableMat);
  const cableR = new THREE.Mesh(cylUnit, mats.cableMat);
  group.add(cableToStack, cableL, cableR);

  return {
    group,
    weightStack,
    carriage,
    pulleyWheel,
    cableToStack,
    cableL,
    cableR,
    ropeGroup,
    ropeSegL,
    ropeSegR,
    barMesh,
  };
}

/** 4. Full Dual Cable Crossover Arch Station */
export function buildDualCrossoverRig(
  mats: MachineMaterials,
  cylUnit: THREE.CylinderGeometry,
  isSoftwareGl: boolean
): DualCrossoverRig {
  const group = new THREE.Group();
  const xSpan = 1.06;

  // Connecting top overhead steel beam with pull-up center grip
  const topBeam = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(xSpan * 2 + 0.16, 0.085, 0.09), mats.frameMat), isSoftwareGl);
  topBeam.position.set(0, 2.16, -0.55);
  group.add(topBeam);
  const accentBeam = new THREE.Mesh(new THREE.BoxGeometry(xSpan * 1.4, 0.018, 0.095), mats.accentMat);
  accentBeam.position.set(0, 2.16, -0.55);
  group.add(accentBeam);

  // Left & Right full cable towers with animated weight stacks
  const stackL = buildWeightStack(mats, isSoftwareGl, 8, 0.24, 0.12);
  const stackR = buildWeightStack(mats, isSoftwareGl, 8, 0.24, 0.12);

  for (const [side, stack] of [
    [-1, stackL],
    [1, stackR],
  ] as const) {
    const cx = side * xSpan;
    addFoot(group, cx, -0.55, 0.44, 0.56, mats, isSoftwareGl);
    const colA = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.18, 0.06), mats.frameMat), isSoftwareGl);
    colA.position.set(cx - side * 0.16, 1.11, -0.55);
    const colB = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.18, 0.06), mats.frameMat), isSoftwareGl);
    colB.position.set(cx + side * 0.16, 1.11, -0.55);
    group.add(colA, colB);

    stack.group.position.set(cx, 0.04, -0.55);
    group.add(stack.group);

    // High pulley bracket & grooved wheel
    const wheel = buildPulleyWheel(mats, isSoftwareGl, 0.056);
    wheel.position.set(cx - side * 0.08, 1.88, -0.45);
    wheel.rotation.y = side * 0.35;
    group.add(wheel);

    // Top housing cap
    const cap = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.26), mats.frameMat), isSoftwareGl);
    cap.position.set(cx, 2.18, -0.55);
    group.add(cap);
  }

  const cableL = new THREE.Mesh(cylUnit, mats.cableMat);
  const cableR = new THREE.Mesh(cylUnit, mats.cableMat);
  group.add(cableL, cableR);

  const makeHandle = () => {
    const g = new THREE.Group();
    const strap = makeShadow(new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.008, 8, 14), mats.rubberMat), isSoftwareGl);
    const grip = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.11, 10), mats.chromeMat), isSoftwareGl);
    grip.rotation.z = Math.PI / 2;
    g.add(strap, grip);
    return g;
  };
  const handleL = makeHandle();
  const handleR = makeHandle();
  group.add(handleL, handleR);

  return {
    group,
    stackL,
    stackR,
    pulleyL: new THREE.Vector3(-(xSpan - 0.08), 1.88, -0.45),
    pulleyR: new THREE.Vector3(xSpan - 0.08, 1.88, -0.45),
    cableL,
    cableR,
    handleL,
    handleR,
  };
}

/** 5. Full 45° Leg Press Machine with Moving Sled & Olympic Plates */
export function buildLegPressMachine(
  mats: MachineMaterials,
  isSoftwareGl: boolean
): LegPressRig {
  const group = new THREE.Group();

  // Heavy steel floor base frame
  const baseL = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 1.88), mats.frameMat), isSoftwareGl);
  baseL.position.set(-0.34, 0.055, 0.20);
  const baseR = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 1.88), mats.frameMat), isSoftwareGl);
  baseR.position.set(0.34, 0.055, 0.20);
  const rearCross = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.07, 0.10), mats.frameMat), isSoftwareGl);
  rearCross.position.set(0, 0.055, -0.68);
  const frontCross = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.07, 0.10), mats.frameMat), isSoftwareGl);
  frontCross.position.set(0, 0.055, 1.08);
  group.add(baseL, baseR, rearCross, frontCross);

  // Angled seat & backrest (+0.75 tilts top/-Z end UP & back behind athlete's spine!)
  const seatPad = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.42), mats.leatherMat), isSoftwareGl);
  seatPad.position.set(0, 0.34, 0.0);
  const backPad = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.72), mats.leatherMat), isSoftwareGl);
  backPad.position.set(0, 0.60, -0.35);
  backPad.rotation.x = 0.75;
  group.add(seatPad, backPad);

  const seatSupport = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.34, 0.34), mats.frameMat), isSoftwareGl);
  seatSupport.position.set(0, 0.19, -0.14);
  group.add(seatSupport);
  const backSupport = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.54, 0.08), mats.frameMat), isSoftwareGl);
  backSupport.position.set(0, 0.31, -0.44);
  group.add(backSupport);

  for (const sx of [-0.26, 0.26]) {
    const grab = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.38, 10), mats.chromeMat), isSoftwareGl);
    grab.rotation.x = Math.PI / 2;
    grab.position.set(sx, 0.42, 0.04);
    group.add(grab);
  }

  // Front upright support stanchions holding twin angled chrome rails (aligned to sled travel!)
  for (const sx of [-0.34, 0.34]) {
    const frontPost = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.56, 0.07), mats.frameMat), isSoftwareGl);
    frontPost.position.set(sx, 0.84, 1.06);
    group.add(frontPost);

    // 40° chrome guide rail matching exact ankle/sled stroke direction
    const rail = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.48, 12), mats.chromeMat), isSoftwareGl);
    rail.position.set(sx, 1.08, 0.72);
    rail.rotation.x = 0.87;
    group.add(rail);
  }

  // Moving Sled Carriage + Diamond Footplate + Side Olympic Weight Horns
  const sled = new THREE.Group();
  const footplate = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.56, 0.045), mats.ironMat), isSoftwareGl);
  footplate.rotation.x = -0.70;
  sled.add(footplate);

  // Subtle sand-bronze trim flush on the top edge of the angled footplate
  const plateTrim = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.025, 0.05), mats.accentMat);
  plateTrim.position.set(0, 0.21, -0.175);
  plateTrim.rotation.x = -0.70;
  sled.add(plateTrim);

  // Side loaded barbell plates on sled horns
  for (const sx of [-1, 1]) {
    const horn = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.26, 10), mats.chromeMat), isSoftwareGl);
    horn.rotation.z = Math.PI / 2;
    horn.position.set(sx * 0.48, 0.06, 0.12);
    sled.add(horn);

    const w1 = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 24), mats.ironMat), isSoftwareGl);
    w1.rotation.z = Math.PI / 2;
    w1.position.set(sx * 0.46, 0.06, 0.12);
    sled.add(w1);

    const w2 = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.035, 22), mats.ironMat), isSoftwareGl);
    w2.rotation.z = Math.PI / 2;
    w2.position.set(sx * 0.51, 0.06, 0.12);
    sled.add(w2);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.009, 8, 22), mats.accentMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(sx * 0.532, 0.06, 0.12);
    sled.add(ring);
  }

  const basePlatePos = new THREE.Vector3(0, 0.98, 0.56);
  sled.position.copy(basePlatePos);
  group.add(sled);

  return { group, sled, basePlatePos };
}

/** 6. Full Selectorized Leg Extension / Leg Curl Machine */
export function buildLegMachine(
  mats: MachineMaterials,
  cylUnit: THREE.CylinderGeometry,
  isSoftwareGl: boolean
): LegMachineRig {
  const group = new THREE.Group();

  // Floor base frame
  const mainBeam = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.94), mats.frameMat), isSoftwareGl);
  mainBeam.position.set(0, 0.05, 0.02);
  group.add(mainBeam);
  addFoot(group, -0.30, 0.02, 0.12, 0.98, mats, isSoftwareGl);
  addFoot(group, 0.30, 0.02, 0.12, 0.98, mats, isSoftwareGl);

  // Side weight stack tower (positioned to left of athlete so camera has clear front/side view)
  const towerFrame = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.56, 0.10), mats.frameMat), isSoftwareGl);
  towerFrame.position.set(-0.62, 0.80, -0.04);
  group.add(towerFrame);
  const towerCap = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.065, 0.24), mats.frameMat), isSoftwareGl);
  towerCap.position.set(-0.62, 1.60, -0.04);
  group.add(towerCap);
  const towerBridge = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.08), mats.frameMat), isSoftwareGl);
  towerBridge.position.set(-0.42, 0.06, -0.04);
  group.add(towerBridge);

  const weightStack = buildWeightStack(mats, isSoftwareGl, 9, 0.26, 0.12);
  weightStack.group.scale.y = 0.82;
  weightStack.group.position.set(-0.62, 0.05, -0.04);
  group.add(weightStack.group);

  // Seat + Backrest + Side handles
  const seatPost = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.08), mats.frameMat), isSoftwareGl);
  seatPost.position.set(0, 0.24, -0.02);
  const seatPad = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.46), mats.leatherMat), isSoftwareGl);
  seatPad.position.set(0, 0.46, 0.02);
  const backPost = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.72, 0.07), mats.frameMat), isSoftwareGl);
  backPost.position.set(0, 0.80, -0.39);
  const backPad = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.56, 0.08), mats.leatherMat), isSoftwareGl);
  backPad.position.set(0, 0.84, -0.33);
  group.add(seatPost, seatPad, backPost, backPad);

  for (const sx of [-0.24, 0.24]) {
    const handle = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.34, 10), mats.chromeMat), isSoftwareGl);
    handle.rotation.x = Math.PI / 2;
    handle.position.set(sx, 0.54, 0.06);
    group.add(handle);
  }

  // Optional hold-down thigh pad (shown on seated leg curl)
  const thighPad = makeShadow(
    new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.46, 16), mats.leatherMat),
    isSoftwareGl
  );
  thighPad.rotation.z = Math.PI / 2;
  thighPad.position.set(0, 0.64, 0.16);
  group.add(thighPad);

  // Pivoting swing arm hub centered at knee joint [0, 0.54, 0.30]
  const swingPivot = new THREE.Group();
  swingPivot.position.set(0, 0.54, 0.30);

  const camWheel = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 20), mats.accentMat), isSoftwareGl);
  camWheel.rotation.z = Math.PI / 2;
  camWheel.position.set(-0.26, 0, 0);
  swingPivot.add(camWheel);

  const arm = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.42, 0.045), mats.chromeMat), isSoftwareGl);
  arm.position.set(-0.26, -0.21, 0);
  swingPivot.add(arm);

  const rollerPad = makeShadow(
    new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.48, 16), mats.leatherMat),
    isSoftwareGl
  );
  rollerPad.rotation.z = Math.PI / 2;
  rollerPad.position.set(0, -0.40, 0.04);
  swingPivot.add(rollerPad);

  group.add(swingPivot);

  const cableToCam = new THREE.Mesh(cylUnit, mats.cableMat);
  group.add(cableToCam);

  return { group, weightStack, swingPivot, rollerPad, thighPad, cableToCam };
}

/** 7. Upgraded Weight Bench + Detachable Barbell J-Hook Rack */
export function buildBenchRackRig(mats: MachineMaterials, isSoftwareGl: boolean): BenchRackRig {
  const group = new THREE.Group();

  const spine = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 1.06), mats.frameMat), isSoftwareGl);
  spine.position.set(0, 0.12, -0.10);
  const legF = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.40, 0.065), mats.frameMat), isSoftwareGl);
  legF.position.set(0, 0.21, 0.34);
  const legB = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.40, 0.065), mats.frameMat), isSoftwareGl);
  legB.position.set(0, 0.21, -0.50);

  const pad = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 1.18), mats.leatherMat), isSoftwareGl);
  pad.position.set(0, 0.44, -0.10);
  const backPad = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.075, 0.66), mats.leatherMat), isSoftwareGl);
  backPad.visible = false;

  // Barbell upright rack posts (visible on flat barbell bench press!)
  const rackPosts = new THREE.Group();
  for (const sx of [-0.52, 0.52]) {
    const post = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.24, 0.06), mats.frameMat), isSoftwareGl);
    post.position.set(sx, 0.62, -0.56);
    const foot = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.04, 0.52), mats.rubberMat), isSoftwareGl);
    foot.position.set(sx, 0.02, -0.56);
    const jHook = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.055, 0.12), mats.accentMat), isSoftwareGl);
    jHook.position.set(sx, 1.02, -0.50);
    rackPosts.add(post, foot, jHook);
  }
  const cross = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.06, 0.06), mats.frameMat), isSoftwareGl);
  cross.position.set(0, 0.24, -0.56);
  rackPosts.add(cross);

  group.add(spine, legF, legB, pad, backPad, rackPosts);
  return { group, pad, backPad, legF, legB, rackPosts };
}

/** 8. Seated Pec Deck / Reverse Pec Deck Rear Delt Fly Machine */
export function buildPecDeckMachine(
  mats: MachineMaterials,
  isSoftwareGl: boolean
): PecDeckRig {
  const group = new THREE.Group();

  // Floor base & rubber feet
  const baseSpine = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.06, 1.06), mats.frameMat), isSoftwareGl);
  baseSpine.position.set(0, 0.05, -0.18);
  group.add(baseSpine);
  addFoot(group, 0, -0.68, 0.54, 0.14, mats, isSoftwareGl);
  addFoot(group, 0, 0.28, 0.44, 0.12, mats, isSoftwareGl);

  // Rear weight stack tower (z = -0.62)
  const towerL = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.88, 0.065), mats.frameMat), isSoftwareGl);
  towerL.position.set(-0.22, 0.96, -0.62);
  const towerR = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.88, 0.065), mats.frameMat), isSoftwareGl);
  towerR.position.set(0.22, 0.96, -0.62);
  const topCap = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.08, 0.34), mats.frameMat), isSoftwareGl);
  topCap.position.set(0, 1.92, -0.58);
  const capTrim = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.018, 0.35), mats.accentMat);
  capTrim.position.set(0, 1.955, -0.58);
  group.add(towerL, towerR, topCap, capTrim);

  const weightStack = buildWeightStack(mats, isSoftwareGl, 10, 0.28, 0.12);
  weightStack.group.position.set(0, 0.05, -0.62);
  group.add(weightStack.group);

  // Seat & tall backrest (seat center at y=0.46, z=0)
  const seatPost = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.08), mats.frameMat), isSoftwareGl);
  seatPost.position.set(0, 0.24, -0.02);
  const seatPad = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.38), mats.leatherMat), isSoftwareGl);
  seatPad.position.set(0, 0.46, 0.02);
  const backPost = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.88, 0.07), mats.frameMat), isSoftwareGl);
  backPost.position.set(0, 0.88, -0.28);
  const backPad = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.72, 0.08), mats.leatherMat), isSoftwareGl);
  backPad.position.set(0, 0.90, -0.22);
  group.add(seatPost, seatPad, backPost, backPad);

  // Overhead pivot crossbar supporting dual swinging fly arms
  const overheadArm = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.07, 0.76), mats.frameMat), isSoftwareGl);
  overheadArm.position.set(0, 1.88, -0.26);
  group.add(overheadArm);

  const makeArm = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.08, 1.84, -0.04);

    // Horizontal boom outward
    const boom = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.055, 0.055), mats.frameMat), isSoftwareGl);
    boom.position.set(side * 0.26, -0.02, 0.02);
    pivot.add(boom);

    // Cam hub accent
    const hub = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.045, 16), mats.accentMat), isSoftwareGl);
    hub.position.set(0, 0.01, 0);
    pivot.add(hub);

    // Vertical drop tube down to chest height (aligned cleanly behind handle)
    const dropTube = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.90, 12), mats.chromeMat), isSoftwareGl);
    dropTube.position.set(side * 0.50, -0.45, 0.03);
    pivot.add(dropTube);

    // Vertical rubber grip handle synced to athlete's wrist arc (radius ≈ 0.50m from pivot)
    const handle = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.36, 14), mats.rubberMat), isSoftwareGl);
    handle.position.set(side * 0.50, -0.78, 0.08);
    pivot.add(handle);

    const endCap = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.025, 12), mats.accentMat);
    endCap.position.set(side * 0.50, -0.60, 0.08);
    pivot.add(endCap);

    return { pivot, handle };
  };

  const left = makeArm(-1);
  const right = makeArm(1);
  group.add(left.pivot, right.pivot);

  return {
    group,
    weightStack,
    armPivotL: left.pivot,
    armPivotR: right.pivot,
    handleL: left.handle,
    handleR: right.handle,
    backPad,
  };
}

/** 9. Seated Converging Chest Press / Overhead Shoulder Press Machine */
export function buildChestPressMachine(
  mats: MachineMaterials,
  isSoftwareGl: boolean
): ChestPressMachineRig {
  const group = new THREE.Group();

  // Floor frame
  const baseBeam = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.06, 1.18), mats.frameMat), isSoftwareGl);
  baseBeam.position.set(0, 0.05, -0.24);
  group.add(baseBeam);
  addFoot(group, 0, -0.74, 0.62, 0.14, mats, isSoftwareGl);
  addFoot(group, 0, 0.30, 0.48, 0.12, mats, isSoftwareGl);

  // Rear weight stack tower
  const towerL = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.82, 0.07), mats.frameMat), isSoftwareGl);
  towerL.position.set(-0.26, 0.93, -0.72);
  const towerR = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.82, 0.07), mats.frameMat), isSoftwareGl);
  towerR.position.set(0.26, 0.93, -0.72);
  const topBeam = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.30), mats.frameMat), isSoftwareGl);
  topBeam.position.set(0, 1.84, -0.68);
  const topAccent = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.018, 0.31), mats.accentMat);
  topAccent.position.set(0, 1.88, -0.68);
  group.add(towerL, towerR, topBeam, topAccent);

  const weightStack = buildWeightStack(mats, isSoftwareGl, 10, 0.30, 0.13);
  weightStack.group.position.set(0, 0.05, -0.72);
  group.add(weightStack.group);

  // Seat + backrest (reconfigured subtly for shoulder vs chest press)
  const seatPost = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.08), mats.frameMat), isSoftwareGl);
  seatPost.position.set(0, 0.25, -0.02);
  const seatPad = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.40), mats.leatherMat), isSoftwareGl);
  seatPad.position.set(0, 0.46, 0.02);
  const backPost = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.86, 0.07), mats.frameMat), isSoftwareGl);
  backPost.position.set(0, 0.84, -0.32);
  const backPad = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.66, 0.08), mats.leatherMat), isSoftwareGl);
  backPad.position.set(0, 0.86, -0.24);
  group.add(seatPost, seatPad, backPost, backPad);

  // Dual pivoting press lever arms (positioned dynamically in applyPose to lock onto wrists)
  const makePressArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    const strut = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.72, 0.05), mats.frameMat), isSoftwareGl);
    strut.position.set(side * 0.04, 0.34, -0.04);
    arm.add(strut);

    const grip = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.20, 12), mats.rubberMat), isSoftwareGl);
    grip.rotation.z = Math.PI / 2;
    arm.add(grip);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.03, 12), mats.accentMat);
    collar.rotation.z = Math.PI / 2;
    collar.position.set(side * 0.09, 0, 0);
    arm.add(collar);

    const pivotCap = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.05, 16), mats.chromeMat), isSoftwareGl);
    pivotCap.rotation.z = Math.PI / 2;
    pivotCap.position.set(side * 0.04, 0.66, -0.04);
    arm.add(pivotCap);

    return { arm, grip };
  };

  const left = makePressArm(-1);
  const right = makePressArm(1);
  group.add(left.arm, right.arm);

  return {
    group,
    weightStack,
    armL: left.arm,
    armR: right.arm,
    gripL: left.grip,
    gripR: right.grip,
    backPad,
    seatPad,
  };
}

/** 10. Full Vertical Guided Smith Machine (with sliding barbell carriage & incline bench) */
export function buildSmithMachine(
  mats: MachineMaterials,
  isSoftwareGl: boolean
): SmithMachineRig {
  const group = new THREE.Group();
  const xSpan = 0.88;

  // Top heavy steel bridge + twin base rails
  const topBridge = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(xSpan * 2 + 0.14, 0.085, 0.10), mats.frameMat), isSoftwareGl);
  topBridge.position.set(0, 2.22, -0.04);
  group.add(topBridge);
  const topAccent = new THREE.Mesh(new THREE.BoxGeometry(xSpan * 1.6, 0.018, 0.11), mats.accentMat);
  topAccent.position.set(0, 2.22, -0.04);
  group.add(topAccent);

  for (const side of [-1, 1]) {
    const cx = side * xSpan;
    addFoot(group, cx, 0, 0.18, 1.18, mats, isSoftwareGl);

    // Structural upright post (behind guide rod)
    const post = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.068, 2.20, 0.068), mats.frameMat), isSoftwareGl);
    post.position.set(cx, 1.12, -0.14);
    group.add(post);

    // Polished chrome vertical guide rod
    const rod = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.16, 14), mats.chromeMat), isSoftwareGl);
    rod.position.set(cx, 1.12, 0.0);
    group.add(rod);

    // Safety hook pin rail teeth
    for (let y = 0.54; y <= 1.84; y += 0.26) {
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.024, 0.07), mats.accentMat);
      tooth.position.set(cx - side * 0.035, y, -0.07);
      group.add(tooth);
    }

    // Bottom safety spring bumper
    const bumper = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.12, 12), mats.rubberMat), isSoftwareGl);
    bumper.position.set(cx, 0.10, 0);
    group.add(bumper);
  }

  // Sliding Smith Barbell Carriage (tracks hands' Y height cleanly)
  const carriage = new THREE.Group();
  const barShaft = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, xSpan * 2 + 0.52, 18), mats.chromeMat), isSoftwareGl);
  barShaft.rotation.z = Math.PI / 2;
  carriage.add(barShaft);

  for (const side of [-1, 1]) {
    const cx = side * xSpan;
    const bearing = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.14, 14), mats.frameMat), isSoftwareGl);
    bearing.position.set(cx, 0, 0);
    carriage.add(bearing);

    const p1 = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.044, 28), mats.ironMat), isSoftwareGl);
    p1.rotation.z = Math.PI / 2;
    p1.position.set(cx + side * 0.12, 0, 0);
    carriage.add(p1);

    const p2 = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.036, 24), mats.ironMat), isSoftwareGl);
    p2.rotation.z = Math.PI / 2;
    p2.position.set(cx + side * 0.18, 0, 0);
    carriage.add(p2);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.009, 8, 22), mats.accentMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(cx + side * 0.202, 0, 0);
    carriage.add(ring);
  }
  carriage.position.set(0, 1.38, 0);
  group.add(carriage);

  // Optional tucked incline bench inside Smith Machine (+0.65 tilts head/-Z end UP behind torso!)
  const benchGroup = new THREE.Group();
  const bSpine = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.96), mats.frameMat), isSoftwareGl);
  bSpine.position.set(0, 0.12, 0.06);
  const bSeat = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.42), mats.leatherMat), isSoftwareGl);
  bSeat.position.set(0, 0.42, 0.24);
  const bBack = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.075, 0.68), mats.leatherMat), isSoftwareGl);
  bBack.position.set(0, 0.66, -0.17);
  bBack.rotation.x = 0.65;
  const bLegF = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.38, 0.06), mats.frameMat), isSoftwareGl);
  bLegF.position.set(0, 0.20, 0.36);
  const bLegB = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.46, 0.06), mats.frameMat), isSoftwareGl);
  bLegB.position.set(0, 0.24, -0.34);
  benchGroup.add(bSpine, bSeat, bBack, bLegF, bLegB);
  benchGroup.visible = false;
  group.add(benchGroup);

  return { group, carriage, barShaft, benchGroup };
}

/** 11. 45° Angled Preacher Curl Station */
export function buildPreacherBench(
  mats: MachineMaterials,
  isSoftwareGl: boolean
): PreacherBenchRig {
  const group = new THREE.Group();

  const base = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.055, 0.86), mats.frameMat), isSoftwareGl);
  base.position.set(0, 0.04, 0.04);
  group.add(base);
  addFoot(group, 0, -0.34, 0.60, 0.10, mats, isSoftwareGl);
  addFoot(group, 0, 0.42, 0.60, 0.10, mats, isSoftwareGl);

  // Seated cushion (athlete sits at z = -0.20)
  const seatPost = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.44, 0.07), mats.frameMat), isSoftwareGl);
  seatPost.position.set(0, 0.24, -0.20);
  const seatPad = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.32), mats.leatherMat), isSoftwareGl);
  seatPad.position.set(0, 0.44, -0.20);
  group.add(seatPost, seatPad);

  // Front angled arm support pad (normal faces UP & FORWARD under the athlete's triceps!)
  const padPost = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.78, 0.07), mats.frameMat), isSoftwareGl);
  padPost.position.set(0, 0.41, 0.24);
  const armPad = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.36), mats.leatherMat), isSoftwareGl);
  armPad.position.set(0, 0.81, 0.20);
  armPad.rotation.x = 0.62;
  const padTrim = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.086, 0.025), mats.accentMat);
  padTrim.position.set(0, 0.91, 0.06);
  padTrim.rotation.x = 0.62;
  group.add(padPost, armPad, padTrim);

  // Front catch cradles
  for (const sx of [-0.24, 0.24]) {
    const rack = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.62, 0.04), mats.chromeMat), isSoftwareGl);
    rack.position.set(sx, 0.34, 0.42);
    const hook = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.09), mats.accentMat);
    hook.position.set(sx, 0.64, 0.40);
    group.add(rack, hook);
  }

  return { group, armPad, seatPad };
}

/** 12. 45° Roman Chair / Hyperextension Bench */
export function buildRomanChair(
  mats: MachineMaterials,
  isSoftwareGl: boolean
): RomanChairRig {
  const group = new THREE.Group();

  // Wide floor stabilizer feet
  addFoot(group, 0, -0.44, 0.72, 0.12, mats, isSoftwareGl);
  addFoot(group, 0, 0.44, 0.72, 0.12, mats, isSoftwareGl);
  const baseRail = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.92), mats.frameMat), isSoftwareGl);
  baseRail.position.set(0, 0.05, 0);
  group.add(baseRail);

  // Angled central spine rising toward hip pad
  const spine = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.86, 0.08), mats.frameMat), isSoftwareGl);
  spine.position.set(0, 0.39, -0.06);
  spine.rotation.x = 0.72;
  group.add(spine);

  // Twin hip support cushions (positioned cleanly UNDER pelvis/upper thighs so torso hinges clear!)
  const hipPad = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.085, 0.30), mats.leatherMat), isSoftwareGl);
  hipPad.position.set(0, 0.59, -0.10);
  hipPad.rotation.x = -0.76;
  const hipTrim = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 0.022), mats.accentMat);
  hipTrim.position.set(0, 0.69, 0.0);
  hipTrim.rotation.x = -0.76;
  group.add(hipPad, hipTrim);

  // Stability side handles
  for (const sx of [-0.26, 0.26]) {
    const h = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.26, 10), mats.chromeMat), isSoftwareGl);
    h.rotation.x = 0.72;
    h.position.set(sx, 0.72, 0.28);
    group.add(h);
  }

  // Footplate & ankle roller pads at rear (z = -0.34)
  const footplate = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.24), mats.ironMat), isSoftwareGl);
  footplate.position.set(0, 0.14, -0.36);
  footplate.rotation.x = 0.58;
  group.add(footplate);

  const ankleRollers = new THREE.Group();
  for (const side of [-1, 1]) {
    const pad = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 14), mats.leatherMat), isSoftwareGl);
    pad.rotation.z = Math.PI / 2;
    pad.position.set(side * 0.14, 0.28, -0.26);
    ankleRollers.add(pad);
  }
  group.add(ankleRollers);

  return { group, hipPad, ankleRollers };
}

/** 13. Plate-Loaded Seated Calf Raise Machine */
export function buildSeatedCalfMachine(
  mats: MachineMaterials,
  isSoftwareGl: boolean
): SeatedCalfRig {
  const group = new THREE.Group();

  addFoot(group, 0, -0.28, 0.56, 0.12, mats, isSoftwareGl);
  addFoot(group, 0, 0.42, 0.56, 0.12, mats, isSoftwareGl);
  const baseSpine = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.76), mats.frameMat), isSoftwareGl);
  baseSpine.position.set(0, 0.05, 0.07);
  group.add(baseSpine);

  // Seat cushion (athlete sits at z = -0.18)
  const seatPost = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.08), mats.frameMat), isSoftwareGl);
  seatPost.position.set(0, 0.26, -0.18);
  const seatPad = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.34), mats.leatherMat), isSoftwareGl);
  seatPad.position.set(0, 0.48, -0.18);
  group.add(seatPost, seatPad);

  // Raised steel foot ledge (toes press here at z = 0.28)
  const footBar = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.10, 0.12), mats.ironMat), isSoftwareGl);
  footBar.position.set(0, 0.08, 0.34);
  const footTrim = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.018, 0.125), mats.accentMat);
  footTrim.position.set(0, 0.132, 0.34);
  group.add(footBar, footTrim);

  // Front pivot post for knee-pad lever arm
  const frontPost = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.58, 0.08), mats.frameMat), isSoftwareGl);
  frontPost.position.set(0, 0.32, 0.46);
  group.add(frontPost);

  // Pivoting lever arm carrying thigh knee pads & front plate horn
  const leverPivot = new THREE.Group();
  leverPivot.position.set(0, 0.58, 0.46);

  const arm = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.42), mats.frameMat), isSoftwareGl);
  arm.position.set(0, 0, -0.18);
  leverPivot.add(arm);

  const kneePad = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.42, 16), mats.leatherMat), isSoftwareGl);
  kneePad.rotation.z = Math.PI / 2;
  kneePad.position.set(0, -0.02, -0.22);
  leverPivot.add(kneePad);

  // Side grab handles
  for (const sx of [-0.22, 0.22]) {
    const h = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 10), mats.chromeMat), isSoftwareGl);
    h.rotation.x = Math.PI / 2;
    h.position.set(sx, 0.05, -0.22);
    leverPivot.add(h);
  }

  // Front weight horn & plates
  const horn = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.26, 12), mats.chromeMat), isSoftwareGl);
  horn.rotation.z = Math.PI / 2;
  horn.position.set(0, 0, 0.14);
  leverPivot.add(horn);
  for (const sx of [-1, 1]) {
    const plate = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 24), mats.ironMat), isSoftwareGl);
    plate.rotation.z = Math.PI / 2;
    plate.position.set(sx * 0.14, 0, 0.14);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.008, 8, 20), mats.accentMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(sx * 0.162, 0, 0.14);
    leverPivot.add(plate, ring);
  }

  group.add(leverPivot);

  return { group, leverPivot, kneePad };
}

/** 14. Seated Hip Abductor / Adductor Machine */
export function buildHipAbductorMachine(
  mats: MachineMaterials,
  isSoftwareGl: boolean
): HipAbductorRig {
  const group = new THREE.Group();

  const base = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.055, 0.96), mats.frameMat), isSoftwareGl);
  base.position.set(0, 0.04, 0.16);
  group.add(base);
  addFoot(group, 0, -0.32, 0.66, 0.12, mats, isSoftwareGl);
  addFoot(group, 0, 0.62, 0.66, 0.12, mats, isSoftwareGl);

  // Front weight stack housing (in front of seated athlete at z = 0.66)
  const towerL = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.38, 0.06), mats.frameMat), isSoftwareGl);
  towerL.position.set(-0.22, 0.72, 0.66);
  const towerR = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.38, 0.06), mats.frameMat), isSoftwareGl);
  towerR.position.set(0.22, 0.72, 0.66);
  const cap = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.065, 0.24), mats.frameMat), isSoftwareGl);
  cap.position.set(0, 1.42, 0.66);
  const capTrim = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.016, 0.25), mats.accentMat);
  capTrim.position.set(0, 1.455, 0.66);
  group.add(towerL, towerR, cap, capTrim);

  const weightStack = buildWeightStack(mats, isSoftwareGl, 8, 0.26, 0.12);
  weightStack.group.scale.y = 0.72;
  weightStack.group.position.set(0, 0.05, 0.66);
  group.add(weightStack.group);

  // Seat + backrest + side handles
  const seatPost = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.08), mats.frameMat), isSoftwareGl);
  seatPost.position.set(0, 0.25, -0.06);
  const seatPad = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.36), mats.leatherMat), isSoftwareGl);
  seatPad.position.set(0, 0.46, -0.04);
  const backPost = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.68, 0.07), mats.frameMat), isSoftwareGl);
  backPost.position.set(0, 0.76, -0.30);
  const backPad = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.50, 0.08), mats.leatherMat), isSoftwareGl);
  backPad.position.set(0, 0.80, -0.24);
  group.add(seatPost, seatPad, backPost, backPad);

  for (const sx of [-0.24, 0.24]) {
    const grab = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.28, 10), mats.chromeMat), isSoftwareGl);
    grab.rotation.x = Math.PI / 2;
    grab.position.set(sx, 0.54, 0.04);
    group.add(grab);
  }

  // Twin pivoting thigh-pad lever arms anchored at hip pivot
  const makeLegArm = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.08, 0.48, 0.02);
    const bar = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.045, 0.42), mats.chromeMat), isSoftwareGl);
    bar.position.set(side * 0.08, 0.02, 0.22);
    pivot.add(bar);

    const thighPad = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.16, 0.22), mats.leatherMat), isSoftwareGl);
    thighPad.position.set(side * 0.12, 0.04, 0.34);
    pivot.add(thighPad);

    const footrest = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.16), mats.ironMat), isSoftwareGl);
    footrest.position.set(side * 0.08, -0.36, 0.40);
    pivot.add(footrest);

    return pivot;
  };

  const pivotL = makeLegArm(-1);
  const pivotR = makeLegArm(1);
  group.add(pivotL, pivotR);

  return { group, weightStack, pivotL, pivotR };
}
