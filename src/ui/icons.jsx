/* One icon family: 24px grid, 2px round strokes, currentColor. */
const base = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
};

/* Points "back": mirrored in RTL by the .icon-dir class (see index.css). */
export const ChevronBack = () => (
  <svg {...base} className="icon-dir"><path d="M15 5l-7 7 7 7" /></svg>
);
export const ChevronForward = () => (
  <svg {...base} className="icon-dir"><path d="M9 5l7 7-7 7" /></svg>
);
export const Plus = () => (
  <svg {...base}><path d="M12 5v14M5 12h14" /></svg>
);
export const Minus = () => (
  <svg {...base}><path d="M5 12h14" /></svg>
);
export const Trash = () => (
  <svg {...base}>
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 001 1h8a1 1 0 001-1l1-12M9 7V4h6v3" />
  </svg>
);
export const Grip = () => (
  <svg {...base}><path d="M5 8h14M5 12h14M5 16h14" /></svg>
);
export const LogOut = () => (
  <svg {...base} className="icon-dir">
    <path d="M10 4H6a1 1 0 00-1 1v14a1 1 0 001 1h4M15 8l4 4-4 4M19 12H9" />
  </svg>
);
export const Play = () => (
  <svg {...base}><path d="M8 5.5v13l10-6.5-10-6.5z" /></svg>
);
export const Sliders = () => (
  <svg {...base}><path d="M5 7h9M18 7h1M5 17h1M10 17h9M16 5v4M8 15v4" /></svg>
);
export const Check = () => (
  <svg {...base}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);

/* The Chalk mark: a cast plate seen head-on, opened into a C, with a tab of
   yellow marking tape in the gap. Same drawing as public/icon.svg. */
export const Logo = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 512 512" aria-hidden="true" focusable="false">
    <rect width="512" height="512" rx="112" fill="#16171A" />
    <circle cx="256" cy="256" r="166" fill="none" stroke="#EFEDE6" strokeWidth="60"
      strokeDasharray="860 183" transform="rotate(31.5 256 256)" />
    <circle cx="256" cy="256" r="96" fill="none" stroke="#5A5E66" strokeWidth="8" />
    <circle cx="256" cy="256" r="34" fill="#2A2C30" stroke="#9AA0A8" strokeWidth="8" />
    <rect x="388" y="226" width="68" height="60" rx="8" fill="#F2C230" />
  </svg>
);
