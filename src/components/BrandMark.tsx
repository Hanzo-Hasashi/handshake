import React from "react";

interface BrandMarkProps {
  size?: number;
}

export function BrandMark({ size = 20 }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="22"
        height="22"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M6.5 17V10.75C6.5 8.67893 8.17893 7 10.25 7C12.3211 7 14 8.67893 14 10.75V17"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="square"
      />
      <path
        d="M10 17V12C10 9.92893 11.6789 8.25 13.75 8.25C15.8211 8.25 17.5 9.92893 17.5 12V17"
        stroke="#114B32"
        strokeWidth="1.6"
        strokeLinecap="square"
      />
    </svg>
  );
}
