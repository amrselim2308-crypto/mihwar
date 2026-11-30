import React from 'react';

/**
 * Delicate classical Arabic corner flourish rendered in crisp 1px vector lines.
 */
export const CornerOrnament: React.FC<{
  position: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  className?: string;
}> = ({ position, className = '' }) => {
  const rotationMap: Record<typeof position, string> = {
    'top-left': 'rotate(0deg)',
    'top-right': 'scaleX(-1)',
    'bottom-left': 'scaleY(-1)',
    'bottom-right': 'scale(-1, -1)',
  };

  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 34 34"
      fill="none"
      aria-hidden="true"
      style={{ transform: rotationMap[position] }}
      className={`pointer-events-none select-none text-[#0B6E7A] dark:text-[#56C8CE] ${className}`}
    >
      <path
        d="M2 32V6C2 3.79086 3.79086 2 6 2H32"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeOpacity="0.82"
      />
      <path
        d="M6 26V8.5C6 7.11929 7.11929 6 8.5 6H26"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeOpacity="0.55"
      />
      <path
        d="M10.5 10.5L13.5 7.5L16.5 10.5L13.5 13.5L10.5 10.5Z"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeOpacity="0.7"
      />
      <circle cx="13.5" cy="10.5" r="1" fill="currentColor" fillOpacity="0.75" />
    </svg>
  );
};

/**
 * Minimalist geometric emblem symbolizing Time and the Edge of the Self-Evident.
 */
export const CoverTimeEmblem: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  return (
    <svg
      width="124"
      height="124"
      viewBox="0 0 124 124"
      fill="none"
      aria-hidden="true"
      className={`text-[#0B6E7A] dark:text-[#56C8CE] ${className}`}
    >
      {/* Outer celestial / time ring */}
      <circle
        cx="62"
        cy="62"
        r="52"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.5"
      />
      <circle
        cx="62"
        cy="62"
        r="45"
        stroke="currentColor"
        strokeWidth="0.7"
        strokeDasharray="2 3.5"
        strokeOpacity="0.55"
      />

      {/* Horizon line: the threshold ("حافة البديهي") */}
      <line
        x1="14"
        y1="62"
        x2="110"
        y2="62"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeOpacity="0.75"
      />

      {/* Hourglass / symmetry axis of reflection */}
      <path
        d="M44 30H80L62 62L80 94H44L62 62L44 30Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinejoin="round"
        strokeOpacity="0.82"
      />

      {/* Vertical axis & subtle compass points */}
      <line
        x1="62"
        y1="14"
        x2="62"
        y2="110"
        stroke="currentColor"
        strokeWidth="0.75"
        strokeOpacity="0.45"
      />

      {/* Center focal diamond */}
      <path
        d="M62 56.5L67.5 62L62 67.5L56.5 62L62 56.5Z"
        fill="#FFFDF8"
        className="dark:fill-[#0E2229]"
        stroke="currentColor"
        strokeWidth="1"
      />
      <circle cx="62" cy="62" r="1.6" fill="currentColor" />
      <circle cx="62" cy="14" r="1.5" fill="currentColor" fillOpacity="0.65" />
      <circle cx="62" cy="110" r="1.5" fill="currentColor" fillOpacity="0.65" />
    </svg>
  );
};

/**
 * Minimalist geometric emblem symbolizing Balance Scales & Road Horizon for Book 2.
 */
export const CoverScaleEmblem: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  return (
    <svg
      width="124"
      height="124"
      viewBox="0 0 124 124"
      fill="none"
      aria-hidden="true"
      className={`text-[#0B6E7A] dark:text-[#56C8CE] ${className}`}
    >
      <circle
        cx="62"
        cy="62"
        r="52"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.5"
      />
      <circle
        cx="62"
        cy="62"
        r="45"
        stroke="currentColor"
        strokeWidth="0.7"
        strokeDasharray="2 3.5"
        strokeOpacity="0.52"
      />
      <line
        x1="16"
        y1="84"
        x2="108"
        y2="84"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.7"
      />
      <line
        x1="62"
        y1="24"
        x2="62"
        y2="84"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.85"
      />
      <line
        x1="28"
        y1="40"
        x2="96"
        y2="40"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeOpacity="0.88"
      />
      <path
        d="M28 40L21 58H35L28 40Z"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeLinejoin="round"
        strokeOpacity="0.8"
      />
      <path
        d="M20 58C20 62 36 62 36 58"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeOpacity="0.85"
      />
      <path
        d="M96 40L89 58H103L96 40Z"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeLinejoin="round"
        strokeOpacity="0.8"
      />
      <path
        d="M88 58C88 62 104 62 104 58"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeOpacity="0.85"
      />
      <path
        d="M62 34L68 40L62 46L56 40L62 34Z"
        fill="#FFFDF8"
        className="dark:fill-[#0E2229]"
        stroke="currentColor"
        strokeWidth="1"
      />
      <circle cx="62" cy="40" r="1.5" fill="currentColor" />
      <circle cx="62" cy="24" r="1.6" fill="currentColor" fillOpacity="0.75" />
      <path
        d="M53 84L62 76L71 84"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.75"
      />
    </svg>
  );
};

/**
 * Minimalist geometric emblem symbolizing Equation Geometry & Buried Conduit Flow for Book 3.
 */
export const CoverEquationPipeEmblem: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  return (
    <svg
      width="124"
      height="124"
      viewBox="0 0 124 124"
      fill="none"
      aria-hidden="true"
      className={`text-[#0B6E7A] dark:text-[#56C8CE] ${className}`}
    >
      <circle
        cx="62"
        cy="62"
        r="52"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.5"
      />
      <circle
        cx="62"
        cy="62"
        r="45"
        stroke="currentColor"
        strokeWidth="0.7"
        strokeDasharray="2 3.5"
        strokeOpacity="0.52"
      />
      <line
        x1="16"
        y1="62"
        x2="108"
        y2="62"
        stroke="currentColor"
        strokeWidth="0.7"
        strokeDasharray="1.5 2.5"
        strokeOpacity="0.5"
      />
      <line
        x1="22"
        y1="71"
        x2="102"
        y2="71"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeOpacity="0.88"
      />
      <line
        x1="22"
        y1="83"
        x2="102"
        y2="83"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeOpacity="0.88"
      />
      <line
        x1="22"
        y1="68"
        x2="22"
        y2="86"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.78"
      />
      <line
        x1="102"
        y1="68"
        x2="102"
        y2="86"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.78"
      />
      <line
        x1="62"
        y1="68"
        x2="62"
        y2="86"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeOpacity="0.68"
      />
      <path
        d="M26 77 C38 74.5, 48 79.5, 62 77 C76 74.5, 86 79.5, 98 77"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeOpacity="0.72"
      />
      <line
        x1="62"
        y1="20"
        x2="62"
        y2="96"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeOpacity="0.52"
      />
      <path
        d="M32 62 C38 30, 86 30, 92 62"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.85"
      />
      <path
        d="M40 62 L62 27 L84 62"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeOpacity="0.68"
        strokeLinejoin="round"
      />
      <path
        d="M62 56.5L67.5 62L62 67.5L56.5 62L62 56.5Z"
        fill="#FFFDF8"
        className="dark:fill-[#0E2229]"
        stroke="currentColor"
        strokeWidth="1"
      />
      <circle cx="62" cy="62" r="1.5" fill="currentColor" />
      <circle cx="62" cy="27" r="1.5" fill="currentColor" fillOpacity="0.75" />
      <circle cx="62" cy="77" r="1.4" fill="currentColor" fillOpacity="0.8" />
    </svg>
  );
};

/**
 * Minimalist geometric emblem symbolizing Navigational Compass & Shifting Fog Contours for Book 4.
 */
export const CoverCompassFogEmblem: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  return (
    <svg
      width="124"
      height="124"
      viewBox="0 0 124 124"
      fill="none"
      aria-hidden="true"
      className={`text-[#0B6E7A] dark:text-[#56C8CE] ${className}`}
    >
      <circle
        cx="62"
        cy="62"
        r="52"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.5"
      />
      <circle
        cx="62"
        cy="62"
        r="45"
        stroke="currentColor"
        strokeWidth="0.7"
        strokeDasharray="2 3.5"
        strokeOpacity="0.52"
      />
      <path
        d="M22 48 C36 44, 50 52, 62 48 C74 44, 88 52, 102 48"
        stroke="currentColor"
        strokeWidth="0.75"
        strokeDasharray="2.5 2.5"
        strokeOpacity="0.55"
      />
      <path
        d="M20 76 C35 80, 49 72, 62 76 C75 80, 89 72, 104 76"
        stroke="currentColor"
        strokeWidth="0.75"
        strokeDasharray="2.5 2.5"
        strokeOpacity="0.55"
      />
      <line
        x1="62"
        y1="18"
        x2="62"
        y2="106"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeOpacity="0.65"
      />
      <line
        x1="18"
        y1="62"
        x2="106"
        y2="62"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeOpacity="0.65"
      />
      <path
        d="M62 24 L68 56 L100 62 L68 68 L62 100 L56 68 L24 62 L56 56 Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinejoin="round"
        strokeOpacity="0.88"
      />
      <line
        x1="40"
        y1="40"
        x2="84"
        y2="84"
        stroke="currentColor"
        strokeWidth="0.7"
        strokeOpacity="0.5"
      />
      <line
        x1="84"
        y1="40"
        x2="40"
        y2="84"
        stroke="currentColor"
        strokeWidth="0.7"
        strokeOpacity="0.5"
      />
      <circle
        cx="62"
        cy="62"
        r="9.5"
        fill="#FFFDF8"
        className="dark:fill-[#0E2229]"
        stroke="currentColor"
        strokeWidth="0.95"
      />
      <path
        d="M62 56.5L67.5 62L62 67.5L56.5 62L62 56.5Z"
        fill="#FFFDF8"
        className="dark:fill-[#0E2229]"
        stroke="currentColor"
        strokeWidth="0.9"
      />
      <circle cx="62" cy="62" r="1.6" fill="currentColor" />
      <circle cx="62" cy="18" r="1.5" fill="currentColor" fillOpacity="0.75" />
      <circle cx="62" cy="106" r="1.5" fill="currentColor" fillOpacity="0.75" />
    </svg>
  );
};

/**
 * Minimalist geometric emblem symbolizing Calm Roots & Still Horizon After the Storm for Book 5.
 */
export const CoverStormCalmEmblem: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  return (
    <svg
      width="124"
      height="124"
      viewBox="0 0 124 124"
      fill="none"
      aria-hidden="true"
      className={`text-[#0B6E7A] dark:text-[#56C8CE] ${className}`}
    >
      <circle
        cx="62"
        cy="62"
        r="52"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.5"
      />
      <circle
        cx="62"
        cy="62"
        r="45"
        stroke="currentColor"
        strokeWidth="0.7"
        strokeDasharray="2 3.5"
        strokeOpacity="0.52"
      />
      {/* Still ground horizon */}
      <line
        x1="18"
        y1="68"
        x2="106"
        y2="68"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeOpacity="0.8"
      />
      {/* Gentle settling ripple lines beneath horizon */}
      <path
        d="M26 75 C40 72.5, 50 77.5, 62 75 C74 72.5, 84 77.5, 98 75"
        stroke="currentColor"
        strokeWidth="0.7"
        strokeOpacity="0.52"
      />
      {/* Deep mirrored roots below the soil line */}
      <line
        x1="62"
        y1="68"
        x2="62"
        y2="96"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.82"
      />
      <path
        d="M62 72 L46 88"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeOpacity="0.72"
      />
      <path
        d="M62 72 L78 88"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeOpacity="0.72"
      />
      <path
        d="M62 82 L52 93"
        stroke="currentColor"
        strokeWidth="0.75"
        strokeOpacity="0.6"
      />
      <path
        d="M62 82 L72 93"
        stroke="currentColor"
        strokeWidth="0.75"
        strokeOpacity="0.6"
      />
      {/* Steady rising stem & serene geometric crown above horizon */}
      <line
        x1="62"
        y1="24"
        x2="62"
        y2="68"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeOpacity="0.9"
      />
      <path
        d="M62 46 C50 44, 42 36, 40 28 C49 29, 57 36, 62 46 Z"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeLinejoin="round"
        strokeOpacity="0.78"
      />
      <path
        d="M62 46 C74 44, 82 36, 84 28 C75 29, 67 36, 62 46 Z"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeLinejoin="round"
        strokeOpacity="0.78"
      />
      {/* Focal threshold diamond at horizon center */}
      <path
        d="M62 62.5L67.5 68L62 73.5L56.5 68L62 62.5Z"
        fill="#FFFDF8"
        className="dark:fill-[#0E2229]"
        stroke="currentColor"
        strokeWidth="1"
      />
      <circle cx="62" cy="68" r="1.5" fill="currentColor" />
      <circle cx="62" cy="24" r="1.6" fill="currentColor" fillOpacity="0.8" />
      <circle cx="62" cy="96" r="1.4" fill="currentColor" fillOpacity="0.65" />
    </svg>
  );
};

/**
 * Calm ornamental divider used between chapters, section headings, and reflective pauses.
 */
export const OrnamentalDivider: React.FC<{
  compact?: boolean;
  className?: string;
}> = ({ compact = false, className = '' }) => {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-3 text-[#0B6E7A] dark:text-[#56C8CE] ${
        compact ? 'my-4' : 'my-6'
      } ${className}`}
    >
      <span className="h-px flex-1 max-w-[96px] bg-gradient-to-l from-[#2CB1B8]/60 dark:from-[#56C8CE]/55 to-transparent" />
      <svg
        width="26"
        height="12"
        viewBox="0 0 26 12"
        fill="none"
        className="shrink-0"
      >
        <path
          d="M13 1.5L17.5 6L13 10.5L8.5 6L13 1.5Z"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.85"
        />
        <circle cx="13" cy="6" r="1.1" fill="currentColor" />
        <circle cx="3" cy="6" r="1" fill="currentColor" fillOpacity="0.55" />
        <circle cx="23" cy="6" r="1" fill="currentColor" fillOpacity="0.55" />
      </svg>
      <span className="h-px flex-1 max-w-[96px] bg-gradient-to-r from-[#C8A878]/65 dark:from-[#DFC394]/55 to-transparent" />
    </div>
  );
};

/**
 * Minimalist geometric emblem symbolizing Home, Soul & Building in Silence for the Dedication Book.
 */
export const CoverDedicationEmblem: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  return (
    <svg
      width="124"
      height="124"
      viewBox="0 0 124 124"
      fill="none"
      aria-hidden="true"
      className={`text-[#0B6E7A] dark:text-[#56C8CE] ${className}`}
    >
      <circle
        cx="62"
        cy="62"
        r="52"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.5"
      />
      <circle
        cx="62"
        cy="62"
        r="45"
        stroke="currentColor"
        strokeWidth="0.7"
        strokeDasharray="2 3.5"
        strokeOpacity="0.52"
      />
      <path
        d="M62 26 C48 38, 40 50, 40 62 C40 76, 50 86, 62 96 C74 86, 84 76, 84 62 C84 50, 76 38, 62 26 Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.8"
        fill="currentColor"
        fillOpacity="0.08"
      />
      <circle
        cx="62"
        cy="62"
        r="8"
        stroke="currentColor"
        strokeWidth="0.9"
        fill="#FFFDF8"
        className="dark:fill-[#0E2229]"
      />
      <circle cx="62" cy="62" r="2" fill="currentColor" />
    </svg>
  );
};

/**
  * Minimalist geometric emblem symbolizing Greenhouse, Structure & Plant Sprout for Book 7 (الزراعة التي أعرفها).
  */
export const CoverGreenhouseEmblem: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  return (
    <svg
      width="124"
      height="124"
      viewBox="0 0 124 124"
      fill="none"
      aria-hidden="true"
      className={`text-[#2D6A4F] dark:text-[#52B788] ${className}`}
    >
      <circle
        cx="62"
        cy="62"
        r="52"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.5"
      />
      <circle
        cx="62"
        cy="62"
        r="45"
        stroke="currentColor"
        strokeWidth="0.7"
        strokeDasharray="2 3.5"
        strokeOpacity="0.52"
      />
      {/* Greenhouse Arch Roof Structure */}
      <path
        d="M36 74 V52 L62 36 L88 52 V74 H36 Z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.06"
      />
      {/* Multi-span arch hint */}
      <path
        d="M48 74 V56 L62 48 L76 56 V74"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeOpacity="0.7"
      />
      {/* Central Sprout */}
      <path
        d="M62 74 V62 C62 56 68 54 72 52 C68 54 62 52 62 48 C62 52 56 54 52 52 C56 54 62 56 62 62 Z"
        fill="currentColor"
        fillOpacity="0.85"
      />
      <line x1="42" y1="74" x2="82" y2="74" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
};

