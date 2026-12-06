import type { ReactNode } from "react";
import type { GarmentType } from "@/lib/catalog";

function parseHex(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  const full = value.length === 3 ? value.split("").map((c) => c + c).join("") : value;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function mix(hex: string, target: number, amount: number): string {
  const channels = parseHex(hex).map((c) => Math.round(c + (target - c) * amount));
  return `#${channels.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

function isDark(hex: string): boolean {
  const [r, g, b] = parseHex(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.3;
}

// Tmavé barvy se pro detaily zesvětlují, aby švy zůstaly vidět.
function tone(hex: string, amount: number): string {
  return isDark(hex) ? mix(hex, 255, amount) : mix(hex, 0, amount);
}

interface DetailColors {
  accent: string;
  line: string;
}

interface Shape {
  body: string[];
  detail: (colors: DetailColors) => ReactNode;
}

const RIB_X = [130, 140, 150, 160, 170, 180, 190, 200, 210, 220, 230, 240, 250, 260, 270];

const SHAPES: Record<GarmentType, Shape> = {
  tshirt: {
    body: ["M140 92 L98 108 L48 176 L92 206 L122 178 L122 402 L278 402 L278 178 L308 206 L352 176 L302 108 L260 92 Q200 138 140 92 Z"],
    detail: ({ accent, line }) => (
      <>
        <path d="M140 92 Q200 138 260 92 Q200 118 140 92 Z" fill={accent} stroke={line} strokeWidth="2" />
        <path d="M140 92 L122 178 M260 92 L278 178" stroke={line} strokeWidth="1.5" fill="none" />
        <path d="M122 386 H278" stroke={line} strokeWidth="1.5" fill="none" />
      </>
    ),
  },
  hoodie: {
    body: [
      "M136 96 L86 118 L44 330 L92 342 L122 214 L122 412 L278 412 L278 214 L308 342 L356 330 L314 118 L264 96 Q200 150 136 96 Z",
      "M132 104 C128 34 272 34 268 104 Q236 158 200 164 Q164 158 132 104 Z",
    ],
    detail: ({ accent, line }) => (
      <>
        <path d="M152 102 C154 66 246 66 248 102 Q226 142 200 146 Q174 142 152 102 Z" fill={accent} stroke={line} strokeWidth="2" />
        <path d="M188 152 L186 220 M212 152 L214 220" stroke={line} strokeWidth="3" fill="none" />
        <path d="M150 322 L250 322 L264 388 L136 388 Z" fill="none" stroke={line} strokeWidth="2" />
        <path d="M122 396 H278 M52 306 L100 318 M348 306 L300 318" stroke={line} strokeWidth="1.5" fill="none" />
      </>
    ),
  },
  knit: {
    body: ["M140 96 L94 114 L56 336 L100 346 L122 208 L122 398 L278 398 L278 208 L300 346 L344 336 L306 114 L260 96 Q200 134 140 96 Z"],
    detail: ({ accent, line }) => (
      <>
        <path d="M142 98 Q200 140 258 98" stroke={accent} strokeWidth="11" fill="none" />
        <path d="M122 376 H278 V398 H122 Z" fill={accent} stroke={line} strokeWidth="1.5" />
        {RIB_X.map((x) => (
          <path key={x} d={`M${x} 378 V396`} stroke={line} strokeWidth="1" opacity=".6" />
        ))}
        <path d="M56 336 L100 346 L104 322 L60 312 Z M344 336 L300 346 L296 322 L340 312 Z" fill={accent} stroke={line} strokeWidth="1.5" />
        <path d="M140 96 L122 208 M260 96 L278 208" stroke={line} strokeWidth="1.5" fill="none" />
      </>
    ),
  },
  jacket: {
    body: ["M138 94 L88 114 L48 368 L96 376 L122 206 L122 392 L278 392 L278 206 L304 376 L352 368 L312 114 L262 94 L200 128 Z"],
    detail: ({ accent, line }) => (
      <>
        <path d="M138 94 L150 68 Q200 90 250 68 L262 94 L200 128 Z" fill={accent} stroke={line} strokeWidth="2" />
        <path d="M200 128 V392" stroke={line} strokeWidth="2.5" strokeDasharray="5 4" fill="none" />
        <path d="M122 372 H278 V392 H122 Z" fill={accent} stroke={line} strokeWidth="1.5" />
        <path d="M48 368 L96 376 L99 352 L52 342 Z M352 368 L304 376 L301 352 L348 342 Z" fill={accent} stroke={line} strokeWidth="1.5" />
        <path d="M140 290 L176 296 M260 290 L224 296" stroke={line} strokeWidth="2" fill="none" />
      </>
    ),
  },
  trousers: {
    body: ["M128 70 L272 70 L296 424 L214 424 L200 196 L186 424 L104 424 Z"],
    detail: ({ accent, line }) => (
      <>
        <path d="M128 70 H272 V98 H128 Z" fill={accent} stroke={line} strokeWidth="1.5" />
        <path d="M200 98 V196" stroke={line} strokeWidth="1.5" fill="none" />
        <path d="M134 104 Q160 122 168 162 M266 104 Q240 122 232 162" stroke={line} strokeWidth="1.5" fill="none" />
        <path d="M150 210 L146 420 M250 210 L254 420" stroke={line} strokeWidth="1" opacity=".5" fill="none" />
        <circle cx="200" cy="112" r="3" fill={line} />
      </>
    ),
  },
  dress: {
    body: ["M168 66 Q200 104 232 66 L262 82 L268 168 L252 190 L312 432 L88 432 L148 190 L132 168 L138 82 Z"],
    detail: ({ accent, line }) => (
      <>
        <path d="M168 66 Q200 104 232 66" stroke={accent} strokeWidth="6" fill="none" />
        <path d="M148 190 Q200 206 252 190" stroke={line} strokeWidth="1.5" fill="none" />
        <path d="M176 204 L150 430 M200 206 V432 M224 204 L250 430" stroke={line} strokeWidth="1" opacity=".45" fill="none" />
      </>
    ),
  },
};

interface GarmentArtProps {
  type: GarmentType;
  color: string;
  className?: string;
}

export function GarmentArt({ type, color, className }: GarmentArtProps) {
  const shape = SHAPES[type];
  const gradientId = `ga-${type}-${color.replace("#", "")}`;
  const accent = tone(color, 0.14);
  const line = tone(color, 0.28);

  return (
    <svg viewBox="0 0 400 480" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".24" />
          <stop offset=".55" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".16" />
        </linearGradient>
      </defs>
      <ellipse cx="200" cy="452" rx="128" ry="9" fill="#000" opacity=".07" />
      <g strokeLinejoin="round" strokeLinecap="round">
        {shape.body.map((d, i) => (
          <path key={`b${i}`} d={d} fill={color} stroke={line} strokeWidth="2" />
        ))}
        {shape.detail({ accent, line })}
        {shape.body.map((d, i) => (
          <path key={`s${i}`} d={d} fill={`url(#${gradientId})`} />
        ))}
      </g>
    </svg>
  );
}
