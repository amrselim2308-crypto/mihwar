import React from 'react';

interface MihwarBrandIconProps {
  className?: string;
}

/**
 * Geometric Mihwar ("مِحور") brand mark combining a navigational axis ring
 * with a coastal turquoise-to-sand horizon wave.
 */
export const MihwarBrandIcon: React.FC<MihwarBrandIconProps> = ({
  className = 'w-9 h-9',
}) => {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-[#0B6E7A] via-[#1C9EA8] to-[#56C8CE] text-white shadow-xs ring-1 ring-[#D9BE94]/60 shrink-0 ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 36 36"
        fill="none"
        className="w-[62%] h-[62%]"
      >
        {/* Outer compass ring */}
        <circle
          cx="18"
          cy="18"
          r="13"
          stroke="#F7ECD8"
          strokeWidth="1.6"
          strokeOpacity="0.92"
        />
        {/* Cardinal axis cross */}
        <path
          d="M18 3.5V9.5M18 26.5V32.5M3.5 18H9.5M26.5 18H32.5"
          stroke="#F7ECD8"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Gentle sea wave inside axis */}
        <path
          d="M9.5 19.5C12 16.8 14.5 16.8 18 19.5C21.5 22.2 24 22.2 26.5 19.5"
          stroke="#FFFFFF"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        {/* Center focal diamond in warm Maldives sand */}
        <circle cx="18" cy="14" r="2.2" fill="#F3DFBC" />
      </svg>
    </span>
  );
};
