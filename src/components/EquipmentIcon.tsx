import React from "react";
import { EquipmentId } from "../types";

interface EquipmentIconProps {
  equipment: EquipmentId;
  className?: string;
}

/**
 * Crisp, dark-mode-ready vector icons depicting each gym equipment item
 * clearly so users immediately recognize every machine and tool by sight.
 */
export const EquipmentIcon: React.FC<EquipmentIconProps> = ({
  equipment,
  className = "w-5 h-5",
}) => {
  switch (equipment) {
    case "all":
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="8.5" height="8.5" rx="2" stroke="currentColor" strokeWidth="1.9" />
          <rect x="15.5" y="4" width="8.5" height="8.5" rx="2" stroke="currentColor" strokeWidth="1.9" />
          <rect x="4" y="15.5" width="8.5" height="8.5" rx="2" stroke="currentColor" strokeWidth="1.9" />
          <rect x="15.5" y="15.5" width="8.5" height="8.5" rx="2" stroke="currentColor" strokeWidth="1.9" fill="currentColor" fillOpacity="0.22" />
        </svg>
      );

    case "bodyweight":
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <circle cx="14" cy="6" r="2.6" fill="currentColor" />
          <path
            d="M6.5 11.2L11.5 10.6H16.5L21.5 11.2"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M14 10.6V17.4M14 17.4L10 23.5M14 17.4L18 23.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4.5 23.5H23.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeOpacity="0.4"
          />
        </svg>
      );

    case "dumbbell":
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          {/* Outer hex plates */}
          <rect x="2.2" y="9.2" width="3.4" height="9.6" rx="1.2" fill="currentColor" fillOpacity="0.85" />
          <rect x="22.4" y="9.2" width="3.4" height="9.6" rx="1.2" fill="currentColor" fillOpacity="0.85" />
          {/* Inner heavier plates */}
          <rect x="5.9" y="6.8" width="4" height="14.4" rx="1.3" fill="currentColor" />
          <rect x="18.1" y="6.8" width="4" height="14.4" rx="1.3" fill="currentColor" />
          {/* Knurled handle bar */}
          <rect x="9.8" y="12.2" width="8.4" height="3.6" rx="0.8" fill="currentColor" fillOpacity="0.7" />
          <path d="M12 12.2V15.8M14 12.2V15.8M16 12.2V15.8" stroke="#0A0B0E" strokeWidth="0.9" strokeOpacity="0.45" />
        </svg>
      );

    case "barbell":
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          {/* Long bar shaft */}
          <rect x="1.5" y="12.7" width="25" height="2.6" rx="1.1" fill="currentColor" fillOpacity="0.78" />
          {/* Stacked bumper plates left */}
          <rect x="3" y="8.2" width="2.4" height="11.6" rx="0.9" fill="currentColor" fillOpacity="0.85" />
          <rect x="5.8" y="5.5" width="3.1" height="17" rx="1.1" fill="currentColor" />
          {/* Collar left */}
          <rect x="9.2" y="11" width="1.4" height="6" rx="0.5" fill="currentColor" fillOpacity="0.65" />
          {/* Stacked bumper plates right */}
          <rect x="22.6" y="8.2" width="2.4" height="11.6" rx="0.9" fill="currentColor" fillOpacity="0.85" />
          <rect x="19.1" y="5.5" width="3.1" height="17" rx="1.1" fill="currentColor" />
          {/* Collar right */}
          <rect x="17.4" y="11" width="1.4" height="6" rx="0.5" fill="currentColor" fillOpacity="0.65" />
        </svg>
      );

    case "cable":
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          {/* Tower frame base & uprights */}
          <path d="M5 24H23" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M7.5 24V4.5H16.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          {/* Weight stack inside tower */}
          <rect x="5.8" y="13" width="3.4" height="1.8" rx="0.4" fill="currentColor" fillOpacity="0.7" />
          <rect x="5.8" y="15.8" width="3.4" height="1.8" rx="0.4" fill="currentColor" fillOpacity="0.7" />
          <rect x="5.8" y="18.6" width="3.4" height="1.8" rx="0.4" fill="currentColor" fillOpacity="0.7" />
          {/* Pulley wheel */}
          <circle cx="17.5" cy="6.2" r="2.1" fill="currentColor" />
          {/* Hanging cable & V-handle */}
          <path d="M18.6 8.2L20.5 14.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M18.4 17L20.5 14.5L22.6 17" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case "kettlebell":
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          {/* Top loop handle */}
          <path
            d="M9.6 11.4V8.8C9.6 6.25 11.55 4.4 14 4.4C16.45 4.4 18.4 6.25 18.4 8.8V11.4"
            stroke="currentColor"
            strokeWidth="2.7"
            strokeLinecap="round"
          />
          {/* Cast iron bell body */}
          <path
            d="M7.6 11.8C5.9 13.6 5.2 16 5.5 18.6C5.8 21.1 7.6 23.2 9.6 23.6H18.4C20.4 23.2 22.2 21.1 22.5 18.6C22.8 16 22.1 13.6 20.4 11.8H7.6Z"
            fill="currentColor"
          />
          {/* Subtle shine arc */}
          <path
            d="M10.2 15.2C9.5 16.5 9.4 18 9.8 19.3"
            stroke="#0A0B0E"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeOpacity="0.35"
          />
        </svg>
      );

    case "machine":
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          {/* Main upright tower + floor base */}
          <path d="M3.5 23.8H24.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M6.5 23.8V4.2H18.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          {/* Weight stack column */}
          <rect x="4.8" y="9.5" width="4.4" height="11" rx="0.9" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.2" />
          <path d="M5.2 12.6H8.8M5.2 15.4H8.8M5.2 18.2H8.8" stroke="currentColor" strokeWidth="1.2" />
          {/* Overhead pulley + lat bar */}
          <circle cx="18.2" cy="5.8" r="1.5" fill="currentColor" />
          <path d="M18.2 7.3V10.6" stroke="currentColor" strokeWidth="1.4" />
          <path d="M13.5 11.2L15.4 10.6H21L22.9 11.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Seat + knee pad */}
          <path d="M15 23.8V18.4H22.2" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="14.5" y="16.2" width="4.2" height="1.8" rx="0.7" fill="currentColor" />
        </svg>
      );

    case "band":
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          {/* Thick elastic loop */}
          <path
            d="M8.8 19.2L19.2 8.8C21.2 6.8 24.4 6.8 23.6 9.8C22.9 12.3 20.8 14.4 18.8 16.4L11.6 23.6C8.6 24.4 6.8 21.2 8.8 19.2Z"
            stroke="currentColor"
            strokeWidth="2.1"
            fill="currentColor"
            fillOpacity="0.18"
          />
          <path
            d="M4.6 9.6C5.4 6.6 8.6 6.8 10.6 8.8L19.2 17.4C21.2 19.4 21 22.6 18 23.4"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeDasharray="0.5 0"
            strokeOpacity="0.85"
          />
        </svg>
      );
  }
};

/** Sleek geometric MuscleAtlas brand emblem */
export const BrandLogo: React.FC<{ className?: string }> = ({ className = "w-7 h-7" }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <rect width="36" height="36" rx="10" fill="#181b22" stroke="#C9A474" strokeOpacity="0.55" strokeWidth="1.4" />
    {/* Stylized barbell + anatomical V-torso pulse mark */}
    <path d="M8.5 13V23M11.5 10.5V25.5" stroke="#C9A474" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M27.5 13V23M24.5 10.5V25.5" stroke="#C9A474" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M11.5 18H24.5" stroke="#F3F1EC" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M15.2 18L16.9 14.4L19.1 21.6L20.8 18" stroke="#E0C395" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
