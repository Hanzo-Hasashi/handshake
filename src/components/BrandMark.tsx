import React from "react";

interface BrandMarkProps {
  size?: number;
  variant?: "seal" | "ink";
}

export function BrandMark({ size = 30, variant = "seal" }: BrandMarkProps) {
  const bg = variant === "seal" ? "#0F5132" : "#141411";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="9" fill={bg} />
      <rect
        x="2.5"
        y="2.5"
        width="31"
        height="31"
        rx="6.8"
        stroke="rgba(253, 252, 249, 0.24)"
        strokeWidth="1"
      />
      {/* Interlocking twin arches representing two parties sealed in trust */}
      <path
        d="M11 25V16.5C11 13.4624 13.4624 11 16.5 11C19.5376 11 22 13.4624 22 16.5V25"
        stroke="#FDFCF9"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M15.5 25V18C15.5 14.9624 17.9624 12.5 21 12.5C24.0376 12.5 26.5 14.9624 26.5 18V25"
        stroke="#E6D5B8"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <line
        x1="9.5"
        y1="25"
        x2="27.5"
        y2="25"
        stroke="#FDFCF9"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}
