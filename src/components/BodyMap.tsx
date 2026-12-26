import React, { useState } from "react";
import { X } from "lucide-react";
import { BodyGender, Language, MapMode, TargetId } from "../types";
import { getTargetInfo } from "../data/anatomy";
import { MuscleIcon } from "./MuscleIcon";

interface BodyMapProps {
  gender: BodyGender;
  mode: MapMode;
  language: Language;
  selectedTargets: TargetId[];
  onToggleTarget: (target: TargetId) => void;
  onClearTargets: () => void;
  exerciseCounts: Record<string, number>;
}

interface RegionDef {
  idStandard: TargetId;
  idAdvanced: TargetId;
  d: string;
}

function getRegionStyle(
  prefix: string,
  active: boolean,
  hovered: boolean,
  isJointMode: boolean
) {
  if (isJointMode) {
    return {
      fill: `url(#${prefix}-muscle-dim)`,
      stroke: "#2d333f",
      opacity: 0.52,
      filter: undefined,
    };
  }
  if (active) {
    return {
      fill: `url(#${prefix}-muscle-active)`,
      stroke: "#ebd4af",
      opacity: 1,
      filter: `url(#${prefix}-glow)`,
    };
  }
  if (hovered) {
    return {
      fill: `url(#${prefix}-muscle-hover)`,
      stroke: "#f3e3c8",
      opacity: 0.96,
      filter: undefined,
    };
  }
  return {
    fill: `url(#${prefix}-muscle-idle)`,
    stroke: "#4b5261",
    opacity: 0.96,
    filter: undefined,
  };
}

/** Shared calm satin gradients & subtle soft shadow filter for both figures */
function AnatomyDefs({ prefix }: { prefix: string }) {
  return (
    <defs>
      <linearGradient id={`${prefix}-body-shell`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#272c36" />
        <stop offset="50%" stopColor="#1b1f27" />
        <stop offset="100%" stopColor="#13161c" />
      </linearGradient>

      <linearGradient id={`${prefix}-head-grad`} x1="0.2" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stopColor="#383e4b" />
        <stop offset="55%" stopColor="#252933" />
        <stop offset="100%" stopColor="#181b22" />
      </linearGradient>

      <linearGradient id={`${prefix}-muscle-idle`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#3f4654" />
        <stop offset="52%" stopColor="#2f3541" />
        <stop offset="100%" stopColor="#232832" />
      </linearGradient>

      <linearGradient id={`${prefix}-muscle-dim`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#262b35" />
        <stop offset="100%" stopColor="#1a1e26" />
      </linearGradient>

      <linearGradient id={`${prefix}-muscle-hover`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e5cda6" />
        <stop offset="100%" stopColor="#ba9460" />
      </linearGradient>

      <linearGradient id={`${prefix}-muscle-active`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e8d0aa" />
        <stop offset="40%" stopColor="#cca672" />
        <stop offset="100%" stopColor="#9f7b49" />
      </linearGradient>

      <radialGradient id={`${prefix}-shadow`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#000000" stopOpacity="0.52" />
        <stop offset="65%" stopColor="#000000" stopOpacity="0.24" />
        <stop offset="100%" stopColor="#000000" stopOpacity="0" />
      </radialGradient>

      <radialGradient id={`${prefix}-aura`} cx="50%" cy="42%" r="48%">
        <stop offset="0%" stopColor="#c9a474" stopOpacity="0.08" />
        <stop offset="60%" stopColor="#8ca6c2" stopOpacity="0.03" />
        <stop offset="100%" stopColor="#000000" stopOpacity="0" />
      </radialGradient>

      <filter id={`${prefix}-glow`} x="-18%" y="-18%" width="136%" height="136%">
        <feGaussianBlur stdDeviation="1.4" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}

function FrontFigure({
  gender,
  mode,
  selectedTargets,
  hoveredTarget,
  setHoveredTarget,
  onToggleTarget,
}: {
  gender: BodyGender;
  mode: MapMode;
  selectedTargets: TargetId[];
  hoveredTarget: TargetId | null;
  setHoveredTarget: (t: TargetId | null) => void;
  onToggleTarget: (t: TargetId) => void;
}) {
  const isF = gender === "female";
  const isJoint = mode === "joints";
  const prefix = "front-atlas";

  const sx = isF ? 6 : 0;
  const wx = isF ? 7 : 0;
  const hx = isF ? -5 : 0;

  const resolveId = (r: RegionDef): TargetId => (mode === "advanced" ? r.idAdvanced : r.idStandard);

  const isTargetSelected = (r: RegionDef): boolean => {
    const primary = resolveId(r);
    if (selectedTargets.includes(primary)) return true;
    if (mode === "standard" && selectedTargets.includes(r.idAdvanced)) return true;
    if (mode === "advanced" && selectedTargets.includes(r.idStandard)) return true;
    return false;
  };

  const renderMuscle = (r: RegionDef, idx: number) => {
    const id = resolveId(r);
    const active = isTargetSelected(r);
    const hovered = hoveredTarget === id;
    const style = getRegionStyle(prefix, active, hovered, isJoint);
    const info = getTargetInfo(id);
    return (
      <path
        key={`${id}-${idx}`}
        d={r.d}
        fill={style.fill}
        stroke={style.stroke}
        strokeWidth={active || hovered ? 1.35 : 0.8}
        fillOpacity={style.opacity}
        strokeLinejoin="round"
        filter={style.filter}
        className={isJoint ? "pointer-events-none" : "muscle-region"}
        role={isJoint ? undefined : "button"}
        tabIndex={isJoint ? -1 : 0}
        aria-pressed={active}
        aria-label={info?.nameEn}
        onMouseEnter={() => !isJoint && setHoveredTarget(id)}
        onMouseLeave={() => !isJoint && setHoveredTarget(null)}
        onFocus={() => !isJoint && setHoveredTarget(id)}
        onBlur={() => !isJoint && setHoveredTarget(null)}
        onClick={() => !isJoint && onToggleTarget(id)}
        onKeyDown={(e) => {
          if (!isJoint && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onToggleTarget(id);
          }
        }}
      />
    );
  };

  const frontRegions: RegionDef[] = [
    // Neck Flexors (SCM)
    { idStandard: "traps", idAdvanced: "sternocleidomastoid", d: `M101,54 L108,54 L108,68 Q103,69 98,66 Z` },
    { idStandard: "traps", idAdvanced: "sternocleidomastoid", d: `M119,54 L112,54 L112,68 Q117,69 122,66 Z` },

    // Upper Traps
    { idStandard: "traps", idAdvanced: "upper_traps", d: `M97,62 Q87,67 ${79 + sx},76 L96,74 Q101,69 104,64 Z` },
    { idStandard: "traps", idAdvanced: "upper_traps", d: `M123,62 Q133,67 ${141 - sx},76 L124,74 Q119,69 116,64 Z` },

    // Chest (Upper / Mid / Lower)
    { idStandard: "chest", idAdvanced: "upper_chest", d: `M108,82 Q93,80 ${79 + sx},82 L${84 + sx},95 L108,94 Z` },
    { idStandard: "chest", idAdvanced: "upper_chest", d: `M112,82 Q127,80 ${141 - sx},82 L${136 - sx},95 L112,94 Z` },
    { idStandard: "chest", idAdvanced: "mid_chest", d: `M108,95 L${82 + sx},96 Q${79 + sx},109 86,115 Q97,114 108,113 Z` },
    { idStandard: "chest", idAdvanced: "mid_chest", d: `M112,95 L${138 - sx},96 Q${141 - sx},109 134,115 Q123,114 112,113 Z` },
    { idStandard: "chest", idAdvanced: "lower_chest", d: `M108,114 L85,116 Q93,126 108,123 Z` },
    { idStandard: "chest", idAdvanced: "lower_chest", d: `M112,114 L135,116 Q127,126 112,123 Z` },

    // Serratus Anterior
    { idStandard: "chest", idAdvanced: "serratus_anterior", d: `M77,113 L84,118 L83,131 Q78,128 75,123 Z` },
    { idStandard: "chest", idAdvanced: "serratus_anterior", d: `M143,113 L136,118 L137,131 Q142,128 145,123 Z` },

    // Shoulders (Delts)
    { idStandard: "shoulders", idAdvanced: "anterior_delt", d: `M${79 + sx},77 Q${67 + sx},83 ${67 + sx},97 Q${71 + sx},103 ${77 + sx},105 Q${83 + sx},92 ${79 + sx},77 Z` },
    { idStandard: "shoulders", idAdvanced: "anterior_delt", d: `M${141 - sx},77 Q${153 - sx},83 ${153 - sx},97 Q${149 - sx},103 ${143 - sx},105 Q${137 - sx},92 ${141 - sx},77 Z` },
    { idStandard: "shoulders", idAdvanced: "lateral_delt", d: `M${68 + sx},80 Q${58 + sx},89 ${57 + sx},106 Q${61 + sx},110 ${66 + sx},112 Q${70 + sx},96 ${68 + sx},80 Z` },
    { idStandard: "shoulders", idAdvanced: "lateral_delt", d: `M${152 - sx},80 Q${162 - sx},89 ${163 - sx},106 Q${159 - sx},110 ${154 - sx},112 Q${150 - sx},96 ${152 - sx},80 Z` },

    // Biceps & Brachialis
    { idStandard: "biceps", idAdvanced: "biceps_short", d: `M${74 + sx},107 L${65 + sx},115 Q${60 + sx},130 ${61 + sx},144 L${69 + sx},147 Q${76 + sx},127 ${74 + sx},107 Z` },
    { idStandard: "biceps", idAdvanced: "biceps_short", d: `M${146 - sx},107 L${155 - sx},115 Q${160 - sx},130 ${159 - sx},144 L${151 - sx},147 Q${144 - sx},127 ${146 - sx},107 Z` },
    { idStandard: "biceps", idAdvanced: "biceps_long", d: `M${64 + sx},114 L${56 + sx},111 Q${50 + sx},128 ${54 + sx},140 L${60 + sx},140 Z` },
    { idStandard: "biceps", idAdvanced: "biceps_long", d: `M${156 - sx},114 L${164 - sx},111 Q${170 - sx},128 ${166 - sx},140 L${160 - sx},140 Z` },
    { idStandard: "biceps", idAdvanced: "brachialis", d: `M${54 + sx},141 L${61 + sx},141 L${60 + sx},149 L${53 + sx},148 Z` },
    { idStandard: "biceps", idAdvanced: "brachialis", d: `M${166 - sx},141 L${159 - sx},141 L${160 - sx},149 L${167 - sx},148 Z` },

    // Forearms
    { idStandard: "forearms", idAdvanced: "brachioradialis", d: `M${53 + sx},149 L${43 + sx},153 Q${36 + sx},174 ${36 + sx},195 L${44 + sx},195 Q${49 + sx},173 ${53 + sx},149 Z` },
    { idStandard: "forearms", idAdvanced: "brachioradialis", d: `M${167 - sx},149 L${177 - sx},153 Q${184 - sx},174 ${184 - sx},195 L${176 - sx},195 Q${171 - sx},173 ${167 - sx},149 Z` },
    { idStandard: "forearms", idAdvanced: "wrist_flexors", d: `M${62 + sx},150 L${54 + sx},151 L${45 + sx},195 L${52 + sx},196 Q${62 + sx},174 ${62 + sx},150 Z` },
    { idStandard: "forearms", idAdvanced: "wrist_flexors", d: `M${158 - sx},150 L${166 - sx},151 L${175 - sx},195 L${168 - sx},196 Q${158 - sx},174 ${158 - sx},150 Z` },

    // Sculpted Rounded Abs Packs
    { idStandard: "abs", idAdvanced: "upper_abs", d: `M97,127 Q102,126 108,127 L108,144 Q102,145 96,144 Q95,135 97,127 Z` },
    { idStandard: "abs", idAdvanced: "upper_abs", d: `M112,127 Q118,126 123,127 Q125,135 124,144 Q118,145 112,144 Z` },
    { idStandard: "abs", idAdvanced: "mid_abs", d: `M96,147 Q102,146 108,147 L108,164 Q102,165 96,164 Q95,155 96,147 Z` },
    { idStandard: "abs", idAdvanced: "mid_abs", d: `M112,147 Q118,146 124,147 Q125,155 124,164 Q118,165 112,164 Z` },
    { idStandard: "abs", idAdvanced: "lower_abs", d: `M96,167 Q102,166 108,167 L108,187 Q102,187 98,185 Q95,176 96,167 Z` },
    { idStandard: "abs", idAdvanced: "lower_abs", d: `M112,167 Q118,166 124,167 Q125,176 122,185 Q118,187 112,187 Z` },
    { idStandard: "abs", idAdvanced: "transverse_abs", d: `M98,188 L108,190 L108,210 Q100,204 98,188 Z` },
    { idStandard: "abs", idAdvanced: "transverse_abs", d: `M112,190 L122,188 Q120,204 112,210 Z` },

    // Obliques
    { idStandard: "obliques", idAdvanced: "obliques_adv", d: `M82,129 L93,129 L93,182 L${80 + wx},178 Q${73 + wx},154 82,129 Z` },
    { idStandard: "obliques", idAdvanced: "obliques_adv", d: `M138,129 L127,129 L127,182 L${140 - wx},178 Q${147 - wx},154 138,129 Z` },

    // Hip Flexors & TFL
    { idStandard: "quads", idAdvanced: "hip_flexors", d: `M${77 + hx},184 L95,190 L98,215 L${78 + hx},206 Z` },
    { idStandard: "quads", idAdvanced: "hip_flexors", d: `M${143 - hx},184 L125,190 L122,215 L${142 - hx},206 Z` },
    { idStandard: "quads", idAdvanced: "tfl", d: `M${72 + hx},188 L${78 + hx},190 L${77 + hx},208 L${70 + hx},206 Z` },
    { idStandard: "quads", idAdvanced: "tfl", d: `M${148 - hx},188 L${142 - hx},190 L${143 - hx},208 L${150 - hx},206 Z` },

    // Adductors
    { idStandard: "quads", idAdvanced: "adductors", d: `M107,219 L97,218 L94,264 L101,270 Q106,246 107,219 Z` },
    { idStandard: "quads", idAdvanced: "adductors", d: `M113,219 L123,218 L126,264 L119,270 Q114,246 113,219 Z` },

    // Quads
    { idStandard: "quads", idAdvanced: "vastus_lateralis", d: `M${72 + hx},209 L84,214 L82,286 L72,284 Q${63 + hx},248 ${72 + hx},209 Z` },
    { idStandard: "quads", idAdvanced: "vastus_lateralis", d: `M${148 - hx},209 L136,214 L138,286 L148,284 Q${157 - hx},248 ${148 - hx},209 Z` },
    { idStandard: "quads", idAdvanced: "rectus_femoris", d: `M86,216 L96,219 Q95,253 93,286 L84,288 Q84,251 86,216 Z` },
    { idStandard: "quads", idAdvanced: "rectus_femoris", d: `M134,216 L124,219 Q125,253 127,286 L136,288 Q136,251 134,216 Z` },
    { idStandard: "quads", idAdvanced: "vastus_medialis", d: `M95,264 L102,271 Q101,291 93,294 L90,287 Z` },
    { idStandard: "quads", idAdvanced: "vastus_medialis", d: `M125,264 L118,271 Q119,291 127,294 L130,287 Z` },

    // Shins & Front Calves
    { idStandard: "calves", idAdvanced: "tibialis_anterior", d: `M75,322 L83,322 Q83,352 81,382 L75,382 Q72,352 75,322 Z` },
    { idStandard: "calves", idAdvanced: "tibialis_anterior", d: `M145,322 L137,322 Q137,352 139,382 L145,382 Q148,352 145,322 Z` },
    { idStandard: "calves", idAdvanced: "gastrocnemius", d: `M85,322 L95,323 Q99,348 89,372 L83,372 Z` },
    { idStandard: "calves", idAdvanced: "gastrocnemius", d: `M135,322 L125,323 Q121,348 131,372 L137,372 Z` },
  ];

  const frontJoints: Array<{ id: TargetId; x: number; y: number; r?: number }> = [
    { id: "neck_joint", x: 110, y: 63, r: 9 },
    { id: "shoulder_joint", x: 73 + sx, y: 86, r: 10 },
    { id: "shoulder_joint", x: 147 - sx, y: 86, r: 10 },
    { id: "elbow_joint", x: 56 + sx, y: 149, r: 8.5 },
    { id: "elbow_joint", x: 164 - sx, y: 149, r: 8.5 },
    { id: "wrist_joint", x: 40 + sx, y: 201, r: 7.5 },
    { id: "wrist_joint", x: 180 - sx, y: 201, r: 7.5 },
    { id: "hip_joint", x: 86 + hx * 0.4, y: 204, r: 10 },
    { id: "hip_joint", x: 134 - hx * 0.4, y: 204, r: 10 },
    { id: "knee_joint", x: 85, y: 304, r: 10 },
    { id: "knee_joint", x: 135, y: 304, r: 10 },
    { id: "ankle_joint", x: 80, y: 394, r: 8 },
    { id: "ankle_joint", x: 140, y: 394, r: 8 },
  ];

  return (
    <svg
      viewBox="22 10 176 410"
      className="w-full h-auto max-h-[540px] select-none"
      aria-label="Front body anatomy diagram"
    >
      <AnatomyDefs prefix={prefix} />

      {/* Soft studio backlight halo behind torso */}
      <ellipse cx="110" cy="180" rx="76" ry="160" fill={`url(#${prefix}-aura)`} />

      {/* Ground contact studio shadow */}
      <ellipse cx="110" cy="412" rx="56" ry="5.5" fill={`url(#${prefix}-shadow)`} />

      {/* Sculpted Head with Jawline & Neck */}
      <path
        d={`M${110 - (isF ? 14.5 : 16)},33 Q${110 - (isF ? 15.5 : 17)},16 110,15 Q${110 + (isF ? 15.5 : 17)},16 ${110 + (isF ? 14.5 : 16)},33 Q${110 + (isF ? 13 : 14.5)},46 ${110 + (isF ? 8.5 : 9.5)},53 Q110,59 ${110 - (isF ? 8.5 : 9.5)},53 Q${110 - (isF ? 13 : 14.5)},46 ${110 - (isF ? 14.5 : 16)},33 Z`}
        fill={`url(#${prefix}-head-grad)`}
        stroke="#4b6487"
        strokeWidth="1"
      />
      <path
        d="M99,51 L99,66 L121,66 L121,51 Z"
        fill={`url(#${prefix}-head-grad)`}
        stroke="#364a67"
        strokeWidth="0.7"
      />
      {/* Subtle brow/face contour line for sculpted mannequin polish */}
      <path
        d="M101,34 Q110,36 119,34"
        fill="none"
        stroke="#476082"
        strokeWidth="0.75"
        strokeOpacity="0.45"
        strokeLinecap="round"
      />

      {/* Sculpted Full Body Silhouette with Tapered Hands & Shaped Feet */}
      <path
        d={`M98,66 Q86,70 ${74 + sx},76 Q${60 + sx},83 ${56 + sx},106 Q${53 + sx},128 ${49 + sx},147 Q${41 + sx},172 ${34 + sx},197 Q${27 + sx},210 ${28 + sx},219 Q${34 + sx},225 ${41 + sx},221 L${44 + sx},212 Q${46 + sx},206 ${48 + sx},201 Q${56 + sx},177 ${64 + sx},153 L${76 + sx},116 L${78 + wx},178 Q${65 + hx},218 70,298 Q69,342 71,384 Q66,396 63,404 Q66,411 81,411 Q90,411 91,404 L89,392 Q92,350 96,308 L106,222 Q110,214 114,222 L124,308 Q128,350 131,392 L129,404 Q130,411 139,411 Q154,411 157,404 Q154,396 149,384 Q151,342 150,298 Q${155 - hx},218 ${142 - wx},178 L${144 - sx},116 L${156 - sx},153 Q${164 - sx},177 ${172 - sx},201 Q${174 - sx},206 ${176 - sx},212 L${179 - sx},221 Q${186 - sx},225 ${192 - sx},219 Q${193 - sx},210 ${186 - sx},197 Q${179 - sx},172 ${171 - sx},147 Q${167 - sx},128 ${164 - sx},106 Q${160 - sx},83 ${146 - sx},76 Q134,70 122,66 Z`}
        fill={`url(#${prefix}-body-shell)`}
        stroke="#364a67"
        strokeWidth="1.15"
      />

      {/* Anatomical Collarbone & Centerline Guides */}
      <g
        fill="none"
        stroke="#4b6487"
        strokeWidth="0.7"
        strokeOpacity="0.4"
        strokeLinecap="round"
        className="pointer-events-none"
      >
        <path d={`M97,76 Q104,80 110,78 Q116,80 123,76`} />
        <line x1="110" y1="79" x2="110" y2="210" strokeDasharray="2 3" />
      </g>

      {/* Muscle Regions */}
      {frontRegions.map((r, i) => renderMuscle(r, i))}

      {/* Sculpted Kneecaps */}
      <ellipse
        cx="85"
        cy="304"
        rx="8.2"
        ry="10.2"
        fill={`url(#${prefix}-muscle-dim)`}
        stroke="#344968"
        strokeWidth="0.95"
        className="pointer-events-none"
      />
      <ellipse
        cx="135"
        cy="304"
        rx="8.2"
        ry="10.2"
        fill={`url(#${prefix}-muscle-dim)`}
        stroke="#344968"
        strokeWidth="0.95"
        className="pointer-events-none"
      />

      {/* Joint Skeleton Lines */}
      {isJoint && (
        <g stroke="#8CA6C2" strokeWidth="1.4" strokeLinecap="round" opacity="0.45" className="pointer-events-none">
          <line x1="110" y1="63" x2="110" y2="204" strokeDasharray="4 4" />
          <line x1={73 + sx} y1="86" x2={147 - sx} y2="86" />
          <line x1={73 + sx} y1="86" x2={56 + sx} y2="149" />
          <line x1={56 + sx} y1="149" x2={40 + sx} y2="201" />
          <line x1={147 - sx} y1="86" x2={164 - sx} y2="149" />
          <line x1={164 - sx} y1="149" x2={180 - sx} y2="201" />
          <line x1={86 + hx * 0.4} y1="204" x2={134 - hx * 0.4} y2="204" />
          <line x1={86 + hx * 0.4} y1="204" x2="85" y2="304" />
          <line x1="85" y1="304" x2="80" y2="394" />
          <line x1={134 - hx * 0.4} y1="204" x2="135" y2="304" />
          <line x1="135" y1="304" x2="140" y2="394" />
        </g>
      )}

      {/* Smooth Joint Hotspots (Muted Steel-Blue / Warm Sand Active) */}
      {isJoint &&
        frontJoints.map((j, idx) => {
          const active = selectedTargets.includes(j.id);
          const hovered = hoveredTarget === j.id;
          const info = getTargetInfo(j.id);
          const col = active ? "#DEC295" : hovered ? "#B9CCE0" : "#8CA6C2";
          return (
            <g
              key={`fj-${j.id}-${idx}`}
              className="joint-hotspot"
              role="button"
              tabIndex={0}
              aria-pressed={active}
              aria-label={info?.nameEn}
              onMouseEnter={() => setHoveredTarget(j.id)}
              onMouseLeave={() => setHoveredTarget(null)}
              onFocus={() => setHoveredTarget(j.id)}
              onBlur={() => setHoveredTarget(null)}
              onClick={() => onToggleTarget(j.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onToggleTarget(j.id);
                }
              }}
            >
              <circle
                cx={j.x}
                cy={j.y}
                r={(j.r ?? 9) + (active || hovered ? 3 : 0)}
                fill={col}
                fillOpacity={active ? 0.3 : 0.16}
                stroke={col}
                strokeWidth={active || hovered ? 2.2 : 1.4}
              />
              <circle
                cx={j.x}
                cy={j.y}
                r={3.9}
                fill={col}
                stroke="#070c15"
                strokeWidth="1.5"
              />
            </g>
          );
        })}
    </svg>
  );
}

function BackFigure({
  gender,
  mode,
  selectedTargets,
  hoveredTarget,
  setHoveredTarget,
  onToggleTarget,
}: {
  gender: BodyGender;
  mode: MapMode;
  selectedTargets: TargetId[];
  hoveredTarget: TargetId | null;
  setHoveredTarget: (t: TargetId | null) => void;
  onToggleTarget: (t: TargetId) => void;
}) {
  const isF = gender === "female";
  const isJoint = mode === "joints";
  const prefix = "back-atlas";

  const sx = isF ? 6 : 0;
  const wx = isF ? 7 : 0;
  const hx = isF ? -6 : 0;

  const resolveId = (r: RegionDef): TargetId => (mode === "advanced" ? r.idAdvanced : r.idStandard);

  const isTargetSelected = (r: RegionDef): boolean => {
    const primary = resolveId(r);
    if (selectedTargets.includes(primary)) return true;
    if (mode === "standard" && selectedTargets.includes(r.idAdvanced)) return true;
    if (mode === "advanced" && selectedTargets.includes(r.idStandard)) return true;
    return false;
  };

  const renderMuscle = (r: RegionDef, idx: number) => {
    const id = resolveId(r);
    const active = isTargetSelected(r);
    const hovered = hoveredTarget === id;
    const style = getRegionStyle(prefix, active, hovered, isJoint);
    const info = getTargetInfo(id);
    return (
      <path
        key={`${id}-${idx}`}
        d={r.d}
        fill={style.fill}
        stroke={style.stroke}
        strokeWidth={active || hovered ? 1.35 : 0.8}
        fillOpacity={style.opacity}
        strokeLinejoin="round"
        filter={style.filter}
        className={isJoint ? "pointer-events-none" : "muscle-region"}
        role={isJoint ? undefined : "button"}
        tabIndex={isJoint ? -1 : 0}
        aria-pressed={active}
        aria-label={info?.nameEn}
        onMouseEnter={() => !isJoint && setHoveredTarget(id)}
        onMouseLeave={() => !isJoint && setHoveredTarget(null)}
        onFocus={() => !isJoint && setHoveredTarget(id)}
        onBlur={() => !isJoint && setHoveredTarget(null)}
        onClick={() => !isJoint && onToggleTarget(id)}
        onKeyDown={(e) => {
          if (!isJoint && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onToggleTarget(id);
          }
        }}
      />
    );
  };

  const backRegions: RegionDef[] = [
    // Traps & Rhomboids
    { idStandard: "traps", idAdvanced: "upper_traps", d: `M110,60 Q99,60 96,61 Q86,67 ${78 + sx},76 L108,77 Z` },
    { idStandard: "traps", idAdvanced: "upper_traps", d: `M110,60 Q121,60 124,61 Q134,67 ${142 - sx},76 L112,77 Z` },
    { idStandard: "traps", idAdvanced: "mid_traps", d: `M108,79 L${86 + sx},79 L92,98 L108,108 Z` },
    { idStandard: "traps", idAdvanced: "mid_traps", d: `M112,79 L${134 - sx},79 L128,98 L112,108 Z` },
    { idStandard: "traps", idAdvanced: "rhomboids", d: `M108,110 L93,100 L95,118 L108,121 Z` },
    { idStandard: "traps", idAdvanced: "rhomboids", d: `M112,110 L127,100 L125,118 L112,121 Z` },
    { idStandard: "traps", idAdvanced: "lower_traps", d: `M108,122 L95,120 L108,136 Z` },
    { idStandard: "traps", idAdvanced: "lower_traps", d: `M112,122 L125,120 L112,136 Z` },

    // Rear Delt & Rotator Cuff
    { idStandard: "shoulders", idAdvanced: "posterior_delt", d: `M${77 + sx},77 Q${62 + sx},82 ${59 + sx},103 Q${65 + sx},108 ${71 + sx},108 L${78 + sx},93 Z` },
    { idStandard: "shoulders", idAdvanced: "posterior_delt", d: `M${143 - sx},77 Q${158 - sx},82 ${161 - sx},103 Q${155 - sx},108 ${149 - sx},108 L${142 - sx},93 Z` },
    { idStandard: "shoulders", idAdvanced: "supraspinatus", d: `M${80 + sx},77 L${91 + sx},80 L${88 + sx},86 L${78 + sx},84 Z` },
    { idStandard: "shoulders", idAdvanced: "supraspinatus", d: `M${140 - sx},77 L${129 - sx},80 L${132 - sx},86 L${142 - sx},84 Z` },
    { idStandard: "shoulders", idAdvanced: "infraspinatus", d: `M${84 + sx},86 L${74 + sx},94 L${77 + sx},102 L${90 + sx},96 Z` },
    { idStandard: "shoulders", idAdvanced: "infraspinatus", d: `M${136 - sx},86 L${146 - sx},94 L${143 - sx},102 L${130 - sx},96 Z` },
    { idStandard: "shoulders", idAdvanced: "teres_minor", d: `M${76 + sx},103 L${90 + sx},97 L${91 + sx},104 L${78 + sx},110 Z` },
    { idStandard: "shoulders", idAdvanced: "teres_minor", d: `M${144 - sx},103 L${130 - sx},97 L${129 - sx},104 L${142 - sx},110 Z` },

    // Lats & Teres Major
    { idStandard: "lats", idAdvanced: "teres_major", d: `M${78 + sx},111 L${93 + sx},105 L93,117 L${79 + sx},126 Z` },
    { idStandard: "lats", idAdvanced: "teres_major", d: `M${142 - sx},111 L${127 - sx},105 L127,117 L${141 - sx},126 Z` },
    { idStandard: "lats", idAdvanced: "lats_adv", d: `M${78 + sx},128 L94,119 Q96,139 97,158 L${82 + wx},160 Q${73 + sx},142 ${78 + sx},128 Z` },
    { idStandard: "lats", idAdvanced: "lats_adv", d: `M${142 - sx},128 L126,119 Q124,139 123,158 L${138 - wx},160 Q${147 - sx},142 ${142 - sx},128 Z` },

    // Lower Back
    { idStandard: "lower_back", idAdvanced: "erector_spinae", d: `M97,133 L108,133 L108,176 L92,175 Q94,154 97,133 Z` },
    { idStandard: "lower_back", idAdvanced: "erector_spinae", d: `M112,133 L123,133 Q126,154 128,175 L112,176 Z` },

    // Triceps & Anconeus
    { idStandard: "triceps", idAdvanced: "triceps_lateral", d: `M${62 + sx},110 L${54 + sx},112 Q${49 + sx},128 ${55 + sx},142 L${63 + sx},138 Z` },
    { idStandard: "triceps", idAdvanced: "triceps_lateral", d: `M${158 - sx},110 L${166 - sx},112 Q${171 - sx},128 ${165 - sx},142 L${157 - sx},138 Z` },
    { idStandard: "triceps", idAdvanced: "triceps_long", d: `M${73 + sx},110 L${64 + sx},112 Q${63 + sx},126 ${64 + sx},139 L${71 + sx},142 Q${77 + sx},126 ${73 + sx},110 Z` },
    { idStandard: "triceps", idAdvanced: "triceps_long", d: `M${147 - sx},110 L${156 - sx},112 Q${157 - sx},126 ${156 - sx},139 L${149 - sx},142 Q${143 - sx},126 ${147 - sx},110 Z` },
    { idStandard: "triceps", idAdvanced: "triceps_medial", d: `M${69 + sx},142 L${56 + sx},143 L${59 + sx},148 L${68 + sx},148 Z` },
    { idStandard: "triceps", idAdvanced: "triceps_medial", d: `M${151 - sx},142 L${164 - sx},143 L${161 - sx},148 L${152 - sx},148 Z` },
    { idStandard: "triceps", idAdvanced: "anconeus", d: `M${58 + sx},149 L${66 + sx},149 L${62 + sx},155 Z` },
    { idStandard: "triceps", idAdvanced: "anconeus", d: `M${162 - sx},149 L${154 - sx},149 L${158 - sx},155 Z` },

    // Forearms
    { idStandard: "forearms", idAdvanced: "wrist_extensors", d: `M${62 + sx},154 L${50 + sx},156 Q${42 + sx},176 ${37 + sx},196 L${48 + sx},196 Q${58 + sx},175 ${62 + sx},154 Z` },
    { idStandard: "forearms", idAdvanced: "wrist_extensors", d: `M${158 - sx},154 L${170 - sx},156 Q${178 - sx},176 ${183 - sx},196 L${172 - sx},196 Q${162 - sx},175 ${158 - sx},154 Z` },

    // Glutes & Abductors
    { idStandard: "glutes", idAdvanced: "glute_med", d: `M${80 + hx},178 L96,178 L86,198 L${74 + hx},196 Q${76 + hx},186 ${80 + hx},178 Z` },
    { idStandard: "glutes", idAdvanced: "glute_med", d: `M${140 - hx},178 L124,178 L134,198 L${146 - hx},196 Q${144 - hx},186 ${140 - hx},178 Z` },
    { idStandard: "glutes", idAdvanced: "abductors", d: `M${71 + hx},197 L${77 + hx},197 L${75 + hx},217 L${68 + hx},215 Z` },
    { idStandard: "glutes", idAdvanced: "abductors", d: `M${149 - hx},197 L${143 - hx},197 L${145 - hx},217 L${152 - hx},215 Z` },
    { idStandard: "glutes", idAdvanced: "glute_max", d: `M97,179 L109,180 Q110,201 108,221 Q85,227 ${75 + hx},201 L87,199 Z` },
    { idStandard: "glutes", idAdvanced: "glute_max", d: `M123,179 L111,180 Q110,201 112,221 Q135,227 ${145 - hx},201 L133,199 Z` },

    // Hamstrings
    { idStandard: "hamstrings", idAdvanced: "hamstrings_outer", d: `M${71 + hx},220 L86,226 Q86,258 84,290 L73,290 Q65,256 ${71 + hx},220 Z` },
    { idStandard: "hamstrings", idAdvanced: "hamstrings_outer", d: `M${149 - hx},220 L134,226 Q134,258 136,290 L147,290 Q155,256 ${149 - hx},220 Z` },
    { idStandard: "hamstrings", idAdvanced: "hamstrings_inner", d: `M89,226 L104,223 Q102,258 95,290 L86,291 Z` },
    { idStandard: "hamstrings", idAdvanced: "hamstrings_inner", d: `M131,226 L116,223 Q118,258 125,290 L134,291 Z` },

    // Calves
    { idStandard: "calves", idAdvanced: "gastrocnemius", d: `M72,317 L94,317 Q100,341 91,357 L74,357 Q64,337 72,317 Z` },
    { idStandard: "calves", idAdvanced: "gastrocnemius", d: `M148,317 L126,317 Q120,341 129,357 L146,357 Q156,337 148,317 Z` },
    { idStandard: "calves", idAdvanced: "soleus", d: `M75,360 L89,360 L86,388 L76,388 Z` },
    { idStandard: "calves", idAdvanced: "soleus", d: `M145,360 L131,360 L134,388 L144,388 Z` },
  ];

  const backJoints: Array<{ id: TargetId; x: number; y: number; r?: number }> = [
    { id: "neck_joint", x: 110, y: 61, r: 8.5 },
    { id: "thoracic_joint", x: 110, y: 112, r: 10 },
    { id: "lumbar_joint", x: 110, y: 162, r: 10 },
    { id: "shoulder_joint", x: 73 + sx, y: 88, r: 9.5 },
    { id: "shoulder_joint", x: 147 - sx, y: 88, r: 9.5 },
    { id: "elbow_joint", x: 56 + sx, y: 149, r: 8 },
    { id: "elbow_joint", x: 164 - sx, y: 149, r: 8 },
    { id: "wrist_joint", x: 40 + sx, y: 201, r: 7.5 },
    { id: "wrist_joint", x: 180 - sx, y: 201, r: 7.5 },
    { id: "hip_joint", x: 85 + hx * 0.4, y: 204, r: 9.5 },
    { id: "hip_joint", x: 135 - hx * 0.4, y: 204, r: 9.5 },
    { id: "knee_joint", x: 84, y: 304, r: 9.5 },
    { id: "knee_joint", x: 136, y: 304, r: 9.5 },
    { id: "ankle_joint", x: 81, y: 394, r: 8 },
    { id: "ankle_joint", x: 139, y: 394, r: 8 },
  ];

  return (
    <svg
      viewBox="22 10 176 410"
      className="w-full h-auto max-h-[540px] select-none"
      aria-label="Back body anatomy diagram"
    >
      <AnatomyDefs prefix={prefix} />

      {/* Soft studio backlight halo behind torso */}
      <ellipse cx="110" cy="180" rx="76" ry="160" fill={`url(#${prefix}-aura)`} />

      {/* Ground contact studio shadow */}
      <ellipse cx="110" cy="412" rx="56" ry="5.5" fill={`url(#${prefix}-shadow)`} />

      {/* Sculpted Head & Neck */}
      <path
        d={`M${110 - (isF ? 14.5 : 16)},33 Q${110 - (isF ? 15.5 : 17)},16 110,15 Q${110 + (isF ? 15.5 : 17)},16 ${110 + (isF ? 14.5 : 16)},33 Q${110 + (isF ? 13 : 14.5)},46 ${110 + (isF ? 8.5 : 9.5)},53 Q110,59 ${110 - (isF ? 8.5 : 9.5)},53 Q${110 - (isF ? 13 : 14.5)},46 ${110 - (isF ? 14.5 : 16)},33 Z`}
        fill={`url(#${prefix}-head-grad)`}
        stroke="#4b6487"
        strokeWidth="1"
      />
      <path
        d="M99,51 L99,66 L121,66 L121,51 Z"
        fill={`url(#${prefix}-head-grad)`}
        stroke="#364a67"
        strokeWidth="0.7"
      />
      {/* Occipital ridge subtle contour */}
      <path
        d="M100,44 Q110,48 120,44"
        fill="none"
        stroke="#476082"
        strokeWidth="0.7"
        strokeOpacity="0.4"
        strokeLinecap="round"
      />

      {/* Sculpted Full Body Silhouette */}
      <path
        d={`M98,66 Q86,70 ${74 + sx},76 Q${60 + sx},83 ${56 + sx},106 Q${53 + sx},128 ${49 + sx},147 Q${41 + sx},172 ${34 + sx},197 Q${27 + sx},210 ${28 + sx},219 Q${34 + sx},225 ${41 + sx},221 L${44 + sx},212 Q${46 + sx},206 ${48 + sx},201 Q${56 + sx},177 ${64 + sx},153 L${76 + sx},116 L${78 + wx},178 Q${65 + hx},218 70,298 Q69,342 71,384 Q66,396 63,404 Q66,411 81,411 Q90,411 91,404 L89,392 Q92,350 96,308 L106,222 Q110,214 114,222 L124,308 Q128,350 131,392 L129,404 Q130,411 139,411 Q154,411 157,404 Q154,396 149,384 Q151,342 150,298 Q${155 - hx},218 ${142 - wx},178 L${144 - sx},116 L${156 - sx},153 Q${164 - sx},177 ${172 - sx},201 Q${174 - sx},206 ${176 - sx},212 L${179 - sx},221 Q${186 - sx},225 ${192 - sx},219 Q${193 - sx},210 ${186 - sx},197 Q${179 - sx},172 ${171 - sx},147 Q${167 - sx},128 ${164 - sx},106 Q${160 - sx},83 ${146 - sx},76 Q134,70 122,66 Z`}
        fill={`url(#${prefix}-body-shell)`}
        stroke="#364a67"
        strokeWidth="1.15"
      />

      {/* Spine Centerline & Subtle Vertebrae Ticks */}
      <g
        fill="none"
        stroke="#4b6487"
        strokeWidth="0.7"
        strokeOpacity="0.42"
        strokeLinecap="round"
        className="pointer-events-none"
      >
        <line x1="110" y1="64" x2="110" y2="178" strokeDasharray="2 3" />
      </g>

      {/* Muscle Regions */}
      {backRegions.map((r, i) => renderMuscle(r, i))}

      {/* Joint Skeleton Lines */}
      {isJoint && (
        <g stroke="#8CA6C2" strokeWidth="1.4" strokeLinecap="round" opacity="0.45" className="pointer-events-none">
          <line x1="110" y1="61" x2="110" y2="178" />
          <line x1={73 + sx} y1="88" x2={147 - sx} y2="88" />
          <line x1={73 + sx} y1="88" x2={56 + sx} y2="149" />
          <line x1={56 + sx} y1="149" x2={40 + sx} y2="201" />
          <line x1={147 - sx} y1="88" x2={164 - sx} y2="149" />
          <line x1={164 - sx} y1="149" x2={180 - sx} y2="201" />
          <line x1={85 + hx * 0.4} y1="204" x2={135 - hx * 0.4} y2="204" />
          <line x1={85 + hx * 0.4} y1="204" x2="84" y2="304" />
          <line x1="84" y1="304" x2="81" y2="394" />
          <line x1={135 - hx * 0.4} y1="204" x2="136" y2="304" />
          <line x1="136" y1="304" x2="139" y2="394" />
        </g>
      )}

      {/* Smooth Joint Hotspots (Muted Steel-Blue / Warm Sand Active) */}
      {isJoint &&
        backJoints.map((j, idx) => {
          const active = selectedTargets.includes(j.id);
          const hovered = hoveredTarget === j.id;
          const info = getTargetInfo(j.id);
          const col = active ? "#DEC295" : hovered ? "#B9CCE0" : "#8CA6C2";
          return (
            <g
              key={`bj-${j.id}-${idx}`}
              className="joint-hotspot"
              role="button"
              tabIndex={0}
              aria-pressed={active}
              aria-label={info?.nameEn}
              onMouseEnter={() => setHoveredTarget(j.id)}
              onMouseLeave={() => setHoveredTarget(null)}
              onFocus={() => setHoveredTarget(j.id)}
              onBlur={() => setHoveredTarget(null)}
              onClick={() => onToggleTarget(j.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onToggleTarget(j.id);
                }
              }}
            >
              <circle
                cx={j.x}
                cy={j.y}
                r={(j.r ?? 9) + (active || hovered ? 3 : 0)}
                fill={col}
                fillOpacity={active ? 0.3 : 0.16}
                stroke={col}
                strokeWidth={active || hovered ? 2.2 : 1.4}
              />
              <circle
                cx={j.x}
                cy={j.y}
                r={3.9}
                fill={col}
                stroke="#070c15"
                strokeWidth="1.5"
              />
            </g>
          );
        })}
    </svg>
  );
}

export const BodyMap: React.FC<BodyMapProps> = ({
  gender,
  mode,
  language,
  selectedTargets,
  onToggleTarget,
  onClearTargets,
  exerciseCounts,
}) => {
  const [hoveredTarget, setHoveredTarget] = useState<TargetId | null>(null);
  const hoverInfo = hoveredTarget ? getTargetInfo(hoveredTarget) : undefined;
  const hoverCount = hoveredTarget ? exerciseCounts[hoveredTarget] ?? 0 : 0;

  return (
    <div className="flex flex-col gap-3.5">
      <div className="panel-chassis rounded-3xl p-2 sm:p-3">
        <div className="bodymap-backlight panel-well rounded-2xl grid grid-cols-2 divide-x divide-white/[0.06] items-stretch py-4 sm:py-6">
          <div className="w-full flex flex-col items-center px-2 sm:px-6">
            <span className="text-xs font-semibold tracking-wider uppercase text-[#d8c19e]/90 mb-2">
              {language === "bn" ? "সামনে" : "Front"}
            </span>
            <FrontFigure
              gender={gender}
              mode={mode}
              selectedTargets={selectedTargets}
              hoveredTarget={hoveredTarget}
              setHoveredTarget={setHoveredTarget}
              onToggleTarget={onToggleTarget}
            />
          </div>

          <div className="w-full flex flex-col items-center px-2 sm:px-6">
            <span className="text-xs font-semibold tracking-wider uppercase text-[#a7bfd8]/90 mb-2">
              {language === "bn" ? "পেছনে" : "Back"}
            </span>
            <BackFigure
              gender={gender}
              mode={mode}
              selectedTargets={selectedTargets}
              hoveredTarget={hoveredTarget}
              setHoveredTarget={setHoveredTarget}
              onToggleTarget={onToggleTarget}
            />
          </div>
        </div>
      </div>

      {/* Selected tactile backlit chips (only shown when active) */}
      {(selectedTargets.length > 0 || hoverInfo) && (
        <div className="flex flex-col gap-2 px-1">
          {selectedTargets.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {selectedTargets.map((id) => {
                const info = getTargetInfo(id);
                if (!info) return null;
                const isJoint = id.endsWith("_joint");
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onToggleTarget(id)}
                    className={`${
                      isJoint ? "btn-key-joint" : "btn-key-crimson"
                    } inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl`}
                  >
                    <MuscleIcon id={id} active className="w-4 h-4" />
                    <span>{language === "bn" ? info.nameBn : info.nameEn}</span>
                    <X className="w-3.5 h-3.5 opacity-90" />
                  </button>
                );
              })}
              <button
                type="button"
                onClick={onClearTargets}
                className="btn-key text-xs font-semibold px-3 py-1.5 rounded-xl"
              >
                {language === "bn" ? "মুছুন" : "Clear"}
              </button>
            </div>
          )}

          {hoverInfo && (
            <div className="flex items-center justify-between gap-4 text-xs text-slate-400 px-1">
              <span className="truncate font-semibold text-white">
                {language === "bn" ? hoverInfo.nameBn : hoverInfo.nameEn}
              </span>
              <span className="font-mono tabular-nums shrink-0 text-[#d8c19e] font-semibold">
                {hoverCount}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
