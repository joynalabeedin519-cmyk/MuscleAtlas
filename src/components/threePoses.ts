import { AnimationMotionId } from "../types";

export type Vec3Tuple = [number, number, number];

export type MuscleHighlight =
  | "chest"
  | "shoulders"
  | "biceps"
  | "triceps"
  | "forearms"
  | "back"
  | "core"
  | "quads"
  | "hamstrings"
  | "glutes"
  | "calves";

export type PropKind =
  | "none"
  | "barbell"
  | "dumbbells"
  | "kettlebell"
  | "cable_high"
  | "cable_mid"
  | "cable_low"
  | "pullup_bar"
  | "dip_bars"
  | "band";

export type MachineKind =
  | "none"
  | "bench_rack"
  | "lat_pulldown"
  | "cable_row"
  | "cable_crossover"
  | "cable_tower"
  | "leg_press"
  | "leg_extension"
  | "leg_curl"
  | "pec_deck"
  | "chest_press_machine"
  | "smith_machine"
  | "preacher_bench"
  | "roman_chair"
  | "seated_calf_machine"
  | "hip_abductor_machine";

export type CableAttachmentKind = "rope" | "bar" | "vhandle" | "handles";

export interface Pose3D {
  head: Vec3Tuple;
  neck: Vec3Tuple;
  shoulderL: Vec3Tuple;
  shoulderR: Vec3Tuple;
  elbowL: Vec3Tuple;
  elbowR: Vec3Tuple;
  wristL: Vec3Tuple;
  wristR: Vec3Tuple;
  hipL: Vec3Tuple;
  hipR: Vec3Tuple;
  kneeL: Vec3Tuple;
  kneeR: Vec3Tuple;
  ankleL: Vec3Tuple;
  ankleR: Vec3Tuple;
  prop: PropKind;
  bench?: "flat" | "incline" | "decline" | "seat" | "hip_thrust";
  machine?: MachineKind;
  cableOrigin?: Vec3Tuple;
  cableAttachment?: CableAttachmentKind;
  /** Optional anatomical forward direction for chest/face orientation on horizontal poses */
  facingHint?: Vec3Tuple;
  activeMuscle: MuscleHighlight;
}

function baseStand(activeMuscle: MuscleHighlight, prop: PropKind = "none"): Pose3D {
  return {
    head: [0, 1.66, 0],
    neck: [0, 1.46, 0],
    shoulderL: [-0.21, 1.39, 0],
    shoulderR: [0.21, 1.39, 0],
    elbowL: [-0.27, 1.11, 0.02],
    elbowR: [0.27, 1.11, 0.02],
    wristL: [-0.28, 0.84, 0.05],
    wristR: [0.28, 0.84, 0.05],
    hipL: [-0.11, 0.94, 0],
    hipR: [0.11, 0.94, 0],
    kneeL: [-0.12, 0.50, 0.02],
    kneeR: [0.12, 0.50, 0.02],
    ankleL: [-0.12, 0.08, 0],
    ankleR: [0.12, 0.08, 0],
    prop,
    activeMuscle,
  };
}

export function getPosePair3D(motionId: AnimationMotionId): [Pose3D, Pose3D] {
  switch (motionId) {
    case "pushup":
      return [
        {
          head: [0, 0.57, 0.72],
          neck: [0, 0.50, 0.56],
          shoulderL: [-0.20, 0.48, 0.48],
          shoulderR: [0.20, 0.48, 0.48],
          elbowL: [-0.25, 0.28, 0.46],
          elbowR: [0.25, 0.28, 0.46],
          wristL: [-0.27, 0.04, 0.46],
          wristR: [0.27, 0.04, 0.46],
          hipL: [-0.10, 0.34, -0.02],
          hipR: [0.10, 0.34, -0.02],
          kneeL: [-0.11, 0.20, -0.44],
          kneeR: [0.11, 0.20, -0.44],
          ankleL: [-0.11, 0.08, -0.82],
          ankleR: [0.11, 0.08, -0.82],
          prop: "none",
          facingHint: [0, -1, 0],
          activeMuscle: "chest",
        },
        {
          head: [0, 0.24, 0.75],
          neck: [0, 0.19, 0.59],
          shoulderL: [-0.20, 0.19, 0.51],
          shoulderR: [0.20, 0.19, 0.51],
          elbowL: [-0.36, 0.24, 0.30],
          elbowR: [0.36, 0.24, 0.30],
          wristL: [-0.27, 0.04, 0.46],
          wristR: [0.27, 0.04, 0.46],
          hipL: [-0.10, 0.15, -0.01],
          hipR: [0.10, 0.15, -0.01],
          kneeL: [-0.11, 0.11, -0.44],
          kneeR: [0.11, 0.11, -0.44],
          ankleL: [-0.11, 0.08, -0.82],
          ankleR: [0.11, 0.08, -0.82],
          prop: "none",
          facingHint: [0, -1, 0],
          activeMuscle: "chest",
        },
      ];

    case "bench_press":
      return [
        {
          head: [0, 0.62, -0.58],
          neck: [0, 0.59, -0.42],
          shoulderL: [-0.21, 0.59, -0.34],
          shoulderR: [0.21, 0.59, -0.34],
          elbowL: [-0.26, 0.87, -0.30],
          elbowR: [0.26, 0.87, -0.30],
          wristL: [-0.28, 1.14, -0.30],
          wristR: [0.28, 1.14, -0.30],
          hipL: [-0.11, 0.58, 0.12],
          hipR: [0.11, 0.58, 0.12],
          kneeL: [-0.20, 0.50, 0.50],
          kneeR: [0.20, 0.50, 0.50],
          ankleL: [-0.22, 0.08, 0.56],
          ankleR: [0.22, 0.08, 0.56],
          prop: "barbell",
          bench: "flat",
          machine: "bench_rack",
          facingHint: [0, 1, 0],
          activeMuscle: "chest",
        },
        {
          head: [0, 0.62, -0.58],
          neck: [0, 0.59, -0.42],
          shoulderL: [-0.21, 0.59, -0.34],
          shoulderR: [0.21, 0.59, -0.34],
          elbowL: [-0.39, 0.56, -0.22],
          elbowR: [0.39, 0.56, -0.22],
          wristL: [-0.31, 0.75, -0.26],
          wristR: [0.31, 0.75, -0.26],
          hipL: [-0.11, 0.58, 0.12],
          hipR: [0.11, 0.58, 0.12],
          kneeL: [-0.20, 0.50, 0.50],
          kneeR: [0.20, 0.50, 0.50],
          ankleL: [-0.22, 0.08, 0.56],
          ankleR: [0.22, 0.08, 0.56],
          prop: "barbell",
          bench: "flat",
          machine: "bench_rack",
          facingHint: [0, 1, 0],
          activeMuscle: "chest",
        },
      ];

    case "incline_press":
      return [
        {
          head: [0, 0.99, -0.44],
          neck: [0, 0.87, -0.32],
          shoulderL: [-0.21, 0.83, -0.24],
          shoulderR: [0.21, 0.83, -0.24],
          elbowL: [-0.26, 1.09, -0.16],
          elbowR: [0.26, 1.09, -0.16],
          wristL: [-0.23, 1.33, -0.14],
          wristR: [0.23, 1.33, -0.14],
          hipL: [-0.11, 0.56, 0.12],
          hipR: [0.11, 0.56, 0.12],
          kneeL: [-0.20, 0.48, 0.50],
          kneeR: [0.20, 0.48, 0.50],
          ankleL: [-0.22, 0.08, 0.56],
          ankleR: [0.22, 0.08, 0.56],
          prop: "dumbbells",
          bench: "incline",
          facingHint: [0, 0.65, 0.76],
          activeMuscle: "chest",
        },
        {
          head: [0, 0.99, -0.44],
          neck: [0, 0.87, -0.32],
          shoulderL: [-0.21, 0.83, -0.24],
          shoulderR: [0.21, 0.83, -0.24],
          elbowL: [-0.40, 0.76, -0.16],
          elbowR: [0.40, 0.76, -0.16],
          wristL: [-0.34, 0.98, -0.14],
          wristR: [0.34, 0.98, -0.14],
          hipL: [-0.11, 0.56, 0.12],
          hipR: [0.11, 0.56, 0.12],
          kneeL: [-0.20, 0.48, 0.50],
          kneeR: [0.20, 0.48, 0.50],
          ankleL: [-0.22, 0.08, 0.56],
          ankleR: [0.22, 0.08, 0.56],
          prop: "dumbbells",
          bench: "incline",
          facingHint: [0, 0.65, 0.76],
          activeMuscle: "chest",
        },
      ];

    case "chest_fly":
      return [
        {
          head: [0, 0.62, -0.58],
          neck: [0, 0.59, -0.42],
          shoulderL: [-0.21, 0.59, -0.34],
          shoulderR: [0.21, 0.59, -0.34],
          elbowL: [-0.52, 0.61, -0.30],
          elbowR: [0.52, 0.61, -0.30],
          wristL: [-0.74, 0.69, -0.28],
          wristR: [0.74, 0.69, -0.28],
          hipL: [-0.11, 0.58, 0.12],
          hipR: [0.11, 0.58, 0.12],
          kneeL: [-0.20, 0.50, 0.50],
          kneeR: [0.20, 0.50, 0.50],
          ankleL: [-0.22, 0.08, 0.56],
          ankleR: [0.22, 0.08, 0.56],
          prop: "dumbbells",
          bench: "flat",
          facingHint: [0, 1, 0],
          activeMuscle: "chest",
        },
        {
          head: [0, 0.62, -0.58],
          neck: [0, 0.59, -0.42],
          shoulderL: [-0.21, 0.59, -0.34],
          shoulderR: [0.21, 0.59, -0.34],
          elbowL: [-0.22, 0.87, -0.30],
          elbowR: [0.22, 0.87, -0.30],
          wristL: [-0.09, 1.09, -0.30],
          wristR: [0.09, 1.09, -0.30],
          hipL: [-0.11, 0.58, 0.12],
          hipR: [0.11, 0.58, 0.12],
          kneeL: [-0.20, 0.50, 0.50],
          kneeR: [0.20, 0.50, 0.50],
          ankleL: [-0.22, 0.08, 0.56],
          ankleR: [0.22, 0.08, 0.56],
          prop: "dumbbells",
          bench: "flat",
          facingHint: [0, 1, 0],
          activeMuscle: "chest",
        },
      ];

    case "cable_crossover": {
      const s = baseStand("chest", "cable_high");
      return [
        {
          ...s,
          head: [0, 1.62, 0.16],
          neck: [0, 1.43, 0.12],
          shoulderL: [-0.21, 1.36, 0.09],
          shoulderR: [0.21, 1.36, 0.09],
          elbowL: [-0.52, 1.36, 0.16],
          elbowR: [0.52, 1.36, 0.16],
          wristL: [-0.72, 1.34, 0.28],
          wristR: [0.72, 1.34, 0.28],
          machine: "cable_crossover",
          cableAttachment: "handles",
          cableOrigin: [0, 1.88, -0.55],
        },
        {
          ...s,
          head: [0, 1.62, 0.16],
          neck: [0, 1.43, 0.12],
          shoulderL: [-0.21, 1.36, 0.09],
          shoulderR: [0.21, 1.36, 0.09],
          elbowL: [-0.26, 1.10, 0.28],
          elbowR: [0.26, 1.10, 0.28],
          wristL: [-0.06, 0.92, 0.38],
          wristR: [0.06, 0.92, 0.38],
          machine: "cable_crossover",
          cableAttachment: "handles",
          cableOrigin: [0, 1.88, -0.55],
        },
      ];
    }

    case "dips":
      return [
        {
          head: [0, 1.56, 0.08],
          neck: [0, 1.38, 0.04],
          shoulderL: [-0.21, 1.31, 0.02],
          shoulderR: [0.21, 1.31, 0.02],
          elbowL: [-0.28, 1.04, -0.02],
          elbowR: [0.28, 1.04, -0.02],
          wristL: [-0.30, 0.84, 0],
          wristR: [0.30, 0.84, 0],
          hipL: [-0.11, 0.90, -0.06],
          hipR: [0.11, 0.90, -0.06],
          kneeL: [-0.11, 0.50, -0.08],
          kneeR: [0.11, 0.50, -0.08],
          ankleL: [-0.09, 0.28, -0.32],
          ankleR: [0.09, 0.28, -0.32],
          prop: "dip_bars",
          activeMuscle: "triceps",
        },
        {
          head: [0, 1.24, 0.18],
          neck: [0, 1.06, 0.12],
          shoulderL: [-0.21, 1.00, 0.08],
          shoulderR: [0.21, 1.00, 0.08],
          elbowL: [-0.33, 0.94, -0.18],
          elbowR: [0.33, 0.94, -0.18],
          wristL: [-0.30, 0.84, 0],
          wristR: [0.30, 0.84, 0],
          hipL: [-0.11, 0.64, -0.12],
          hipR: [0.11, 0.64, -0.12],
          kneeL: [-0.11, 0.28, -0.16],
          kneeR: [0.11, 0.28, -0.16],
          ankleL: [-0.09, 0.14, -0.40],
          ankleR: [0.09, 0.14, -0.40],
          prop: "dip_bars",
          activeMuscle: "triceps",
        },
      ];

    case "overhead_press": {
      const s = baseStand("shoulders", "barbell");
      return [
        {
          ...s,
          elbowL: [-0.32, 1.22, 0.14],
          elbowR: [0.32, 1.22, 0.14],
          wristL: [-0.28, 1.46, 0.12],
          wristR: [0.28, 1.46, 0.12],
        },
        {
          ...s,
          elbowL: [-0.25, 1.66, 0.02],
          elbowR: [0.25, 1.66, 0.02],
          wristL: [-0.27, 1.94, 0.0],
          wristR: [0.27, 1.94, 0.0],
        },
      ];
    }

    case "lateral_raise": {
      const s = baseStand("shoulders", "dumbbells");
      return [
        s,
        {
          ...s,
          elbowL: [-0.48, 1.38, 0.08],
          elbowR: [0.48, 1.38, 0.08],
          wristL: [-0.72, 1.38, 0.12],
          wristR: [0.72, 1.38, 0.12],
        },
      ];
    }

    case "front_raise": {
      const s = baseStand("shoulders", "kettlebell");
      return [
        {
          ...s,
          wristL: [-0.08, 0.86, 0.18],
          wristR: [0.08, 0.86, 0.18],
          elbowL: [-0.19, 1.12, 0.10],
          elbowR: [0.19, 1.12, 0.10],
        },
        {
          ...s,
          elbowL: [-0.18, 1.38, 0.30],
          elbowR: [0.18, 1.38, 0.30],
          wristL: [-0.08, 1.40, 0.56],
          wristR: [0.08, 1.40, 0.56],
        },
      ];
    }

    case "rear_delt_fly":
    case "bent_row": {
      const isRow = motionId === "bent_row";
      return [
        {
          head: [0, 1.24, 0.48],
          neck: [0, 1.15, 0.34],
          shoulderL: [-0.21, 1.10, 0.28],
          shoulderR: [0.21, 1.10, 0.28],
          elbowL: [-0.24, 0.82, 0.30],
          elbowR: [0.24, 0.82, 0.30],
          wristL: [-0.24, 0.56, 0.32],
          wristR: [0.24, 0.56, 0.32],
          hipL: [-0.11, 0.88, -0.14],
          hipR: [0.11, 0.88, -0.14],
          kneeL: [-0.12, 0.48, -0.02],
          kneeR: [0.12, 0.48, -0.02],
          ankleL: [-0.12, 0.08, 0],
          ankleR: [0.12, 0.08, 0],
          prop: isRow ? "barbell" : "dumbbells",
          activeMuscle: isRow ? "back" : "shoulders",
        },
        {
          head: [0, 1.24, 0.48],
          neck: [0, 1.15, 0.34],
          shoulderL: [-0.21, 1.10, 0.28],
          shoulderR: [0.21, 1.10, 0.28],
          elbowL: [isRow ? -0.28 : -0.48, isRow ? 1.10 : 1.16, isRow ? 0.06 : 0.22],
          elbowR: [isRow ? 0.28 : 0.48, isRow ? 1.10 : 1.16, isRow ? 0.06 : 0.22],
          wristL: [isRow ? -0.24 : -0.70, isRow ? 0.88 : 1.16, isRow ? 0.14 : 0.24],
          wristR: [isRow ? 0.24 : 0.70, isRow ? 0.88 : 1.16, isRow ? 0.14 : 0.24],
          hipL: [-0.11, 0.88, -0.14],
          hipR: [0.11, 0.88, -0.14],
          kneeL: [-0.12, 0.48, -0.02],
          kneeR: [0.12, 0.48, -0.02],
          ankleL: [-0.12, 0.08, 0],
          ankleR: [0.12, 0.08, 0],
          prop: isRow ? "barbell" : "dumbbells",
          activeMuscle: isRow ? "back" : "shoulders",
        },
      ];
    }

    case "face_pull": {
      const s = baseStand("shoulders", "cable_high");
      return [
        {
          ...s,
          elbowL: [-0.20, 1.44, 0.28],
          elbowR: [0.20, 1.44, 0.28],
          wristL: [-0.10, 1.48, 0.56],
          wristR: [0.10, 1.48, 0.56],
          machine: "cable_tower",
          cableAttachment: "rope",
          cableOrigin: [0, 1.54, 1.12],
        },
        {
          ...s,
          elbowL: [-0.46, 1.42, -0.02],
          elbowR: [0.46, 1.42, -0.02],
          wristL: [-0.30, 1.62, 0.14],
          wristR: [0.30, 1.62, 0.14],
          machine: "cable_tower",
          cableAttachment: "rope",
          cableOrigin: [0, 1.54, 1.12],
        },
      ];
    }

    case "bicep_curl":
    case "hammer_curl":
    case "reverse_curl":
    case "elbow_glide": {
      const prop: PropKind =
        motionId === "bicep_curl" || motionId === "reverse_curl"
          ? "barbell"
          : motionId === "elbow_glide"
            ? "none"
            : "dumbbells";
      const muscle: MuscleHighlight = motionId === "reverse_curl" ? "forearms" : "biceps";
      const s = baseStand(muscle, prop);
      return [
        s,
        {
          ...s,
          elbowL: [-0.25, 1.11, 0.08],
          elbowR: [0.25, 1.11, 0.08],
          wristL: [-0.22, 1.38, 0.24],
          wristR: [0.22, 1.38, 0.24],
        },
      ];
    }

    case "cable_curl": {
      const s = baseStand("biceps", "cable_low");
      return [
        {
          ...s,
          elbowL: [-0.24, 1.10, 0.08],
          elbowR: [0.24, 1.10, 0.08],
          wristL: [-0.20, 0.84, 0.18],
          wristR: [0.20, 0.84, 0.18],
          machine: "cable_tower",
          cableAttachment: "bar",
          cableOrigin: [0, 0.28, 0.92],
        },
        {
          ...s,
          elbowL: [-0.24, 1.10, 0.10],
          elbowR: [0.24, 1.10, 0.10],
          wristL: [-0.20, 1.38, 0.24],
          wristR: [0.20, 1.38, 0.24],
          machine: "cable_tower",
          cableAttachment: "bar",
          cableOrigin: [0, 0.28, 0.92],
        },
      ];
    }

    case "preacher_curl": {
      const base: Pose3D = {
        head: [0, 1.24, -0.06],
        neck: [0, 1.07, -0.07],
        shoulderL: [-0.20, 1.02, -0.06],
        shoulderR: [0.20, 1.02, -0.06],
        elbowL: [-0.20, 0.86, 0.24],
        elbowR: [0.20, 0.86, 0.24],
        wristL: [-0.20, 0.78, 0.50],
        wristR: [0.20, 0.78, 0.50],
        hipL: [-0.11, 0.56, -0.20],
        hipR: [0.11, 0.56, -0.20],
        kneeL: [-0.16, 0.50, 0.22],
        kneeR: [0.16, 0.50, 0.22],
        ankleL: [-0.16, 0.08, 0.20],
        ankleR: [0.16, 0.08, 0.20],
        prop: "barbell",
        machine: "preacher_bench",
        activeMuscle: "biceps",
      };
      return [
        base,
        {
          ...base,
          wristL: [-0.20, 1.13, 0.24],
          wristR: [0.20, 1.13, 0.24],
        },
      ];
    }

    case "wrist_curl": {
      const s = baseStand("forearms", "dumbbells");
      return [
        {
          ...s,
          hipL: [-0.11, 0.56, -0.14],
          hipR: [0.11, 0.56, -0.14],
          kneeL: [-0.14, 0.50, 0.28],
          kneeR: [0.14, 0.50, 0.28],
          ankleL: [-0.14, 0.08, 0.30],
          ankleR: [0.14, 0.08, 0.30],
          shoulderL: [-0.20, 0.96, 0.02],
          shoulderR: [0.20, 0.96, 0.02],
          neck: [0, 1.04, 0.04],
          head: [0, 1.22, 0.08],
          elbowL: [-0.18, 0.66, 0.14],
          elbowR: [0.18, 0.66, 0.14],
          wristL: [-0.16, 0.56, 0.38],
          wristR: [0.16, 0.56, 0.38],
          bench: "seat",
        },
        {
          ...s,
          hipL: [-0.11, 0.56, -0.14],
          hipR: [0.11, 0.56, -0.14],
          kneeL: [-0.14, 0.50, 0.28],
          kneeR: [0.14, 0.50, 0.28],
          ankleL: [-0.14, 0.08, 0.30],
          ankleR: [0.14, 0.08, 0.30],
          shoulderL: [-0.20, 0.96, 0.02],
          shoulderR: [0.20, 0.96, 0.02],
          neck: [0, 1.04, 0.04],
          head: [0, 1.22, 0.08],
          elbowL: [-0.18, 0.66, 0.14],
          elbowR: [0.18, 0.66, 0.14],
          wristL: [-0.16, 0.72, 0.36],
          wristR: [0.16, 0.72, 0.36],
          bench: "seat",
        },
      ];
    }

    case "tricep_pushdown": {
      const s = baseStand("triceps", "cable_high");
      return [
        {
          ...s,
          elbowL: [-0.23, 1.12, 0.10],
          elbowR: [0.23, 1.12, 0.10],
          wristL: [-0.14, 1.24, 0.34],
          wristR: [0.14, 1.24, 0.34],
          machine: "cable_tower",
          cableAttachment: "rope",
          cableOrigin: [0, 2.02, 0.78],
        },
        {
          ...s,
          elbowL: [-0.23, 1.12, 0.08],
          elbowR: [0.23, 1.12, 0.08],
          wristL: [-0.24, 0.84, 0.16],
          wristR: [0.24, 0.84, 0.16],
          machine: "cable_tower",
          cableAttachment: "rope",
          cableOrigin: [0, 2.02, 0.78],
        },
      ];
    }

    case "overhead_tricep": {
      const s = baseStand("triceps", "dumbbells");
      return [
        {
          ...s,
          elbowL: [-0.14, 1.66, 0.0],
          elbowR: [0.14, 1.66, 0.0],
          wristL: [-0.08, 1.48, -0.18],
          wristR: [0.08, 1.48, -0.18],
        },
        {
          ...s,
          elbowL: [-0.14, 1.66, 0.0],
          elbowR: [0.14, 1.66, 0.0],
          wristL: [-0.09, 1.94, 0.0],
          wristR: [0.09, 1.94, 0.0],
        },
      ];
    }

    case "skullcrusher":
      return [
        {
          head: [0, 0.62, -0.58],
          neck: [0, 0.59, -0.42],
          shoulderL: [-0.21, 0.59, -0.34],
          shoulderR: [0.21, 0.59, -0.34],
          elbowL: [-0.18, 0.91, -0.40],
          elbowR: [0.18, 0.91, -0.40],
          wristL: [-0.18, 1.17, -0.40],
          wristR: [0.18, 1.17, -0.40],
          hipL: [-0.11, 0.58, 0.12],
          hipR: [0.11, 0.58, 0.12],
          kneeL: [-0.20, 0.50, 0.50],
          kneeR: [0.20, 0.50, 0.50],
          ankleL: [-0.22, 0.08, 0.56],
          ankleR: [0.22, 0.08, 0.56],
          prop: "barbell",
          bench: "flat",
          facingHint: [0, 1, 0],
          activeMuscle: "triceps",
        },
        {
          head: [0, 0.62, -0.58],
          neck: [0, 0.59, -0.42],
          shoulderL: [-0.21, 0.59, -0.34],
          shoulderR: [0.21, 0.59, -0.34],
          elbowL: [-0.18, 0.91, -0.40],
          elbowR: [0.18, 0.91, -0.40],
          wristL: [-0.18, 0.79, -0.66],
          wristR: [0.18, 0.79, -0.66],
          hipL: [-0.11, 0.58, 0.12],
          hipR: [0.11, 0.58, 0.12],
          kneeL: [-0.20, 0.50, 0.50],
          kneeR: [0.20, 0.50, 0.50],
          ankleL: [-0.22, 0.08, 0.56],
          ankleR: [0.22, 0.08, 0.56],
          prop: "barbell",
          bench: "flat",
          facingHint: [0, 1, 0],
          activeMuscle: "triceps",
        },
      ];

    case "pullup":
      return [
        {
          head: [0, 1.56, 0],
          neck: [0, 1.38, 0],
          shoulderL: [-0.21, 1.32, 0],
          shoulderR: [0.21, 1.32, 0],
          elbowL: [-0.30, 1.62, 0],
          elbowR: [0.30, 1.62, 0],
          wristL: [-0.36, 1.94, 0],
          wristR: [0.36, 1.94, 0],
          hipL: [-0.11, 0.88, 0],
          hipR: [0.11, 0.88, 0],
          kneeL: [-0.11, 0.48, -0.02],
          kneeR: [0.11, 0.48, -0.02],
          ankleL: [-0.08, 0.14, -0.10],
          ankleR: [0.08, 0.14, -0.10],
          prop: "pullup_bar",
          activeMuscle: "back",
        },
        {
          head: [0, 2.02, -0.06],
          neck: [0, 1.84, -0.06],
          shoulderL: [-0.21, 1.78, -0.06],
          shoulderR: [0.21, 1.78, -0.06],
          elbowL: [-0.36, 1.60, 0.0],
          elbowR: [0.36, 1.60, 0.0],
          wristL: [-0.36, 1.94, 0],
          wristR: [0.36, 1.94, 0],
          hipL: [-0.11, 1.32, -0.04],
          hipR: [0.11, 1.32, -0.04],
          kneeL: [-0.11, 0.90, -0.02],
          kneeR: [0.11, 0.90, -0.02],
          ankleL: [-0.08, 0.56, -0.14],
          ankleR: [0.08, 0.56, -0.14],
          prop: "pullup_bar",
          activeMuscle: "back",
        },
      ];

    case "lat_pulldown":
      return [
        {
          head: [0, 1.24, -0.06],
          neck: [0, 1.06, -0.04],
          shoulderL: [-0.21, 1.00, -0.04],
          shoulderR: [0.21, 1.00, -0.04],
          elbowL: [-0.34, 1.32, 0.04],
          elbowR: [0.34, 1.32, 0.04],
          wristL: [-0.42, 1.64, 0.08],
          wristR: [0.42, 1.64, 0.08],
          hipL: [-0.11, 0.54, 0],
          hipR: [0.11, 0.54, 0],
          kneeL: [-0.14, 0.50, 0.36],
          kneeR: [0.14, 0.50, 0.36],
          ankleL: [-0.14, 0.08, 0.36],
          ankleR: [0.14, 0.08, 0.36],
          prop: "cable_high",
          machine: "lat_pulldown",
          cableAttachment: "bar",
          cableOrigin: [0, 2.08, 0.10],
          activeMuscle: "back",
        },
        {
          head: [0, 1.22, -0.12],
          neck: [0, 1.04, -0.09],
          shoulderL: [-0.21, 0.98, -0.08],
          shoulderR: [0.21, 0.98, -0.08],
          elbowL: [-0.36, 0.78, 0.0],
          elbowR: [0.36, 0.78, 0.0],
          wristL: [-0.42, 1.08, 0.10],
          wristR: [0.42, 1.08, 0.10],
          hipL: [-0.11, 0.54, 0],
          hipR: [0.11, 0.54, 0],
          kneeL: [-0.14, 0.50, 0.36],
          kneeR: [0.14, 0.50, 0.36],
          ankleL: [-0.14, 0.08, 0.36],
          ankleR: [0.14, 0.08, 0.36],
          prop: "cable_high",
          machine: "lat_pulldown",
          cableAttachment: "bar",
          cableOrigin: [0, 2.08, 0.10],
          activeMuscle: "back",
        },
      ];

    case "cable_row":
      return [
        {
          head: [0, 1.24, -0.22],
          neck: [0, 1.06, -0.20],
          shoulderL: [-0.21, 1.00, -0.18],
          shoulderR: [0.21, 1.00, -0.18],
          elbowL: [-0.24, 0.86, 0.12],
          elbowR: [0.24, 0.86, 0.12],
          wristL: [-0.08, 0.78, 0.42],
          wristR: [0.08, 0.78, 0.42],
          hipL: [-0.11, 0.54, -0.20],
          hipR: [0.11, 0.54, -0.20],
          kneeL: [-0.14, 0.50, 0.24],
          kneeR: [0.14, 0.50, 0.24],
          ankleL: [-0.14, 0.40, 0.62],
          ankleR: [0.14, 0.40, 0.62],
          prop: "cable_mid",
          machine: "cable_row",
          cableAttachment: "vhandle",
          cableOrigin: [0, 0.78, 1.15],
          activeMuscle: "back",
        },
        {
          head: [0, 1.24, -0.32],
          neck: [0, 1.06, -0.29],
          shoulderL: [-0.21, 1.00, -0.26],
          shoulderR: [0.21, 1.00, -0.26],
          elbowL: [-0.30, 0.80, -0.42],
          elbowR: [0.30, 0.80, -0.42],
          wristL: [-0.10, 0.75, -0.20],
          wristR: [0.10, 0.75, -0.20],
          hipL: [-0.11, 0.54, -0.20],
          hipR: [0.11, 0.54, -0.20],
          kneeL: [-0.14, 0.50, 0.24],
          kneeR: [0.14, 0.50, 0.24],
          ankleL: [-0.14, 0.40, 0.62],
          ankleR: [0.14, 0.40, 0.62],
          prop: "cable_mid",
          machine: "cable_row",
          cableAttachment: "vhandle",
          cableOrigin: [0, 0.78, 1.15],
          activeMuscle: "back",
        },
      ];

    case "shrug": {
      const s = baseStand("back", "dumbbells");
      return [
        s,
        {
          ...s,
          shoulderL: [-0.20, 1.48, 0],
          shoulderR: [0.20, 1.48, 0],
          elbowL: [-0.27, 1.20, 0.02],
          elbowR: [0.27, 1.20, 0.02],
          wristL: [-0.28, 0.93, 0.05],
          wristR: [0.28, 0.93, 0.05],
        },
      ];
    }

    case "deadlift":
    case "sumo_deadlift":
    case "rdl": {
      const isRdl = motionId === "rdl";
      const isSumo = motionId === "sumo_deadlift";
      const prop: PropKind = isRdl ? "dumbbells" : "barbell";
      const muscle: MuscleHighlight = isRdl ? "hamstrings" : "back";
      const standing = baseStand(muscle, prop);
      const stanceX = isSumo ? 0.30 : 0.14;
      return [
        {
          ...standing,
          kneeL: [-stanceX, 0.50, 0.02],
          kneeR: [stanceX, 0.50, 0.02],
          ankleL: [-stanceX, 0.08, 0],
          ankleR: [stanceX, 0.08, 0],
          wristL: [isSumo ? -0.18 : -0.24, 0.80, 0.14],
          wristR: [isSumo ? 0.18 : 0.24, 0.80, 0.14],
        },
        {
          head: [0, isRdl ? 1.08 : 1.00, isRdl ? 0.56 : 0.44],
          neck: [0, isRdl ? 1.00 : 0.92, isRdl ? 0.40 : 0.30],
          shoulderL: [-0.21, isRdl ? 0.98 : 0.88, isRdl ? 0.34 : 0.24],
          shoulderR: [0.21, isRdl ? 0.98 : 0.88, isRdl ? 0.34 : 0.24],
          elbowL: [-0.22, isRdl ? 0.66 : 0.56, isRdl ? 0.28 : 0.22],
          elbowR: [0.22, isRdl ? 0.66 : 0.56, isRdl ? 0.28 : 0.22],
          wristL: [isSumo ? -0.18 : -0.24, isRdl ? 0.38 : 0.24, isRdl ? 0.24 : 0.20],
          wristR: [isSumo ? 0.18 : 0.24, isRdl ? 0.38 : 0.24, isRdl ? 0.24 : 0.20],
          hipL: [-0.11, isRdl ? 0.84 : 0.68, -0.22],
          hipR: [0.11, isRdl ? 0.84 : 0.68, -0.22],
          kneeL: [-stanceX - (isSumo ? 0.04 : 0), isRdl ? 0.46 : 0.42, isRdl ? 0.02 : 0.14],
          kneeR: [stanceX + (isSumo ? 0.04 : 0), isRdl ? 0.46 : 0.42, isRdl ? 0.02 : 0.14],
          ankleL: [-stanceX, 0.08, 0],
          ankleR: [stanceX, 0.08, 0],
          prop,
          activeMuscle: muscle,
        },
      ];
    }

    case "back_extension":
      return [
        {
          head: [0, 1.24, 0.50],
          neck: [0, 1.11, 0.39],
          shoulderL: [-0.20, 1.07, 0.34],
          shoulderR: [0.20, 1.07, 0.34],
          elbowL: [-0.22, 0.83, 0.40],
          elbowR: [0.22, 0.83, 0.40],
          wristL: [-0.08, 1.01, 0.47],
          wristR: [0.08, 1.01, 0.47],
          hipL: [-0.11, 0.78, -0.04],
          hipR: [0.11, 0.78, -0.04],
          kneeL: [-0.12, 0.48, -0.22],
          kneeR: [0.12, 0.48, -0.22],
          ankleL: [-0.12, 0.22, -0.44],
          ankleR: [0.12, 0.22, -0.44],
          prop: "none",
          machine: "roman_chair",
          facingHint: [0, -0.72, 0.69],
          activeMuscle: "back",
        },
        {
          head: [0, 0.42, 0.50],
          neck: [0, 0.53, 0.41],
          shoulderL: [-0.20, 0.56, 0.38],
          shoulderR: [0.20, 0.56, 0.38],
          elbowL: [-0.22, 0.32, 0.42],
          elbowR: [0.22, 0.32, 0.42],
          wristL: [-0.08, 0.50, 0.48],
          wristR: [0.08, 0.50, 0.48],
          hipL: [-0.11, 0.78, -0.04],
          hipR: [0.11, 0.78, -0.04],
          kneeL: [-0.12, 0.48, -0.22],
          kneeR: [0.12, 0.48, -0.22],
          ankleL: [-0.12, 0.22, -0.44],
          ankleR: [0.12, 0.22, -0.44],
          prop: "none",
          machine: "roman_chair",
          facingHint: [0, -0.82, -0.57],
          activeMuscle: "back",
        },
      ];

    case "squat": {
      const s = baseStand("quads", "barbell");
      return [
        {
          ...s,
          elbowL: [-0.36, 1.24, -0.10],
          elbowR: [0.36, 1.24, -0.10],
          wristL: [-0.38, 1.44, -0.12],
          wristR: [0.38, 1.44, -0.12],
        },
        {
          head: [0, 1.24, 0.16],
          neck: [0, 1.06, 0.08],
          shoulderL: [-0.21, 1.00, 0.04],
          shoulderR: [0.21, 1.00, 0.04],
          elbowL: [-0.36, 0.88, -0.06],
          elbowR: [0.36, 0.88, -0.06],
          wristL: [-0.38, 1.06, -0.08],
          wristR: [0.38, 1.06, -0.08],
          hipL: [-0.12, 0.56, -0.26],
          hipR: [0.12, 0.56, -0.26],
          kneeL: [-0.24, 0.52, 0.24],
          kneeR: [0.24, 0.52, 0.24],
          ankleL: [-0.18, 0.08, 0.0],
          ankleR: [0.18, 0.08, 0.0],
          prop: "barbell",
          activeMuscle: "quads",
        },
      ];
    }

    case "lunge":
    case "knee_mobility": {
      const prop: PropKind = motionId === "lunge" ? "dumbbells" : "none";
      const s = baseStand("quads", prop);
      return [
        s,
        {
          head: [0, 1.38, 0.08],
          neck: [0, 1.20, 0.06],
          shoulderL: [-0.21, 1.14, 0.04],
          shoulderR: [0.21, 1.14, 0.04],
          elbowL: [-0.26, 0.88, 0.06],
          elbowR: [0.26, 0.88, 0.06],
          wristL: [-0.28, 0.62, 0.06],
          wristR: [0.28, 0.62, 0.06],
          hipL: [-0.11, 0.66, 0.0],
          hipR: [0.11, 0.66, 0.0],
          kneeL: [-0.14, 0.50, 0.42],
          kneeR: [0.14, 0.16, -0.16],
          ankleL: [-0.14, 0.08, 0.44],
          ankleR: [0.14, 0.08, -0.52],
          prop,
          activeMuscle: "quads",
        },
      ];
    }

    case "leg_press":
      return [
        {
          head: [0, 0.94, -0.50],
          neck: [0, 0.82, -0.38],
          shoulderL: [-0.21, 0.78, -0.32],
          shoulderR: [0.21, 0.78, -0.32],
          elbowL: [-0.24, 0.56, -0.16],
          elbowR: [0.24, 0.56, -0.16],
          wristL: [-0.24, 0.46, 0.04],
          wristR: [0.24, 0.46, 0.04],
          hipL: [-0.11, 0.48, 0.0],
          hipR: [0.11, 0.48, 0.0],
          kneeL: [-0.16, 0.80, 0.24],
          kneeR: [0.16, 0.80, 0.24],
          ankleL: [-0.16, 0.96, 0.54],
          ankleR: [0.16, 0.96, 0.54],
          prop: "none",
          machine: "leg_press",
          facingHint: [0, 0.73, 0.68],
          activeMuscle: "quads",
        },
        {
          head: [0, 0.94, -0.50],
          neck: [0, 0.82, -0.38],
          shoulderL: [-0.21, 0.78, -0.32],
          shoulderR: [0.21, 0.78, -0.32],
          elbowL: [-0.24, 0.56, -0.16],
          elbowR: [0.24, 0.56, -0.16],
          wristL: [-0.24, 0.46, 0.04],
          wristR: [0.24, 0.46, 0.04],
          hipL: [-0.11, 0.48, 0.0],
          hipR: [0.11, 0.48, 0.0],
          kneeL: [-0.16, 0.80, 0.40],
          kneeR: [0.16, 0.80, 0.40],
          ankleL: [-0.16, 1.18, 0.80],
          ankleR: [0.16, 1.18, 0.80],
          prop: "none",
          machine: "leg_press",
          facingHint: [0, 0.73, 0.68],
          activeMuscle: "quads",
        },
      ];

    case "leg_extension":
    case "leg_curl": {
      const isExt = motionId === "leg_extension";
      const muscle: MuscleHighlight = isExt ? "quads" : "hamstrings";
      return [
        {
          head: [0, 1.24, -0.22],
          neck: [0, 1.06, -0.20],
          shoulderL: [-0.21, 1.00, -0.18],
          shoulderR: [0.21, 1.00, -0.18],
          elbowL: [-0.24, 0.72, -0.10],
          elbowR: [0.24, 0.72, -0.10],
          wristL: [-0.22, 0.54, 0.08],
          wristR: [0.22, 0.54, 0.08],
          hipL: [-0.11, 0.54, -0.14],
          hipR: [0.11, 0.54, -0.14],
          kneeL: [-0.14, 0.54, 0.30],
          kneeR: [0.14, 0.54, 0.30],
          ankleL: [-0.14, isExt ? 0.14 : 0.54, isExt ? 0.32 : 0.70],
          ankleR: [0.14, isExt ? 0.14 : 0.54, isExt ? 0.32 : 0.70],
          prop: "none",
          machine: isExt ? "leg_extension" : "leg_curl",
          activeMuscle: muscle,
        },
        {
          head: [0, 1.24, -0.22],
          neck: [0, 1.06, -0.20],
          shoulderL: [-0.21, 1.00, -0.18],
          shoulderR: [0.21, 1.00, -0.18],
          elbowL: [-0.24, 0.72, -0.10],
          elbowR: [0.24, 0.72, -0.10],
          wristL: [-0.22, 0.54, 0.08],
          wristR: [0.22, 0.54, 0.08],
          hipL: [-0.11, 0.54, -0.14],
          hipR: [0.11, 0.54, -0.14],
          kneeL: [-0.14, 0.54, 0.30],
          kneeR: [0.14, 0.54, 0.30],
          ankleL: [-0.14, isExt ? 0.56 : 0.14, isExt ? 0.72 : 0.28],
          ankleR: [0.14, isExt ? 0.56 : 0.14, isExt ? 0.72 : 0.28],
          prop: "none",
          machine: isExt ? "leg_extension" : "leg_curl",
          activeMuscle: muscle,
        },
      ];
    }

    case "hip_thrust":
    case "glute_bridge": {
      const isThrust = motionId === "hip_thrust";
      const shY = isThrust ? 0.56 : 0.16;
      return [
        {
          head: [0, isThrust ? 0.68 : 0.16, -0.58],
          neck: [0, isThrust ? 0.61 : 0.14, -0.44],
          shoulderL: [-0.21, shY, -0.36],
          shoulderR: [0.21, shY, -0.36],
          elbowL: [-0.27, isThrust ? 0.45 : 0.12, -0.14],
          elbowR: [0.27, isThrust ? 0.45 : 0.12, -0.14],
          wristL: [-0.24, 0.22, 0.02],
          wristR: [0.24, 0.22, 0.02],
          hipL: [-0.11, 0.16, 0.02],
          hipR: [0.11, 0.16, 0.02],
          kneeL: [-0.18, 0.46, 0.36],
          kneeR: [0.18, 0.46, 0.36],
          ankleL: [-0.18, 0.07, 0.48],
          ankleR: [0.18, 0.07, 0.48],
          prop: isThrust ? "barbell" : "none",
          bench: isThrust ? "hip_thrust" : undefined,
          facingHint: [0, 0.9, 0.44],
          activeMuscle: "glutes",
        },
        {
          head: [0, isThrust ? 0.66 : 0.16, -0.58],
          neck: [0, isThrust ? 0.59 : 0.14, -0.44],
          shoulderL: [-0.21, shY, -0.36],
          shoulderR: [0.21, shY, -0.36],
          elbowL: [-0.27, isThrust ? 0.52 : 0.26, -0.12],
          elbowR: [0.27, isThrust ? 0.52 : 0.26, -0.12],
          wristL: [-0.24, 0.52, 0.08],
          wristR: [0.24, 0.52, 0.08],
          hipL: [-0.11, 0.52, 0.10],
          hipR: [0.11, 0.52, 0.10],
          kneeL: [-0.18, 0.48, 0.48],
          kneeR: [0.18, 0.48, 0.48],
          ankleL: [-0.18, 0.07, 0.50],
          ankleR: [0.18, 0.07, 0.50],
          prop: isThrust ? "barbell" : "none",
          bench: isThrust ? "hip_thrust" : undefined,
          facingHint: [0, 0.9, 0.44],
          activeMuscle: "glutes",
        },
      ];
    }

    case "calf_raise": {
      const s = baseStand("calves", "none");
      return [
        s,
        {
          ...s,
          head: [0, 1.77, 0],
          neck: [0, 1.57, 0],
          shoulderL: [-0.21, 1.50, 0],
          shoulderR: [0.21, 1.50, 0],
          elbowL: [-0.27, 1.22, 0.02],
          elbowR: [0.27, 1.22, 0.02],
          wristL: [-0.28, 0.95, 0.05],
          wristR: [0.28, 0.95, 0.05],
          hipL: [-0.11, 1.05, 0],
          hipR: [0.11, 1.05, 0],
          kneeL: [-0.12, 0.61, 0.02],
          kneeR: [0.12, 0.61, 0.02],
          ankleL: [-0.12, 0.19, 0.03],
          ankleR: [0.12, 0.19, 0.03],
        },
      ];
    }

    case "crunch":
      return [
        {
          head: [0, 0.18, -0.58],
          neck: [0, 0.15, -0.44],
          shoulderL: [-0.21, 0.15, -0.34],
          shoulderR: [0.21, 0.15, -0.34],
          elbowL: [-0.36, 0.24, -0.48],
          elbowR: [0.36, 0.24, -0.48],
          wristL: [-0.18, 0.20, -0.58],
          wristR: [0.18, 0.20, -0.58],
          hipL: [-0.11, 0.14, 0.10],
          hipR: [0.11, 0.14, 0.10],
          kneeL: [-0.16, 0.44, 0.42],
          kneeR: [0.16, 0.44, 0.42],
          ankleL: [-0.16, 0.07, 0.62],
          ankleR: [0.16, 0.07, 0.62],
          prop: "none",
          facingHint: [0, 1, 0],
          activeMuscle: "core",
        },
        {
          head: [0, 0.56, -0.28],
          neck: [0, 0.42, -0.20],
          shoulderL: [-0.21, 0.36, -0.14],
          shoulderR: [0.21, 0.36, -0.14],
          elbowL: [-0.34, 0.52, -0.06],
          elbowR: [0.34, 0.52, -0.06],
          wristL: [-0.18, 0.58, -0.22],
          wristR: [0.18, 0.58, -0.22],
          hipL: [-0.11, 0.14, 0.10],
          hipR: [0.11, 0.14, 0.10],
          kneeL: [-0.16, 0.44, 0.42],
          kneeR: [0.16, 0.44, 0.42],
          ankleL: [-0.16, 0.07, 0.62],
          ankleR: [0.16, 0.07, 0.62],
          prop: "none",
          facingHint: [0, 0.72, 0.69],
          activeMuscle: "core",
        },
      ];

    case "leg_raise":
      return [
        {
          head: [0, 0.16, -0.62],
          neck: [0, 0.14, -0.46],
          shoulderL: [-0.21, 0.14, -0.38],
          shoulderR: [0.21, 0.14, -0.38],
          elbowL: [-0.27, 0.10, -0.16],
          elbowR: [0.27, 0.10, -0.16],
          wristL: [-0.26, 0.06, 0.08],
          wristR: [0.26, 0.06, 0.08],
          hipL: [-0.11, 0.13, 0.06],
          hipR: [0.11, 0.13, 0.06],
          kneeL: [-0.12, 0.16, 0.48],
          kneeR: [0.12, 0.16, 0.48],
          ankleL: [-0.12, 0.16, 0.86],
          ankleR: [0.12, 0.16, 0.86],
          prop: "none",
          facingHint: [0, 1, 0],
          activeMuscle: "core",
        },
        {
          head: [0, 0.16, -0.62],
          neck: [0, 0.14, -0.46],
          shoulderL: [-0.21, 0.14, -0.38],
          shoulderR: [0.21, 0.14, -0.38],
          elbowL: [-0.27, 0.10, -0.16],
          elbowR: [0.27, 0.10, -0.16],
          wristL: [-0.26, 0.06, 0.08],
          wristR: [0.26, 0.06, 0.08],
          hipL: [-0.11, 0.13, 0.06],
          hipR: [0.11, 0.13, 0.06],
          kneeL: [-0.12, 0.56, 0.14],
          kneeR: [0.12, 0.56, 0.14],
          ankleL: [-0.12, 0.96, 0.12],
          ankleR: [0.12, 0.96, 0.12],
          prop: "none",
          facingHint: [0, 1, 0],
          activeMuscle: "core",
        },
      ];

    case "plank": {
      const p: Pose3D = {
        head: [0, 0.36, 0.72],
        neck: [0, 0.31, 0.56],
        shoulderL: [-0.20, 0.30, 0.48],
        shoulderR: [0.20, 0.30, 0.48],
        elbowL: [-0.22, 0.06, 0.48],
        elbowR: [0.22, 0.06, 0.48],
        wristL: [-0.16, 0.05, 0.72],
        wristR: [0.16, 0.05, 0.72],
        hipL: [-0.10, 0.28, -0.02],
        hipR: [0.10, 0.28, -0.02],
        kneeL: [-0.11, 0.18, -0.44],
        kneeR: [0.11, 0.18, -0.44],
        ankleL: [-0.11, 0.08, -0.82],
        ankleR: [0.11, 0.08, -0.82],
        prop: "none",
        facingHint: [0, -1, 0],
        activeMuscle: "core",
      };
      return [p, { ...p, hipL: [-0.10, 0.32, -0.02], hipR: [0.10, 0.32, -0.02] }];
    }

    case "russian_twist":
      return [
        {
          head: [-0.08, 0.74, -0.26],
          neck: [-0.04, 0.58, -0.20],
          shoulderL: [-0.22, 0.54, -0.08],
          shoulderR: [0.16, 0.54, -0.26],
          elbowL: [-0.30, 0.38, 0.08],
          elbowR: [-0.02, 0.38, 0.02],
          wristL: [-0.26, 0.28, 0.20],
          wristR: [-0.14, 0.28, 0.24],
          hipL: [-0.11, 0.15, 0.02],
          hipR: [0.11, 0.15, 0.02],
          kneeL: [-0.14, 0.42, 0.36],
          kneeR: [0.14, 0.42, 0.36],
          ankleL: [-0.10, 0.20, 0.62],
          ankleR: [0.10, 0.20, 0.62],
          prop: "kettlebell",
          activeMuscle: "core",
        },
        {
          head: [0.08, 0.74, -0.26],
          neck: [0.04, 0.58, -0.20],
          shoulderL: [-0.16, 0.54, -0.26],
          shoulderR: [0.22, 0.54, -0.08],
          elbowL: [0.02, 0.38, 0.02],
          elbowR: [0.30, 0.38, 0.08],
          wristL: [0.14, 0.28, 0.24],
          wristR: [0.26, 0.28, 0.20],
          hipL: [-0.11, 0.15, 0.02],
          hipR: [0.11, 0.15, 0.02],
          kneeL: [-0.14, 0.42, 0.36],
          kneeR: [0.14, 0.42, 0.36],
          ankleL: [-0.10, 0.20, 0.62],
          ankleR: [0.10, 0.20, 0.62],
          prop: "kettlebell",
          activeMuscle: "core",
        },
      ];

    case "kettlebell_swing":
      return [
        {
          head: [0, 1.24, 0.44],
          neck: [0, 1.12, 0.30],
          shoulderL: [-0.21, 1.06, 0.24],
          shoulderR: [0.21, 1.06, 0.24],
          elbowL: [-0.14, 0.80, 0.08],
          elbowR: [0.14, 0.80, 0.08],
          wristL: [-0.06, 0.58, -0.08],
          wristR: [0.06, 0.58, -0.08],
          hipL: [-0.11, 0.86, -0.20],
          hipR: [0.11, 0.86, -0.20],
          kneeL: [-0.16, 0.48, 0.06],
          kneeR: [0.16, 0.48, 0.06],
          ankleL: [-0.16, 0.08, 0],
          ankleR: [0.16, 0.08, 0],
          prop: "kettlebell",
          activeMuscle: "glutes",
        },
        {
          ...baseStand("glutes", "kettlebell"),
          elbowL: [-0.14, 1.32, 0.26],
          elbowR: [0.14, 1.32, 0.26],
          wristL: [-0.06, 1.28, 0.54],
          wristR: [0.06, 1.28, 0.54],
        },
      ];

    case "band_pull_apart":
    case "shoulder_mobility": {
      const s = baseStand("shoulders", "band");
      if (motionId === "shoulder_mobility") {
        return [
          {
            ...s,
            elbowL: [-0.38, 1.20, 0.16],
            elbowR: [0.38, 1.20, 0.16],
            wristL: [-0.46, 0.94, 0.26],
            wristR: [0.46, 0.94, 0.26],
          },
          {
            ...s,
            elbowL: [-0.40, 1.66, -0.04],
            elbowR: [0.40, 1.66, -0.04],
            wristL: [-0.52, 1.88, -0.10],
            wristR: [0.52, 1.88, -0.10],
          },
        ];
      }
      return [
        {
          ...s,
          elbowL: [-0.24, 1.36, 0.26],
          elbowR: [0.24, 1.36, 0.26],
          wristL: [-0.26, 1.36, 0.54],
          wristR: [0.26, 1.36, 0.54],
        },
        {
          ...s,
          elbowL: [-0.48, 1.36, 0.04],
          elbowR: [0.48, 1.36, 0.04],
          wristL: [-0.72, 1.36, 0.10],
          wristR: [0.72, 1.36, 0.10],
        },
      ];
    }

    case "cat_cow":
      return [
        {
          head: [0, 0.64, 0.56],
          neck: [0, 0.54, 0.42],
          shoulderL: [-0.19, 0.50, 0.34],
          shoulderR: [0.19, 0.50, 0.34],
          elbowL: [-0.20, 0.28, 0.36],
          elbowR: [0.20, 0.28, 0.36],
          wristL: [-0.20, 0.04, 0.36],
          wristR: [0.20, 0.04, 0.36],
          hipL: [-0.12, 0.44, -0.22],
          hipR: [0.12, 0.44, -0.22],
          kneeL: [-0.14, 0.07, -0.22],
          kneeR: [0.14, 0.07, -0.22],
          ankleL: [-0.14, 0.07, -0.58],
          ankleR: [0.14, 0.07, -0.58],
          prop: "none",
          facingHint: [0, -1, 0],
          activeMuscle: "back",
        },
        {
          head: [0, 0.36, 0.52],
          neck: [0, 0.52, 0.40],
          shoulderL: [-0.19, 0.56, 0.34],
          shoulderR: [0.19, 0.56, 0.34],
          elbowL: [-0.20, 0.28, 0.36],
          elbowR: [0.20, 0.28, 0.36],
          wristL: [-0.20, 0.04, 0.36],
          wristR: [0.20, 0.04, 0.36],
          hipL: [-0.12, 0.58, -0.22],
          hipR: [0.12, 0.58, -0.22],
          kneeL: [-0.14, 0.07, -0.22],
          kneeR: [0.14, 0.07, -0.22],
          ankleL: [-0.14, 0.07, -0.58],
          ankleR: [0.14, 0.07, -0.58],
          prop: "none",
          facingHint: [0, -1, 0],
          activeMuscle: "core",
        },
      ];

    case "wrist_mobility":
      return [
        {
          head: [0, 0.56, 0.56],
          neck: [0, 0.50, 0.42],
          shoulderL: [-0.19, 0.48, 0.32],
          shoulderR: [0.19, 0.48, 0.32],
          elbowL: [-0.20, 0.26, 0.34],
          elbowR: [0.20, 0.26, 0.34],
          wristL: [-0.20, 0.04, 0.36],
          wristR: [0.20, 0.04, 0.36],
          hipL: [-0.12, 0.48, -0.22],
          hipR: [0.12, 0.48, -0.22],
          kneeL: [-0.14, 0.07, -0.22],
          kneeR: [0.14, 0.07, -0.22],
          ankleL: [-0.14, 0.07, -0.58],
          ankleR: [0.14, 0.07, -0.58],
          prop: "none",
          facingHint: [0, -1, 0],
          activeMuscle: "forearms",
        },
        {
          head: [0, 0.56, 0.72],
          neck: [0, 0.50, 0.58],
          shoulderL: [-0.19, 0.48, 0.48],
          shoulderR: [0.19, 0.48, 0.48],
          elbowL: [-0.20, 0.26, 0.44],
          elbowR: [0.20, 0.26, 0.44],
          wristL: [-0.20, 0.04, 0.36],
          wristR: [0.20, 0.04, 0.36],
          hipL: [-0.12, 0.48, -0.06],
          hipR: [0.12, 0.48, -0.06],
          kneeL: [-0.14, 0.07, -0.22],
          kneeR: [0.14, 0.07, -0.22],
          ankleL: [-0.14, 0.07, -0.58],
          ankleR: [0.14, 0.07, -0.58],
          prop: "none",
          facingHint: [0, -1, 0],
          activeMuscle: "forearms",
        },
      ];

    case "neck_mobility": {
      const s = baseStand("shoulders", "none");
      return [
        { ...s, head: [-0.08, 1.64, 0.0] },
        { ...s, head: [0.08, 1.64, 0.0] },
      ];
    }

    case "hip_opener":
      return [
        {
          head: [0, 0.88, -0.10],
          neck: [0, 0.68, -0.10],
          shoulderL: [-0.21, 0.62, -0.10],
          shoulderR: [0.21, 0.62, -0.10],
          elbowL: [-0.28, 0.38, -0.18],
          elbowR: [0.28, 0.38, -0.18],
          wristL: [-0.32, 0.08, -0.28],
          wristR: [0.32, 0.08, -0.28],
          hipL: [-0.12, 0.14, 0.0],
          hipR: [0.12, 0.14, 0.0],
          kneeL: [-0.38, 0.18, 0.32],
          kneeR: [0.24, 0.12, 0.36],
          ankleL: [-0.22, 0.08, 0.56],
          ankleR: [0.46, 0.08, 0.22],
          prop: "none",
          activeMuscle: "glutes",
        },
        {
          head: [0, 0.88, -0.10],
          neck: [0, 0.68, -0.10],
          shoulderL: [-0.21, 0.62, -0.10],
          shoulderR: [0.21, 0.62, -0.10],
          elbowL: [-0.28, 0.38, -0.18],
          elbowR: [0.28, 0.38, -0.18],
          wristL: [-0.32, 0.08, -0.28],
          wristR: [0.32, 0.08, -0.28],
          hipL: [-0.12, 0.14, 0.0],
          hipR: [0.12, 0.14, 0.0],
          kneeL: [-0.24, 0.12, 0.36],
          kneeR: [0.38, 0.18, 0.32],
          ankleL: [-0.46, 0.08, 0.22],
          ankleR: [0.22, 0.08, 0.56],
          prop: "none",
          activeMuscle: "glutes",
        },
      ];

    case "ankle_mobility":
      return [
        {
          head: [0, 1.18, 0.02],
          neck: [0, 0.98, 0.02],
          shoulderL: [-0.20, 0.92, 0.02],
          shoulderR: [0.20, 0.92, 0.02],
          elbowL: [-0.24, 0.68, 0.16],
          elbowR: [0.24, 0.68, 0.16],
          wristL: [-0.16, 0.50, 0.34],
          wristR: [0.16, 0.50, 0.34],
          hipL: [-0.11, 0.48, 0.0],
          hipR: [0.11, 0.48, 0.0],
          kneeL: [-0.14, 0.48, 0.36],
          kneeR: [0.14, 0.08, -0.02],
          ankleL: [-0.14, 0.08, 0.36],
          ankleR: [0.14, 0.08, -0.38],
          prop: "none",
          activeMuscle: "calves",
        },
        {
          head: [0, 1.14, 0.18],
          neck: [0, 0.94, 0.16],
          shoulderL: [-0.20, 0.88, 0.16],
          shoulderR: [0.20, 0.88, 0.16],
          elbowL: [-0.24, 0.64, 0.30],
          elbowR: [0.24, 0.64, 0.30],
          wristL: [-0.16, 0.46, 0.48],
          wristR: [0.16, 0.46, 0.48],
          hipL: [-0.11, 0.46, 0.12],
          hipR: [0.11, 0.46, 0.12],
          kneeL: [-0.14, 0.42, 0.56],
          kneeR: [0.14, 0.08, -0.02],
          ankleL: [-0.14, 0.08, 0.36],
          ankleR: [0.14, 0.08, -0.38],
          prop: "none",
          activeMuscle: "calves",
        },
      ];

    case "pec_deck_fly": {
      const base: Pose3D = {
        head: [0, 1.24, -0.06],
        neck: [0, 1.06, -0.06],
        shoulderL: [-0.21, 1.00, -0.06],
        shoulderR: [0.21, 1.00, -0.06],
        elbowL: [-0.42, 0.97, -0.12],
        elbowR: [0.42, 0.97, -0.12],
        wristL: [-0.57, 1.06, 0.12],
        wristR: [0.57, 1.06, 0.12],
        hipL: [-0.11, 0.54, 0.0],
        hipR: [0.11, 0.54, 0.0],
        kneeL: [-0.14, 0.50, 0.36],
        kneeR: [0.14, 0.50, 0.36],
        ankleL: [-0.14, 0.08, 0.38],
        ankleR: [0.14, 0.08, 0.38],
        prop: "none",
        machine: "pec_deck",
        activeMuscle: "chest",
      };
      return [
        base,
        {
          ...base,
          elbowL: [-0.26, 0.98, 0.24],
          elbowR: [0.26, 0.98, 0.24],
          wristL: [-0.14, 1.04, 0.46],
          wristR: [0.14, 1.04, 0.46],
        },
      ];
    }

    case "reverse_pec_deck": {
      const base: Pose3D = {
        head: [0, 1.24, -0.06],
        neck: [0, 1.06, -0.06],
        shoulderL: [-0.21, 1.00, -0.06],
        shoulderR: [0.21, 1.00, -0.06],
        elbowL: [-0.26, 1.00, 0.24],
        elbowR: [0.26, 1.00, 0.24],
        wristL: [-0.14, 1.04, 0.46],
        wristR: [0.14, 1.04, 0.46],
        hipL: [-0.11, 0.54, 0.0],
        hipR: [0.11, 0.54, 0.0],
        kneeL: [-0.14, 0.50, 0.36],
        kneeR: [0.14, 0.50, 0.36],
        ankleL: [-0.14, 0.08, 0.38],
        ankleR: [0.14, 0.08, 0.38],
        prop: "none",
        machine: "pec_deck",
        activeMuscle: "shoulders",
      };
      return [
        base,
        {
          ...base,
          elbowL: [-0.41, 0.97, -0.14],
          elbowR: [0.41, 0.97, -0.14],
          wristL: [-0.58, 1.04, 0.06],
          wristR: [0.58, 1.04, 0.06],
        },
      ];
    }

    case "machine_chest_press": {
      const base: Pose3D = {
        head: [0, 1.24, -0.10],
        neck: [0, 1.06, -0.08],
        shoulderL: [-0.21, 1.00, -0.08],
        shoulderR: [0.21, 1.00, -0.08],
        elbowL: [-0.36, 0.90, -0.06],
        elbowR: [0.36, 0.90, -0.06],
        wristL: [-0.30, 0.94, 0.14],
        wristR: [0.30, 0.94, 0.14],
        hipL: [-0.11, 0.54, 0.0],
        hipR: [0.11, 0.54, 0.0],
        kneeL: [-0.16, 0.50, 0.36],
        kneeR: [0.16, 0.50, 0.36],
        ankleL: [-0.16, 0.08, 0.40],
        ankleR: [0.16, 0.08, 0.40],
        prop: "none",
        machine: "chest_press_machine",
        activeMuscle: "chest",
      };
      return [
        base,
        {
          ...base,
          elbowL: [-0.26, 0.94, 0.22],
          elbowR: [0.26, 0.94, 0.22],
          wristL: [-0.24, 0.96, 0.46],
          wristR: [0.24, 0.96, 0.46],
        },
      ];
    }

    case "machine_shoulder_press": {
      const base: Pose3D = {
        head: [0, 1.24, -0.10],
        neck: [0, 1.06, -0.08],
        shoulderL: [-0.21, 1.00, -0.08],
        shoulderR: [0.21, 1.00, -0.08],
        elbowL: [-0.36, 0.94, 0.04],
        elbowR: [0.36, 0.94, 0.04],
        wristL: [-0.30, 1.16, 0.08],
        wristR: [0.30, 1.16, 0.08],
        hipL: [-0.11, 0.54, 0.0],
        hipR: [0.11, 0.54, 0.0],
        kneeL: [-0.16, 0.50, 0.36],
        kneeR: [0.16, 0.50, 0.36],
        ankleL: [-0.16, 0.08, 0.40],
        ankleR: [0.16, 0.08, 0.40],
        prop: "none",
        machine: "chest_press_machine",
        activeMuscle: "shoulders",
      };
      return [
        base,
        {
          ...base,
          elbowL: [-0.26, 1.32, 0.04],
          elbowR: [0.26, 1.32, 0.04],
          wristL: [-0.24, 1.58, 0.06],
          wristR: [0.24, 1.58, 0.06],
        },
      ];
    }

    case "smith_squat": {
      const s = baseStand("quads", "none");
      return [
        {
          ...s,
          elbowL: [-0.36, 1.24, -0.06],
          elbowR: [0.36, 1.24, -0.06],
          wristL: [-0.38, 1.44, 0.0],
          wristR: [0.38, 1.44, 0.0],
          machine: "smith_machine",
        },
        {
          head: [0, 1.24, 0.14],
          neck: [0, 1.06, 0.06],
          shoulderL: [-0.21, 1.00, 0.02],
          shoulderR: [0.21, 1.00, 0.02],
          elbowL: [-0.36, 0.88, -0.02],
          elbowR: [0.36, 0.88, -0.02],
          wristL: [-0.38, 1.06, 0.0],
          wristR: [0.38, 1.06, 0.0],
          hipL: [-0.12, 0.56, -0.22],
          hipR: [0.12, 0.56, -0.22],
          kneeL: [-0.22, 0.52, 0.24],
          kneeR: [0.22, 0.52, 0.24],
          ankleL: [-0.18, 0.08, 0.08],
          ankleR: [0.18, 0.08, 0.08],
          prop: "none",
          machine: "smith_machine",
          activeMuscle: "quads",
        },
      ];
    }

    case "smith_incline_press": {
      const base: Pose3D = {
        head: [0, 0.98, -0.34],
        neck: [0, 0.87, -0.22],
        shoulderL: [-0.21, 0.83, -0.14],
        shoulderR: [0.21, 0.83, -0.14],
        elbowL: [-0.28, 1.09, -0.04],
        elbowR: [0.28, 1.09, -0.04],
        wristL: [-0.32, 1.33, 0.0],
        wristR: [0.32, 1.33, 0.0],
        hipL: [-0.11, 0.56, 0.20],
        hipR: [0.11, 0.56, 0.20],
        kneeL: [-0.20, 0.48, 0.54],
        kneeR: [0.20, 0.48, 0.54],
        ankleL: [-0.22, 0.08, 0.58],
        ankleR: [0.22, 0.08, 0.58],
        prop: "none",
        machine: "smith_machine",
        facingHint: [0, 0.65, 0.76],
        activeMuscle: "chest",
      };
      return [
        base,
        {
          ...base,
          elbowL: [-0.40, 0.76, -0.06],
          elbowR: [0.40, 0.76, -0.06],
          wristL: [-0.34, 0.97, 0.0],
          wristR: [0.34, 0.97, 0.0],
        },
      ];
    }

    case "seated_calf_raise": {
      const base: Pose3D = {
        head: [0, 1.24, -0.16],
        neck: [0, 1.06, -0.16],
        shoulderL: [-0.20, 1.00, -0.16],
        shoulderR: [0.20, 1.00, -0.16],
        elbowL: [-0.24, 0.78, -0.02],
        elbowR: [0.24, 0.78, -0.02],
        wristL: [-0.22, 0.62, 0.22],
        wristR: [0.22, 0.62, 0.22],
        hipL: [-0.11, 0.54, -0.18],
        hipR: [0.11, 0.54, -0.18],
        kneeL: [-0.13, 0.48, 0.26],
        kneeR: [0.13, 0.48, 0.26],
        ankleL: [-0.13, 0.08, 0.30],
        ankleR: [0.13, 0.08, 0.30],
        prop: "none",
        machine: "seated_calf_machine",
        activeMuscle: "calves",
      };
      return [
        base,
        {
          ...base,
          kneeL: [-0.13, 0.60, 0.26],
          kneeR: [0.13, 0.60, 0.26],
          ankleL: [-0.13, 0.20, 0.30],
          ankleR: [0.13, 0.20, 0.30],
        },
      ];
    }

    case "hip_abduction":
    case "hip_adduction": {
      const isAbd = motionId === "hip_abduction";
      const narrow: Pose3D = {
        head: [0, 1.24, -0.08],
        neck: [0, 1.06, -0.08],
        shoulderL: [-0.20, 1.00, -0.08],
        shoulderR: [0.20, 1.00, -0.08],
        elbowL: [-0.24, 0.74, -0.02],
        elbowR: [0.24, 0.74, -0.02],
        wristL: [-0.24, 0.55, 0.12],
        wristR: [0.24, 0.55, 0.12],
        hipL: [-0.11, 0.54, -0.04],
        hipR: [0.11, 0.54, -0.04],
        kneeL: [-0.12, 0.50, 0.34],
        kneeR: [0.12, 0.50, 0.34],
        ankleL: [-0.12, 0.12, 0.40],
        ankleR: [0.12, 0.12, 0.40],
        prop: "none",
        machine: "hip_abductor_machine",
        activeMuscle: isAbd ? "glutes" : "quads",
      };
      const wide: Pose3D = {
        ...narrow,
        kneeL: [-0.36, 0.50, 0.28],
        kneeR: [0.36, 0.50, 0.28],
        ankleL: [-0.34, 0.12, 0.34],
        ankleR: [0.34, 0.12, 0.34],
      };
      return isAbd ? [narrow, wide] : [wide, narrow];
    }

    case "decline_press":
      return [
        {
          head: [0, 0.48, -0.58],
          neck: [0, 0.52, -0.42],
          shoulderL: [-0.21, 0.54, -0.34],
          shoulderR: [0.21, 0.54, -0.34],
          elbowL: [-0.26, 0.84, -0.26],
          elbowR: [0.26, 0.84, -0.26],
          wristL: [-0.28, 1.10, -0.24],
          wristR: [0.28, 1.10, -0.24],
          hipL: [-0.11, 0.65, 0.12],
          hipR: [0.11, 0.65, 0.12],
          kneeL: [-0.18, 0.70, 0.50],
          kneeR: [0.18, 0.70, 0.50],
          ankleL: [-0.18, 0.36, 0.62],
          ankleR: [0.18, 0.36, 0.62],
          prop: "barbell",
          bench: "decline",
          facingHint: [0, 0.96, -0.26],
          activeMuscle: "chest",
        },
        {
          head: [0, 0.48, -0.58],
          neck: [0, 0.52, -0.42],
          shoulderL: [-0.21, 0.54, -0.34],
          shoulderR: [0.21, 0.54, -0.34],
          elbowL: [-0.39, 0.50, -0.18],
          elbowR: [0.39, 0.50, -0.18],
          wristL: [-0.31, 0.72, -0.22],
          wristR: [0.31, 0.72, -0.22],
          hipL: [-0.11, 0.65, 0.12],
          hipR: [0.11, 0.65, 0.12],
          kneeL: [-0.18, 0.70, 0.50],
          kneeR: [0.18, 0.70, 0.50],
          ankleL: [-0.18, 0.36, 0.62],
          ankleR: [0.18, 0.36, 0.62],
          prop: "barbell",
          bench: "decline",
          facingHint: [0, 0.96, -0.26],
          activeMuscle: "chest",
        },
      ];

    case "incline_barbell_press":
      return [
        {
          head: [0, 0.99, -0.44],
          neck: [0, 0.87, -0.32],
          shoulderL: [-0.21, 0.83, -0.24],
          shoulderR: [0.21, 0.83, -0.24],
          elbowL: [-0.28, 1.09, -0.16],
          elbowR: [0.28, 1.09, -0.16],
          wristL: [-0.30, 1.33, -0.14],
          wristR: [0.30, 1.33, -0.14],
          hipL: [-0.11, 0.56, 0.12],
          hipR: [0.11, 0.56, 0.12],
          kneeL: [-0.20, 0.48, 0.50],
          kneeR: [0.20, 0.48, 0.50],
          ankleL: [-0.22, 0.08, 0.56],
          ankleR: [0.22, 0.08, 0.56],
          prop: "barbell",
          bench: "incline",
          machine: "bench_rack",
          facingHint: [0, 0.65, 0.76],
          activeMuscle: "chest",
        },
        {
          head: [0, 0.99, -0.44],
          neck: [0, 0.87, -0.32],
          shoulderL: [-0.21, 0.83, -0.24],
          shoulderR: [0.21, 0.83, -0.24],
          elbowL: [-0.40, 0.75, -0.16],
          elbowR: [0.40, 0.75, -0.16],
          wristL: [-0.32, 0.97, -0.14],
          wristR: [0.32, 0.97, -0.14],
          hipL: [-0.11, 0.56, 0.12],
          hipR: [0.11, 0.56, 0.12],
          kneeL: [-0.20, 0.48, 0.50],
          kneeR: [0.20, 0.48, 0.50],
          ankleL: [-0.22, 0.08, 0.56],
          ankleR: [0.22, 0.08, 0.56],
          prop: "barbell",
          bench: "incline",
          machine: "bench_rack",
          facingHint: [0, 0.65, 0.76],
          activeMuscle: "chest",
        },
      ];

    case "close_grip_bench":
      return [
        {
          head: [0, 0.62, -0.58],
          neck: [0, 0.59, -0.42],
          shoulderL: [-0.21, 0.59, -0.34],
          shoulderR: [0.21, 0.59, -0.34],
          elbowL: [-0.20, 0.87, -0.28],
          elbowR: [0.20, 0.87, -0.28],
          wristL: [-0.16, 1.13, -0.28],
          wristR: [0.16, 1.13, -0.28],
          hipL: [-0.11, 0.58, 0.12],
          hipR: [0.11, 0.58, 0.12],
          kneeL: [-0.20, 0.50, 0.50],
          kneeR: [0.20, 0.50, 0.50],
          ankleL: [-0.22, 0.08, 0.56],
          ankleR: [0.22, 0.08, 0.56],
          prop: "barbell",
          bench: "flat",
          machine: "bench_rack",
          facingHint: [0, 1, 0],
          activeMuscle: "triceps",
        },
        {
          head: [0, 0.62, -0.58],
          neck: [0, 0.59, -0.42],
          shoulderL: [-0.21, 0.59, -0.34],
          shoulderR: [0.21, 0.59, -0.34],
          elbowL: [-0.25, 0.54, -0.18],
          elbowR: [0.25, 0.54, -0.18],
          wristL: [-0.16, 0.74, -0.22],
          wristR: [0.16, 0.74, -0.22],
          hipL: [-0.11, 0.58, 0.12],
          hipR: [0.11, 0.58, 0.12],
          kneeL: [-0.20, 0.50, 0.50],
          kneeR: [0.20, 0.50, 0.50],
          ankleL: [-0.22, 0.08, 0.56],
          ankleR: [0.22, 0.08, 0.56],
          prop: "barbell",
          bench: "flat",
          machine: "bench_rack",
          facingHint: [0, 1, 0],
          activeMuscle: "triceps",
        },
      ];

    case "diamond_pushup":
      return [
        {
          head: [0, 0.57, 0.72],
          neck: [0, 0.50, 0.56],
          shoulderL: [-0.20, 0.48, 0.48],
          shoulderR: [0.20, 0.48, 0.48],
          elbowL: [-0.20, 0.28, 0.44],
          elbowR: [0.20, 0.28, 0.44],
          wristL: [-0.07, 0.04, 0.46],
          wristR: [0.07, 0.04, 0.46],
          hipL: [-0.10, 0.34, -0.02],
          hipR: [0.10, 0.34, -0.02],
          kneeL: [-0.11, 0.20, -0.44],
          kneeR: [0.11, 0.20, -0.44],
          ankleL: [-0.11, 0.08, -0.82],
          ankleR: [0.11, 0.08, -0.82],
          prop: "none",
          facingHint: [0, -1, 0],
          activeMuscle: "triceps",
        },
        {
          head: [0, 0.24, 0.75],
          neck: [0, 0.19, 0.59],
          shoulderL: [-0.20, 0.19, 0.51],
          shoulderR: [0.20, 0.19, 0.51],
          elbowL: [-0.28, 0.24, 0.26],
          elbowR: [0.28, 0.24, 0.26],
          wristL: [-0.07, 0.04, 0.46],
          wristR: [0.07, 0.04, 0.46],
          hipL: [-0.10, 0.15, -0.01],
          hipR: [0.10, 0.15, -0.01],
          kneeL: [-0.11, 0.11, -0.44],
          kneeR: [0.11, 0.11, -0.44],
          ankleL: [-0.11, 0.08, -0.82],
          ankleR: [0.11, 0.08, -0.82],
          prop: "none",
          facingHint: [0, -1, 0],
          activeMuscle: "triceps",
        },
      ];

    case "chin_up":
      return [
        {
          head: [0, 1.56, 0],
          neck: [0, 1.38, 0],
          shoulderL: [-0.21, 1.32, 0],
          shoulderR: [0.21, 1.32, 0],
          elbowL: [-0.22, 1.62, 0.02],
          elbowR: [0.22, 1.62, 0.02],
          wristL: [-0.22, 1.94, 0],
          wristR: [0.22, 1.94, 0],
          hipL: [-0.11, 0.88, 0],
          hipR: [0.11, 0.88, 0],
          kneeL: [-0.11, 0.48, -0.02],
          kneeR: [0.11, 0.48, -0.02],
          ankleL: [-0.08, 0.14, -0.10],
          ankleR: [0.08, 0.14, -0.10],
          prop: "pullup_bar",
          activeMuscle: "biceps",
        },
        {
          head: [0, 2.02, -0.06],
          neck: [0, 1.84, -0.06],
          shoulderL: [-0.21, 1.78, -0.06],
          shoulderR: [0.21, 1.78, -0.06],
          elbowL: [-0.24, 1.60, 0.08],
          elbowR: [0.24, 1.60, 0.08],
          wristL: [-0.22, 1.94, 0],
          wristR: [0.22, 1.94, 0],
          hipL: [-0.11, 1.32, -0.04],
          hipR: [0.11, 1.32, -0.04],
          kneeL: [-0.11, 0.90, -0.02],
          kneeR: [0.11, 0.90, -0.02],
          ankleL: [-0.08, 0.56, -0.14],
          ankleR: [0.08, 0.56, -0.14],
          prop: "pullup_bar",
          activeMuscle: "biceps",
        },
      ];

    case "straight_arm_pulldown":
      return [
        {
          head: [0, 1.48, 0.24],
          neck: [0, 1.30, 0.16],
          shoulderL: [-0.21, 1.24, 0.12],
          shoulderR: [0.21, 1.24, 0.12],
          elbowL: [-0.24, 1.36, 0.36],
          elbowR: [0.24, 1.36, 0.36],
          wristL: [-0.24, 1.46, 0.58],
          wristR: [0.24, 1.46, 0.58],
          hipL: [-0.11, 0.92, -0.08],
          hipR: [0.11, 0.92, -0.08],
          kneeL: [-0.12, 0.50, 0.02],
          kneeR: [0.12, 0.50, 0.02],
          ankleL: [-0.12, 0.08, 0],
          ankleR: [0.12, 0.08, 0],
          prop: "cable_high",
          machine: "cable_tower",
          cableAttachment: "bar",
          cableOrigin: [0, 1.98, 0.88],
          activeMuscle: "back",
        },
        {
          head: [0, 1.48, 0.24],
          neck: [0, 1.30, 0.16],
          shoulderL: [-0.21, 1.24, 0.12],
          shoulderR: [0.21, 1.24, 0.12],
          elbowL: [-0.24, 0.98, 0.14],
          elbowR: [0.24, 0.98, 0.14],
          wristL: [-0.24, 0.74, 0.16],
          wristR: [0.24, 0.74, 0.16],
          hipL: [-0.11, 0.92, -0.08],
          hipR: [0.11, 0.92, -0.08],
          kneeL: [-0.12, 0.50, 0.02],
          kneeR: [0.12, 0.50, 0.02],
          ankleL: [-0.12, 0.08, 0],
          ankleR: [0.12, 0.08, 0],
          prop: "cable_high",
          machine: "cable_tower",
          cableAttachment: "bar",
          cableOrigin: [0, 1.98, 0.88],
          activeMuscle: "back",
        },
      ];

    case "single_arm_row":
      return [
        {
          head: [0, 1.02, 0.54],
          neck: [0, 0.92, 0.40],
          shoulderL: [-0.18, 0.88, 0.32],
          shoulderR: [0.20, 0.88, 0.32],
          elbowL: [-0.14, 0.72, 0.16],
          elbowR: [0.24, 0.62, 0.34],
          wristL: [-0.10, 0.53, 0.34],
          wristR: [0.24, 0.37, 0.36],
          hipL: [-0.11, 0.84, -0.18],
          hipR: [0.11, 0.84, -0.18],
          kneeL: [-0.11, 0.52, -0.26],
          kneeR: [0.22, 0.46, -0.06],
          ankleL: [-0.11, 0.50, -0.62],
          ankleR: [0.24, 0.08, -0.16],
          prop: "dumbbells",
          bench: "flat",
          facingHint: [0, -1, 0],
          activeMuscle: "back",
        },
        {
          head: [0, 1.02, 0.54],
          neck: [0, 0.92, 0.40],
          shoulderL: [-0.18, 0.88, 0.32],
          shoulderR: [0.20, 0.88, 0.32],
          elbowL: [-0.14, 0.72, 0.16],
          elbowR: [0.26, 0.98, 0.06],
          wristL: [-0.10, 0.53, 0.34],
          wristR: [0.24, 0.76, 0.08],
          hipL: [-0.11, 0.84, -0.18],
          hipR: [0.11, 0.84, -0.18],
          kneeL: [-0.11, 0.52, -0.26],
          kneeR: [0.22, 0.46, -0.06],
          ankleL: [-0.11, 0.50, -0.62],
          ankleR: [0.24, 0.08, -0.16],
          prop: "dumbbells",
          bench: "flat",
          facingHint: [0, -1, 0],
          activeMuscle: "back",
        },
      ];

    case "tbar_row":
      return [
        {
          head: [0, 1.24, 0.48],
          neck: [0, 1.15, 0.34],
          shoulderL: [-0.21, 1.10, 0.28],
          shoulderR: [0.21, 1.10, 0.28],
          elbowL: [-0.20, 0.80, 0.30],
          elbowR: [0.20, 0.80, 0.30],
          wristL: [-0.08, 0.56, 0.32],
          wristR: [0.08, 0.56, 0.32],
          hipL: [-0.11, 0.88, -0.14],
          hipR: [0.11, 0.88, -0.14],
          kneeL: [-0.14, 0.48, -0.02],
          kneeR: [0.14, 0.48, -0.02],
          ankleL: [-0.14, 0.08, 0],
          ankleR: [0.14, 0.08, 0],
          prop: "barbell",
          activeMuscle: "back",
        },
        {
          head: [0, 1.24, 0.48],
          neck: [0, 1.15, 0.34],
          shoulderL: [-0.21, 1.10, 0.28],
          shoulderR: [0.21, 1.10, 0.28],
          elbowL: [-0.26, 1.12, 0.04],
          elbowR: [0.26, 1.12, 0.04],
          wristL: [-0.08, 0.88, 0.14],
          wristR: [0.08, 0.88, 0.14],
          hipL: [-0.11, 0.88, -0.14],
          hipR: [0.11, 0.88, -0.14],
          kneeL: [-0.14, 0.48, -0.02],
          kneeR: [0.14, 0.48, -0.02],
          ankleL: [-0.14, 0.08, 0],
          ankleR: [0.14, 0.08, 0],
          prop: "barbell",
          activeMuscle: "back",
        },
      ];

    case "arnold_press": {
      const base: Pose3D = {
        head: [0, 1.26, -0.10],
        neck: [0, 1.08, -0.10],
        shoulderL: [-0.21, 1.02, -0.10],
        shoulderR: [0.21, 1.02, -0.10],
        elbowL: [-0.22, 0.96, 0.14],
        elbowR: [0.22, 0.96, 0.14],
        wristL: [-0.14, 1.18, 0.22],
        wristR: [0.14, 1.18, 0.22],
        hipL: [-0.11, 0.54, -0.12],
        hipR: [0.11, 0.54, -0.12],
        kneeL: [-0.16, 0.50, 0.28],
        kneeR: [0.16, 0.50, 0.28],
        ankleL: [-0.16, 0.08, 0.30],
        ankleR: [0.16, 0.08, 0.30],
        prop: "dumbbells",
        bench: "seat",
        activeMuscle: "shoulders",
      };
      return [
        base,
        {
          ...base,
          elbowL: [-0.28, 1.32, 0.0],
          elbowR: [0.28, 1.32, 0.0],
          wristL: [-0.24, 1.62, 0.0],
          wristR: [0.24, 1.62, 0.0],
        },
      ];
    }

    case "cable_lateral_raise": {
      const s = baseStand("shoulders", "cable_low");
      return [
        {
          ...s,
          elbowL: [-0.26, 1.11, 0.02],
          wristL: [-0.26, 0.84, 0.05],
          elbowR: [0.16, 1.12, 0.08],
          wristR: [-0.04, 0.92, 0.16],
          machine: "cable_tower",
          cableAttachment: "bar",
          cableOrigin: [0, 0.30, 0.90],
        },
        {
          ...s,
          elbowL: [-0.26, 1.11, 0.02],
          wristL: [-0.26, 0.84, 0.05],
          elbowR: [0.46, 1.38, 0.10],
          wristR: [0.72, 1.38, 0.12],
          machine: "cable_tower",
          cableAttachment: "bar",
          cableOrigin: [0, 0.30, 0.90],
        },
      ];
    }

    case "cable_crunch":
      return [
        {
          head: [0, 1.14, 0.10],
          neck: [0, 0.98, 0.04],
          shoulderL: [-0.20, 0.92, 0.0],
          shoulderR: [0.20, 0.92, 0.0],
          elbowL: [-0.18, 1.12, 0.18],
          elbowR: [0.18, 1.12, 0.18],
          wristL: [-0.12, 1.28, 0.14],
          wristR: [0.12, 1.28, 0.14],
          hipL: [-0.12, 0.56, -0.06],
          hipR: [0.12, 0.56, -0.06],
          kneeL: [-0.14, 0.07, -0.08],
          kneeR: [0.14, 0.07, -0.08],
          ankleL: [-0.14, 0.07, -0.46],
          ankleR: [0.14, 0.07, -0.46],
          prop: "cable_high",
          machine: "cable_tower",
          cableAttachment: "rope",
          cableOrigin: [0, 1.98, 0.72],
          activeMuscle: "core",
        },
        {
          head: [0, 0.66, 0.38],
          neck: [0, 0.68, 0.24],
          shoulderL: [-0.20, 0.66, 0.20],
          shoulderR: [0.20, 0.66, 0.20],
          elbowL: [-0.18, 0.52, 0.32],
          elbowR: [0.18, 0.52, 0.32],
          wristL: [-0.12, 0.72, 0.36],
          wristR: [0.12, 0.72, 0.36],
          hipL: [-0.12, 0.54, -0.10],
          hipR: [0.12, 0.54, -0.10],
          kneeL: [-0.14, 0.07, -0.08],
          kneeR: [0.14, 0.07, -0.08],
          ankleL: [-0.14, 0.07, -0.46],
          ankleR: [0.14, 0.07, -0.46],
          prop: "cable_high",
          machine: "cable_tower",
          cableAttachment: "rope",
          cableOrigin: [0, 1.98, 0.72],
          activeMuscle: "core",
        },
      ];

    case "hanging_knee_raise":
      return [
        {
          head: [0, 1.56, 0],
          neck: [0, 1.38, 0],
          shoulderL: [-0.21, 1.32, 0],
          shoulderR: [0.21, 1.32, 0],
          elbowL: [-0.28, 1.62, 0],
          elbowR: [0.28, 1.62, 0],
          wristL: [-0.32, 1.94, 0],
          wristR: [0.32, 1.94, 0],
          hipL: [-0.11, 0.88, 0],
          hipR: [0.11, 0.88, 0],
          kneeL: [-0.11, 0.48, 0.02],
          kneeR: [0.11, 0.48, 0.02],
          ankleL: [-0.11, 0.14, -0.04],
          ankleR: [0.11, 0.14, -0.04],
          prop: "pullup_bar",
          activeMuscle: "core",
        },
        {
          head: [0, 1.56, -0.04],
          neck: [0, 1.38, -0.02],
          shoulderL: [-0.21, 1.32, -0.02],
          shoulderR: [0.21, 1.32, -0.02],
          elbowL: [-0.28, 1.62, 0],
          elbowR: [0.28, 1.62, 0],
          wristL: [-0.32, 1.94, 0],
          wristR: [0.32, 1.94, 0],
          hipL: [-0.11, 0.90, 0.04],
          hipR: [0.11, 0.90, 0.04],
          kneeL: [-0.12, 1.06, 0.36],
          kneeR: [0.12, 1.06, 0.36],
          ankleL: [-0.12, 0.72, 0.40],
          ankleR: [0.12, 0.72, 0.40],
          prop: "pullup_bar",
          activeMuscle: "core",
        },
      ];

    case "side_plank": {
      const p: Pose3D = {
        head: [0, 0.50, 0.64],
        neck: [0, 0.44, 0.50],
        shoulderL: [0, 0.58, 0.42],
        shoulderR: [0, 0.28, 0.42],
        elbowL: [-0.04, 0.78, 0.38],
        elbowR: [0, 0.06, 0.42],
        wristL: [-0.02, 0.98, 0.38],
        wristR: [0.22, 0.05, 0.44],
        hipL: [0, 0.40, -0.04],
        hipR: [0, 0.22, -0.04],
        kneeL: [0, 0.28, -0.44],
        kneeR: [0, 0.14, -0.44],
        ankleL: [0, 0.18, -0.82],
        ankleR: [0, 0.08, -0.82],
        prop: "none",
        facingHint: [1, 0, 0],
        activeMuscle: "core",
      };
      return [p, { ...p, hipL: [0, 0.43, -0.04], hipR: [0, 0.25, -0.04] }];
    }

    case "bulgarian_split_squat":
      return [
        {
          head: [0, 1.64, 0.12],
          neck: [0, 1.44, 0.12],
          shoulderL: [-0.21, 1.38, 0.12],
          shoulderR: [0.21, 1.38, 0.12],
          elbowL: [-0.26, 1.12, 0.12],
          elbowR: [0.26, 1.12, 0.12],
          wristL: [-0.28, 0.86, 0.12],
          wristR: [0.28, 0.86, 0.12],
          hipL: [-0.11, 0.92, 0.10],
          hipR: [0.11, 0.92, 0.10],
          kneeL: [-0.14, 0.50, 0.26],
          kneeR: [0.14, 0.56, -0.18],
          ankleL: [-0.14, 0.08, 0.28],
          ankleR: [0.14, 0.51, -0.42],
          prop: "dumbbells",
          bench: "hip_thrust",
          activeMuscle: "quads",
        },
        {
          head: [0, 1.32, 0.14],
          neck: [0, 1.14, 0.12],
          shoulderL: [-0.21, 1.08, 0.10],
          shoulderR: [0.21, 1.08, 0.10],
          elbowL: [-0.26, 0.82, 0.10],
          elbowR: [0.26, 0.82, 0.10],
          wristL: [-0.28, 0.56, 0.10],
          wristR: [0.28, 0.56, 0.10],
          hipL: [-0.11, 0.62, 0.04],
          hipR: [0.11, 0.62, 0.04],
          kneeL: [-0.14, 0.50, 0.34],
          kneeR: [0.14, 0.20, -0.14],
          ankleL: [-0.14, 0.08, 0.32],
          ankleR: [0.14, 0.51, -0.42],
          prop: "dumbbells",
          bench: "hip_thrust",
          activeMuscle: "quads",
        },
      ];

    case "front_squat": {
      const s = baseStand("quads", "barbell");
      return [
        {
          ...s,
          elbowL: [-0.24, 1.32, 0.28],
          elbowR: [0.24, 1.32, 0.28],
          wristL: [-0.26, 1.44, 0.10],
          wristR: [0.26, 1.44, 0.10],
        },
        {
          head: [0, 1.24, 0.10],
          neck: [0, 1.06, 0.04],
          shoulderL: [-0.21, 1.00, 0.02],
          shoulderR: [0.21, 1.00, 0.02],
          elbowL: [-0.24, 0.94, 0.28],
          elbowR: [0.24, 0.94, 0.28],
          wristL: [-0.26, 1.06, 0.10],
          wristR: [0.26, 1.06, 0.10],
          hipL: [-0.12, 0.56, -0.22],
          hipR: [0.12, 0.56, -0.22],
          kneeL: [-0.24, 0.52, 0.26],
          kneeR: [0.24, 0.52, 0.26],
          ankleL: [-0.18, 0.08, 0.0],
          ankleR: [0.18, 0.08, 0.0],
          prop: "barbell",
          activeMuscle: "quads",
        },
      ];
    }

    case "good_morning": {
      const s = baseStand("hamstrings", "barbell");
      return [
        {
          ...s,
          elbowL: [-0.36, 1.24, -0.10],
          elbowR: [0.36, 1.24, -0.10],
          wristL: [-0.38, 1.44, -0.12],
          wristR: [0.38, 1.44, -0.12],
        },
        {
          head: [0, 1.12, 0.52],
          neck: [0, 1.04, 0.36],
          shoulderL: [-0.21, 1.02, 0.30],
          shoulderR: [0.21, 1.02, 0.30],
          elbowL: [-0.36, 0.90, 0.16],
          elbowR: [0.36, 0.90, 0.16],
          wristL: [-0.38, 1.10, 0.16],
          wristR: [0.38, 1.10, 0.16],
          hipL: [-0.11, 0.88, -0.20],
          hipR: [0.11, 0.88, -0.20],
          kneeL: [-0.12, 0.48, -0.02],
          kneeR: [0.12, 0.48, -0.02],
          ankleL: [-0.12, 0.08, 0],
          ankleR: [0.12, 0.08, 0],
          prop: "barbell",
          activeMuscle: "hamstrings",
        },
      ];
    }

    case "mountain_climber":
      return [
        {
          head: [0, 0.56, 0.72],
          neck: [0, 0.49, 0.56],
          shoulderL: [-0.20, 0.47, 0.48],
          shoulderR: [0.20, 0.47, 0.48],
          elbowL: [-0.22, 0.26, 0.46],
          elbowR: [0.22, 0.26, 0.46],
          wristL: [-0.24, 0.04, 0.46],
          wristR: [0.24, 0.04, 0.46],
          hipL: [-0.10, 0.34, -0.02],
          hipR: [0.10, 0.34, -0.02],
          kneeL: [-0.12, 0.22, 0.24],
          kneeR: [0.12, 0.18, -0.44],
          ankleL: [-0.12, 0.10, -0.10],
          ankleR: [0.12, 0.08, -0.82],
          prop: "none",
          facingHint: [0, -1, 0],
          activeMuscle: "core",
        },
        {
          head: [0, 0.56, 0.72],
          neck: [0, 0.49, 0.56],
          shoulderL: [-0.20, 0.47, 0.48],
          shoulderR: [0.20, 0.47, 0.48],
          elbowL: [-0.22, 0.26, 0.46],
          elbowR: [0.22, 0.26, 0.46],
          wristL: [-0.24, 0.04, 0.46],
          wristR: [0.24, 0.04, 0.46],
          hipL: [-0.10, 0.34, -0.02],
          hipR: [0.10, 0.34, -0.02],
          kneeL: [-0.12, 0.18, -0.44],
          kneeR: [0.12, 0.22, 0.24],
          ankleL: [-0.12, 0.08, -0.82],
          ankleR: [0.12, 0.10, -0.10],
          prop: "none",
          facingHint: [0, -1, 0],
          activeMuscle: "core",
        },
      ];

    case "barbell_shrug": {
      const s = baseStand("back", "barbell");
      return [
        {
          ...s,
          wristL: [-0.24, 0.84, 0.14],
          wristR: [0.24, 0.84, 0.14],
        },
        {
          ...s,
          shoulderL: [-0.20, 1.48, 0],
          shoulderR: [0.20, 1.48, 0],
          elbowL: [-0.25, 1.20, 0.06],
          elbowR: [0.25, 1.20, 0.06],
          wristL: [-0.24, 0.93, 0.14],
          wristR: [0.24, 0.93, 0.14],
        },
      ];
    }

    case "db_tricep_kickback":
      return [
        {
          head: [0, 1.20, 0.52],
          neck: [0, 1.12, 0.36],
          shoulderL: [-0.21, 1.08, 0.30],
          shoulderR: [0.21, 1.08, 0.30],
          elbowL: [-0.24, 1.04, 0.04],
          elbowR: [0.24, 1.04, 0.04],
          wristL: [-0.24, 0.78, 0.14],
          wristR: [0.24, 0.78, 0.14],
          hipL: [-0.11, 0.86, -0.18],
          hipR: [0.11, 0.86, -0.18],
          kneeL: [-0.12, 0.48, -0.02],
          kneeR: [0.12, 0.48, -0.02],
          ankleL: [-0.12, 0.08, 0],
          ankleR: [0.12, 0.08, 0],
          prop: "dumbbells",
          activeMuscle: "triceps",
        },
        {
          head: [0, 1.20, 0.52],
          neck: [0, 1.12, 0.36],
          shoulderL: [-0.21, 1.08, 0.30],
          shoulderR: [0.21, 1.08, 0.30],
          elbowL: [-0.24, 1.04, 0.04],
          elbowR: [0.24, 1.04, 0.04],
          wristL: [-0.24, 1.04, -0.22],
          wristR: [0.24, 1.04, -0.22],
          hipL: [-0.11, 0.86, -0.18],
          hipR: [0.11, 0.86, -0.18],
          kneeL: [-0.12, 0.48, -0.02],
          kneeR: [0.12, 0.48, -0.02],
          ankleL: [-0.12, 0.08, 0],
          ankleR: [0.12, 0.08, 0],
          prop: "dumbbells",
          activeMuscle: "triceps",
        },
      ];

    case "reverse_wrist_curl": {
      const s = baseStand("forearms", "dumbbells");
      return [
        {
          ...s,
          hipL: [-0.11, 0.56, -0.14],
          hipR: [0.11, 0.56, -0.14],
          kneeL: [-0.14, 0.50, 0.28],
          kneeR: [0.14, 0.50, 0.28],
          ankleL: [-0.14, 0.08, 0.30],
          ankleR: [0.14, 0.08, 0.30],
          shoulderL: [-0.20, 0.96, 0.02],
          shoulderR: [0.20, 0.96, 0.02],
          neck: [0, 1.04, 0.04],
          head: [0, 1.22, 0.08],
          elbowL: [-0.18, 0.66, 0.14],
          elbowR: [0.18, 0.66, 0.14],
          wristL: [-0.16, 0.56, 0.38],
          wristR: [0.16, 0.56, 0.38],
          bench: "seat",
        },
        {
          ...s,
          hipL: [-0.11, 0.56, -0.14],
          hipR: [0.11, 0.56, -0.14],
          kneeL: [-0.14, 0.50, 0.28],
          kneeR: [0.14, 0.50, 0.28],
          ankleL: [-0.14, 0.08, 0.30],
          ankleR: [0.14, 0.08, 0.30],
          shoulderL: [-0.20, 0.96, 0.02],
          shoulderR: [0.20, 0.96, 0.02],
          neck: [0, 1.04, 0.04],
          head: [0, 1.22, 0.08],
          elbowL: [-0.18, 0.66, 0.14],
          elbowR: [0.18, 0.66, 0.14],
          wristL: [-0.16, 0.72, 0.36],
          wristR: [0.16, 0.72, 0.36],
          bench: "seat",
        },
      ];
    }

    case "dead_bug":
      return [
        {
          head: [0, 0.16, -0.60],
          neck: [0, 0.14, -0.44],
          shoulderL: [-0.21, 0.14, -0.36],
          shoulderR: [0.21, 0.14, -0.36],
          elbowL: [-0.22, 0.42, -0.36],
          elbowR: [0.22, 0.42, -0.36],
          wristL: [-0.22, 0.68, -0.36],
          wristR: [0.22, 0.68, -0.36],
          hipL: [-0.11, 0.13, 0.08],
          hipR: [0.11, 0.13, 0.08],
          kneeL: [-0.14, 0.52, 0.10],
          kneeR: [0.14, 0.52, 0.10],
          ankleL: [-0.14, 0.52, 0.44],
          ankleR: [0.14, 0.52, 0.44],
          prop: "none",
          facingHint: [0, 1, 0],
          activeMuscle: "core",
        },
        {
          head: [0, 0.16, -0.60],
          neck: [0, 0.14, -0.44],
          shoulderL: [-0.21, 0.14, -0.36],
          shoulderR: [0.21, 0.14, -0.36],
          elbowL: [-0.22, 0.24, -0.64],
          elbowR: [0.22, 0.42, -0.36],
          wristL: [-0.22, 0.18, -0.88],
          wristR: [0.22, 0.68, -0.36],
          hipL: [-0.11, 0.13, 0.08],
          hipR: [0.11, 0.13, 0.08],
          kneeL: [-0.14, 0.52, 0.10],
          kneeR: [0.14, 0.16, 0.48],
          ankleL: [-0.14, 0.52, 0.44],
          ankleR: [0.14, 0.12, 0.86],
          prop: "none",
          facingHint: [0, 1, 0],
          activeMuscle: "core",
        },
      ];

    case "cable_overhead_tricep": {
      const s = baseStand("triceps", "cable_high");
      return [
        {
          ...s,
          head: [0, 1.60, 0.14],
          neck: [0, 1.42, 0.10],
          shoulderL: [-0.21, 1.36, 0.08],
          shoulderR: [0.21, 1.36, 0.08],
          elbowL: [-0.16, 1.56, 0.18],
          elbowR: [0.16, 1.56, 0.18],
          wristL: [-0.10, 1.46, -0.06],
          wristR: [0.10, 1.46, -0.06],
          machine: "cable_tower",
          cableAttachment: "rope",
          cableOrigin: [0, 1.88, -0.78],
        },
        {
          ...s,
          head: [0, 1.60, 0.14],
          neck: [0, 1.42, 0.10],
          shoulderL: [-0.21, 1.36, 0.08],
          shoulderR: [0.21, 1.36, 0.08],
          elbowL: [-0.16, 1.56, 0.18],
          elbowR: [0.16, 1.56, 0.18],
          wristL: [-0.16, 1.58, 0.48],
          wristR: [0.16, 1.58, 0.48],
          machine: "cable_tower",
          cableAttachment: "rope",
          cableOrigin: [0, 1.88, -0.78],
        },
      ];
    }

    default:
      return [baseStand("chest"), baseStand("chest")];
  }
}
