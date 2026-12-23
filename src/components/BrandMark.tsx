import React from "react";

interface BrandMarkProps {
  size?: number;
}

/**
 * Custom geometric Handshake monogram:
 * Two solid interlocking forms that read simultaneously as clasped hands
 * meeting across a diagonal join and a balanced architectural "H".
 */
export function BrandMark({ size = 26 }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Left hand & pillar — Primary Ink */}
      <path
        d="M4.5 6.5C4.5 5.39543 5.39543 4.5 6.5 4.5H9.25C9.94036 4.5 10.5 5.05964 10.5 5.75V12.2H16.65C17.28 12.2 17.88 12.46 18.31 12.92L20.9 15.65C21.33 16.1 21.31 16.82 20.86 17.24L19.12 18.86C18.69 19.26 18.02 19.24 17.61 18.81L15.15 16.25H10.5V26.25C10.5 26.9404 9.94036 27.5 9.25 27.5H6.5C5.39543 27.5 4.5 26.6046 4.5 25.5V6.5Z"
        fill="currentColor"
      />
      {/* Right hand & pillar — Matte Cypress Seal */}
      <path
        d="M27.5 25.5C27.5 26.6046 26.6046 27.5 25.5 27.5H22.75C22.0596 27.5 21.5 26.9404 21.5 26.25V19.8H15.35C14.72 19.8 14.12 19.54 13.69 19.08L11.1 16.35C10.67 15.9 10.69 15.18 11.14 14.76L12.88 13.14C13.31 12.74 13.98 12.76 14.39 13.19L16.85 15.75H21.5V5.75C21.5 5.05964 22.0596 4.5 22.75 4.5H25.5C26.6046 4.5 27.5 5.39543 27.5 6.5V25.5Z"
        fill="var(--seal, #2B4C3F)"
      />
    </svg>
  );
}
