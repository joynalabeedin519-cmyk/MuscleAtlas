import React from "react";
import { TargetId } from "../types";

interface MuscleIconProps {
  id: TargetId;
  active?: boolean;
  className?: string;
}

type Zone =
  | "neck"
  | "traps"
  | "chest_upper"
  | "chest_mid"
  | "chest_lower"
  | "serratus"
  | "shoulder"
  | "biceps"
  | "triceps"
  | "forearm"
  | "abs_upper"
  | "abs_mid"
  | "abs_lower"
  | "obliques"
  | "lats"
  | "lower_back"
  | "glutes"
  | "hip"
  | "quads"
  | "hamstrings"
  | "calf"
  | "shin"
  | "joint_neck"
  | "joint_shoulder"
  | "joint_elbow"
  | "joint_wrist"
  | "joint_thoracic"
  | "joint_lumbar"
  | "joint_hip"
  | "joint_knee"
  | "joint_ankle";

function getZone(id: TargetId): { zone: Zone; isJoint: boolean } {
  switch (id) {
    case "neck_joint":
      return { zone: "joint_neck", isJoint: true };
    case "shoulder_joint":
      return { zone: "joint_shoulder", isJoint: true };
    case "elbow_joint":
      return { zone: "joint_elbow", isJoint: true };
    case "wrist_joint":
      return { zone: "joint_wrist", isJoint: true };
    case "thoracic_joint":
      return { zone: "joint_thoracic", isJoint: true };
    case "lumbar_joint":
      return { zone: "joint_lumbar", isJoint: true };
    case "hip_joint":
      return { zone: "joint_hip", isJoint: true };
    case "knee_joint":
      return { zone: "joint_knee", isJoint: true };
    case "ankle_joint":
      return { zone: "joint_ankle", isJoint: true };
    case "sternocleidomastoid":
      return { zone: "neck", isJoint: false };
    case "traps":
    case "upper_traps":
      return { zone: "traps", isJoint: false };
    case "mid_traps":
    case "lower_traps":
    case "rhomboids":
    case "supraspinatus":
    case "infraspinatus":
    case "teres_minor":
      return { zone: "lats", isJoint: false };
    case "chest":
    case "mid_chest":
      return { zone: "chest_mid", isJoint: false };
    case "upper_chest":
      return { zone: "chest_upper", isJoint: false };
    case "lower_chest":
      return { zone: "chest_lower", isJoint: false };
    case "serratus_anterior":
      return { zone: "serratus", isJoint: false };
    case "shoulders":
    case "anterior_delt":
    case "lateral_delt":
    case "posterior_delt":
      return { zone: "shoulder", isJoint: false };
    case "biceps":
    case "biceps_long":
    case "biceps_short":
    case "brachialis":
      return { zone: "biceps", isJoint: false };
    case "triceps":
    case "triceps_long":
    case "triceps_lateral":
    case "triceps_medial":
    case "anconeus":
      return { zone: "triceps", isJoint: false };
    case "forearms":
    case "brachioradialis":
    case "wrist_flexors":
    case "wrist_extensors":
      return { zone: "forearm", isJoint: false };
    case "abs":
    case "upper_abs":
      return { zone: "abs_upper", isJoint: false };
    case "mid_abs":
      return { zone: "abs_mid", isJoint: false };
    case "lower_abs":
    case "transverse_abs":
      return { zone: "abs_lower", isJoint: false };
    case "obliques":
    case "obliques_adv":
      return { zone: "obliques", isJoint: false };
    case "lats":
    case "lats_adv":
    case "teres_major":
      return { zone: "lats", isJoint: false };
    case "lower_back":
    case "erector_spinae":
      return { zone: "lower_back", isJoint: false };
    case "glutes":
    case "glute_max":
    case "glute_med":
      return { zone: "glutes", isJoint: false };
    case "hip_flexors":
    case "tfl":
    case "abductors":
      return { zone: "hip", isJoint: false };
    case "quads":
    case "rectus_femoris":
    case "vastus_lateralis":
    case "vastus_medialis":
    case "adductors":
      return { zone: "quads", isJoint: false };
    case "hamstrings":
    case "hamstrings_outer":
    case "hamstrings_inner":
      return { zone: "hamstrings", isJoint: false };
    case "calves":
    case "gastrocnemius":
    case "soleus":
      return { zone: "calf", isJoint: false };
    case "tibialis_anterior":
      return { zone: "shin", isJoint: false };
    default:
      return { zone: "chest_mid", isJoint: false };
  }
}

/**
 * High-contrast mini anatomical body icon sized to remain crystal clear
 * on small mobile screens as well as desktop cards.
 */
export const MuscleIcon: React.FC<MuscleIconProps> = ({
  id,
  active = false,
  className = "w-7 h-7",
}) => {
  const { zone, isJoint } = getZone(id);
  const hl = active ? "#1F160A" : isJoint ? "#9BB6D3" : "#D6B485";
  const body = active ? "rgba(31,22,10,0.34)" : "#68707e";

  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      {/* Bold high-contrast body silhouette */}
      <circle cx="14" cy="4.2" r="2.6" fill={body} />
      <path
        d="M9.6 8.2C9.6 7.4 10.2 6.9 11 6.9H17C17.8 6.9 18.4 7.4 18.4 8.2L17.9 16.5C17.9 17.2 17.3 17.7 16.6 17.7H11.4C10.7 17.7 10.1 17.2 10.1 16.5L9.6 8.2Z"
        fill={body}
      />
      <line x1="8.2" y1="8.8" x2="5.4" y2="16.4" stroke={body} strokeWidth="2.8" strokeLinecap="round" />
      <line x1="19.8" y1="8.8" x2="22.6" y2="16.4" stroke={body} strokeWidth="2.8" strokeLinecap="round" />
      <line x1="11.6" y1="17.8" x2="10.4" y2="25.6" stroke={body} strokeWidth="3.2" strokeLinecap="round" />
      <line x1="16.4" y1="17.8" x2="17.6" y2="25.6" stroke={body} strokeWidth="3.2" strokeLinecap="round" />

      {/* Vivid highlighted anatomical zone */}
      {zone === "neck" && <rect x="12.1" y="5.7" width="3.8" height="2.6" rx="1.1" fill={hl} />}
      {zone === "traps" && <path d="M9.2 8.4L14 6.2L18.8 8.4L16.2 9.8H11.8L9.2 8.4Z" fill={hl} />}
      {zone === "chest_upper" && <rect x="10" y="8" width="8" height="2.5" rx="1.2" fill={hl} />}
      {zone === "chest_mid" && <rect x="9.6" y="8.8" width="8.8" height="3.2" rx="1.4" fill={hl} />}
      {zone === "chest_lower" && <rect x="10" y="10.8" width="8" height="2.4" rx="1.1" fill={hl} />}
      {zone === "serratus" && (
        <>
          <circle cx="10.2" cy="12.4" r="1.65" fill={hl} />
          <circle cx="17.8" cy="12.4" r="1.65" fill={hl} />
        </>
      )}
      {zone === "shoulder" && (
        <>
          <circle cx="8.4" cy="9.2" r="2.5" fill={hl} />
          <circle cx="19.6" cy="9.2" r="2.5" fill={hl} />
        </>
      )}
      {zone === "biceps" && (
        <>
          <ellipse cx="7.0" cy="12.0" rx="1.9" ry="2.5" fill={hl} />
          <ellipse cx="21.0" cy="12.0" rx="1.9" ry="2.5" fill={hl} />
        </>
      )}
      {zone === "triceps" && (
        <>
          <ellipse cx="6.8" cy="12.2" rx="1.9" ry="2.6" fill={hl} />
          <ellipse cx="21.2" cy="12.2" rx="1.9" ry="2.6" fill={hl} />
        </>
      )}
      {zone === "forearm" && (
        <>
          <ellipse cx="5.7" cy="15.2" rx="1.7" ry="2.4" fill={hl} />
          <ellipse cx="22.3" cy="15.2" rx="1.7" ry="2.4" fill={hl} />
        </>
      )}
      {zone === "abs_upper" && <rect x="11.6" y="11.4" width="4.8" height="2.3" rx="0.9" fill={hl} />}
      {zone === "abs_mid" && <rect x="11.6" y="13.4" width="4.8" height="2.2" rx="0.9" fill={hl} />}
      {zone === "abs_lower" && <rect x="11.8" y="15.2" width="4.4" height="2.4" rx="0.9" fill={hl} />}
      {zone === "obliques" && (
        <>
          <rect x="9.6" y="12.2" width="2.2" height="4.4" rx="1.0" fill={hl} />
          <rect x="16.2" y="12.2" width="2.2" height="4.4" rx="1.0" fill={hl} />
        </>
      )}
      {zone === "lats" && (
        <>
          <path d="M9.6 9.6L13.3 10.6V14.8L10.3 14.0L9.6 9.6Z" fill={hl} />
          <path d="M18.4 9.6L14.7 10.6V14.8L17.7 14.0L18.4 9.6Z" fill={hl} />
        </>
      )}
      {zone === "lower_back" && <rect x="10.8" y="13.8" width="6.4" height="3.2" rx="1.2" fill={hl} />}
      {zone === "glutes" && (
        <>
          <circle cx="11.8" cy="17.0" r="2.35" fill={hl} />
          <circle cx="16.2" cy="17.0" r="2.35" fill={hl} />
        </>
      )}
      {zone === "hip" && (
        <>
          <circle cx="10.5" cy="16.6" r="2.1" fill={hl} />
          <circle cx="17.5" cy="16.6" r="2.1" fill={hl} />
        </>
      )}
      {zone === "quads" && (
        <>
          <ellipse cx="11.3" cy="20.1" rx="2.0" ry="3.0" fill={hl} />
          <ellipse cx="16.7" cy="20.1" rx="2.0" ry="3.0" fill={hl} />
        </>
      )}
      {zone === "hamstrings" && (
        <>
          <ellipse cx="11.3" cy="20.2" rx="2.0" ry="3.0" fill={hl} />
          <ellipse cx="16.7" cy="20.2" rx="2.0" ry="3.0" fill={hl} />
        </>
      )}
      {zone === "calf" && (
        <>
          <ellipse cx="10.7" cy="23.8" rx="1.8" ry="2.4" fill={hl} />
          <ellipse cx="17.3" cy="23.8" rx="1.8" ry="2.4" fill={hl} />
        </>
      )}
      {zone === "shin" && (
        <>
          <rect x="9.6" y="21.8" width="2.2" height="4.0" rx="1.0" fill={hl} />
          <rect x="16.2" y="21.8" width="2.2" height="4.0" rx="1.0" fill={hl} />
        </>
      )}

      {/* Specific glowing joint hotspots */}
      {zone === "joint_neck" && <circle cx="14" cy="6.8" r="2.6" stroke={hl} strokeWidth="1.6" fill={hl} fillOpacity="0.4" />}
      {zone === "joint_shoulder" && (
        <>
          <circle cx="8.4" cy="9.2" r="2.5" stroke={hl} strokeWidth="1.6" fill={hl} fillOpacity="0.4" />
          <circle cx="19.6" cy="9.2" r="2.5" stroke={hl} strokeWidth="1.6" fill={hl} fillOpacity="0.4" />
        </>
      )}
      {zone === "joint_elbow" && (
        <>
          <circle cx="6.7" cy="12.6" r="2.2" stroke={hl} strokeWidth="1.6" fill={hl} fillOpacity="0.4" />
          <circle cx="21.3" cy="12.6" r="2.2" stroke={hl} strokeWidth="1.6" fill={hl} fillOpacity="0.4" />
        </>
      )}
      {zone === "joint_wrist" && (
        <>
          <circle cx="5.4" cy="16.4" r="2.1" stroke={hl} strokeWidth="1.6" fill={hl} fillOpacity="0.4" />
          <circle cx="22.6" cy="16.4" r="2.1" stroke={hl} strokeWidth="1.6" fill={hl} fillOpacity="0.4" />
        </>
      )}
      {zone === "joint_thoracic" && <circle cx="14" cy="11.2" r="2.8" stroke={hl} strokeWidth="1.6" fill={hl} fillOpacity="0.4" />}
      {zone === "joint_lumbar" && <circle cx="14" cy="15.2" r="2.8" stroke={hl} strokeWidth="1.6" fill={hl} fillOpacity="0.4" />}
      {zone === "joint_hip" && (
        <>
          <circle cx="10.8" cy="17.2" r="2.3" stroke={hl} strokeWidth="1.6" fill={hl} fillOpacity="0.4" />
          <circle cx="17.2" cy="17.2" r="2.3" stroke={hl} strokeWidth="1.6" fill={hl} fillOpacity="0.4" />
        </>
      )}
      {zone === "joint_knee" && (
        <>
          <circle cx="10.9" cy="21.6" r="2.3" stroke={hl} strokeWidth="1.6" fill={hl} fillOpacity="0.4" />
          <circle cx="17.1" cy="21.6" r="2.3" stroke={hl} strokeWidth="1.6" fill={hl} fillOpacity="0.4" />
        </>
      )}
      {zone === "joint_ankle" && (
        <>
          <circle cx="10.4" cy="25.2" r="2.1" stroke={hl} strokeWidth="1.6" fill={hl} fillOpacity="0.4" />
          <circle cx="17.6" cy="25.2" r="2.1" stroke={hl} strokeWidth="1.6" fill={hl} fillOpacity="0.4" />
        </>
      )}
    </svg>
  );
};
