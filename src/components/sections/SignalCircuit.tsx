"use client";

import { useEffect, useRef } from "react";

type TraceDef = {
  id: string;
  d: string;
  // Approximate endpoint coordinates (used for proximity hover response & terminal pads)
  end: { x: number; y: number };
  pad: "via" | "dot" | "ring";
  width: number;
  duration: number;
  delay: number;
  dash: string;
  reverse?: boolean;
};

// Orthogonal + 45-degree chamfered electronic circuit traces radiating from the
// central KUM silicon die (x: 214..326, y: 176..264) on an open 540 x 440 canvas.
const TRACES: readonly TraceDef[] = [
  // Top bus (6 pins at x: 230, 246, 262, 278, 294, 310, y=176)
  { id: "t1", d: "M230 176V128L194 92H118", end: { x: 118, y: 92 }, pad: "via", width: 1.4, duration: 4.8, delay: 0.2, dash: "44 260" },
  { id: "t2", d: "M246 176V110L218 82V42", end: { x: 218, y: 42 }, pad: "dot", width: 1.25, duration: 4.1, delay: 1.4, dash: "34 230" },
  { id: "t3", d: "M262 176V64L286 40H342", end: { x: 342, y: 40 }, pad: "via", width: 1.4, duration: 5.2, delay: 0.7, dash: "48 270" },
  { id: "t4", d: "M278 176V116L318 76H396", end: { x: 396, y: 76 }, pad: "ring", width: 1.3, duration: 4.4, delay: 2.1, dash: "42 250", reverse: true },
  { id: "t5", d: "M294 176V138L344 88H434", end: { x: 434, y: 88 }, pad: "dot", width: 1.2, duration: 5.6, delay: 0.4, dash: "52 290" },
  { id: "t6", d: "M310 176V150L342 118H402L426 94", end: { x: 426, y: 94 }, pad: "via", width: 1.15, duration: 4.9, delay: 2.8, dash: "38 255" },

  // Right bus (4 pins at x=326, y: 196, 212, 228, 244)
  { id: "r1", d: "M326 196H396L432 160H498", end: { x: 498, y: 160 }, pad: "via", width: 1.4, duration: 4.6, delay: 1.1, dash: "46 270" },
  { id: "r2", d: "M326 212H458L484 186H514", end: { x: 514, y: 186 }, pad: "dot", width: 1.3, duration: 3.9, delay: 0.1, dash: "40 245" },
  { id: "r3", d: "M326 228H418L452 262H504", end: { x: 504, y: 262 }, pad: "ring", width: 1.4, duration: 5.1, delay: 1.8, dash: "50 280", reverse: true },
  { id: "r4", d: "M326 244H376L418 286V334", end: { x: 418, y: 334 }, pad: "via", width: 1.25, duration: 4.3, delay: 2.5, dash: "36 235" },

  // Bottom bus (6 pins at x: 230, 246, 262, 278, 294, 310, y=264)
  { id: "b1", d: "M230 264V306L186 350H108", end: { x: 108, y: 350 }, pad: "ring", width: 1.35, duration: 5.0, delay: 1.6, dash: "48 275" },
  { id: "b2", d: "M246 264V330L212 364V402", end: { x: 212, y: 402 }, pad: "via", width: 1.3, duration: 4.2, delay: 0.5, dash: "38 240", reverse: true },
  { id: "b3", d: "M262 264V372L286 396H348", end: { x: 348, y: 396 }, pad: "dot", width: 1.4, duration: 5.4, delay: 2.0, dash: "46 270" },
  { id: "b4", d: "M278 264V318L322 362H412", end: { x: 412, y: 362 }, pad: "via", width: 1.25, duration: 4.5, delay: 0.9, dash: "42 250" },
  { id: "b5", d: "M294 264V298L348 352V388", end: { x: 348, y: 388 }, pad: "dot", width: 1.15, duration: 4.7, delay: 3.0, dash: "34 225" },
  { id: "b6", d: "M310 264V292L362 344H448", end: { x: 448, y: 344 }, pad: "via", width: 1.35, duration: 5.3, delay: 1.3, dash: "50 285" },

  // Left bus (4 pins at x=214, y: 196, 212, 228, 244)
  { id: "l1", d: "M214 196H142L108 162H46", end: { x: 46, y: 162 }, pad: "via", width: 1.4, duration: 4.7, delay: 0.6, dash: "46 270" },
  { id: "l2", d: "M214 212H86L56 242H26", end: { x: 26, y: 242 }, pad: "dot", width: 1.3, duration: 4.0, delay: 2.2, dash: "42 250", reverse: true },
  { id: "l3", d: "M214 228H126L88 266H40", end: { x: 40, y: 266 }, pad: "ring", width: 1.35, duration: 5.2, delay: 1.0, dash: "48 275" },
  { id: "l4", d: "M214 244H162L122 284V316", end: { x: 122, y: 316 }, pad: "via", width: 1.25, duration: 4.4, delay: 2.7, dash: "36 235" },
];

// Secondary precision branch lines connected to the relay nodes for PCB depth
const BRANCHES: readonly string[] = [
  "M148 92L126 70H72",
  "M194 92V62H164",
  "M372 76L398 50H454",
  "M432 160V128H474",
  "M452 262V298H486",
  "M392 362L420 390H466",
  "M146 350V384H92",
  "M88 266V308H54",
  "M108 162V126H68",
];

// Small passive junction dots along traces
const JUNCTIONS: readonly { x: number; y: number }[] = [
  { x: 148, y: 92 },
  { x: 194, y: 92 },
  { x: 372, y: 76 },
  { x: 432, y: 160 },
  { x: 452, y: 262 },
  { x: 392, y: 362 },
  { x: 146, y: 350 },
  { x: 88, y: 266 },
  { x: 108, y: 162 },
];

// Pin positions matching the trace origins
const TOP_BOTTOM_PINS = [230, 246, 262, 278, 294, 310];
const SIDE_PINS = [196, 212, 228, 244];

// Secondary micro-IC satellite chips on top-left and bottom-right buses
const SATELLITE_CHIPS = [
  { x: 64, y: 108, w: 30, h: 18, pins: 3 },
  { x: 446, y: 294, w: 30, h: 18, pins: 3 },
];

type SignalCircuitProps = {
  label: string;
};

export function SignalCircuit({ label }: SignalCircuitProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const pulseTimeoutRef = useRef<number | null>(null);
  const traceRefs = useRef<(SVGPathElement | null)[]>([]);
  const padRefs = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motionQuery.matches;
    let isVisible = true;

    function clearHighlights() {
      for (const el of traceRefs.current) {
        if (el) el.style.opacity = "";
      }
      for (const el of padRefs.current) {
        if (el) el.style.opacity = "";
      }
    }

    function updatePausedState() {
      root?.classList.toggle("is-paused", reduced || !isVisible);
      if (reduced) {
        clearHighlights();
      }
    }

    function handlePointerMove(e: PointerEvent) {
      if (reduced || e.pointerType === "touch") return;
      const svg = root!.querySelector("svg");
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const px = ((e.clientX - rect.left) / rect.width) * 540;
      const py = ((e.clientY - rect.top) / rect.height) * 440;

      // Subtle CSS variable update for core proximity glow
      const coreDist = Math.hypot(px - 270, py - 220);
      const coreBoost = Math.max(0, 1 - coreDist / 160);
      root!.style.setProperty("--sc-core-boost", coreBoost.toFixed(3));

      // Highlight nearby traces and terminal pads smoothly
      for (let i = 0; i < TRACES.length; i++) {
        const end = TRACES[i].end;
        const dist = Math.hypot(px - end.x, py - end.y);
        const strength = Math.max(0, 1 - dist / 155);
        const eased = strength * strength;
        const tr = traceRefs.current[i];
        const pad = padRefs.current[i];
        if (tr) tr.style.opacity = (0.34 + eased * 0.56).toFixed(3);
        if (pad) pad.style.opacity = (0.65 + eased * 0.35).toFixed(3);
      }
    }

    function handlePointerLeave(e: PointerEvent) {
      if (e.pointerType === "touch") return;
      root!.style.setProperty("--sc-core-boost", "0");
      clearHighlights();
    }

    function handleClick() {
      if (reduced) return;
      root!.classList.remove("is-pulsing");
      // Force reflow so rapid clicks restart the outward signal burst cleanly
      void root!.offsetWidth;
      root!.classList.add("is-pulsing");
      if (pulseTimeoutRef.current !== null) {
        window.clearTimeout(pulseTimeoutRef.current);
      }
      pulseTimeoutRef.current = window.setTimeout(() => {
        root?.classList.remove("is-pulsing");
        pulseTimeoutRef.current = null;
      }, 950);
    }

    function handleMotionChange(e: MediaQueryListEvent) {
      reduced = e.matches;
      root!.classList.remove("is-pulsing");
      root!.style.setProperty("--sc-core-boost", "0");
      updatePausedState();
    }

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries[0]?.isIntersecting ?? true;
              updatePausedState();
            },
            { threshold: 0.05 },
          )
        : null;

    observer?.observe(root);
    root.addEventListener("pointermove", handlePointerMove, { passive: true });
    root.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    root.addEventListener("click", handleClick);
    motionQuery.addEventListener("change", handleMotionChange);
    updatePausedState();

    return () => {
      if (pulseTimeoutRef.current !== null) {
        window.clearTimeout(pulseTimeoutRef.current);
      }
      observer?.disconnect();
      root.removeEventListener("pointermove", handlePointerMove);
      root.removeEventListener("pointerleave", handlePointerLeave);
      root.removeEventListener("click", handleClick);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return (
    <figure ref={rootRef} className="signal-circuit" aria-label={label}>
      <svg
        className="signal-circuit-svg"
        viewBox="0 0 540 440"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        {/* Subtle concentric coordinate guides */}
        <circle
          cx="270"
          cy="220"
          r="152"
          stroke="#465467"
          strokeWidth="0.75"
          strokeDasharray="2 8"
          opacity="0.28"
        />
        <circle
          cx="270"
          cy="220"
          r="202"
          stroke="#465467"
          strokeWidth="0.75"
          strokeDasharray="1 10"
          opacity="0.18"
        />

        {/* Secondary fine branch traces */}
        <g stroke="#465467" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.55">
          {BRANCHES.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>

        {/* Primary circuit base traces */}
        {TRACES.map((trace, i) => (
          <path
            key={trace.id}
            ref={(el) => {
              traceRefs.current[i] = el;
            }}
            className="sc-trace-base"
            d={trace.d}
            stroke="#61728a"
            strokeWidth={trace.width}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}

        {/* Autonomous traveling signal pulses */}
        <g className="sc-signals">
          {TRACES.map((trace) => (
            <path
              key={`${trace.id}-sig`}
              className={trace.reverse ? "sc-signal sc-signal-rev" : "sc-signal"}
              d={trace.d}
              stroke="#9cc7ff"
              strokeWidth={trace.width + 0.55}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={trace.dash}
              style={{
                animationDuration: `${trace.duration}s`,
                animationDelay: `${-trace.delay}s`,
              }}
            />
          ))}
        </g>

        {/* Outward click burst layer */}
        <g className="sc-bursts">
          {TRACES.map((trace) => (
            <path
              key={`${trace.id}-burst`}
              className="sc-burst"
              d={trace.d}
              pathLength="100"
              stroke="#dcebff"
              strokeWidth={trace.width + 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </g>

        {/* Secondary micro-IC satellite chips */}
        {SATELLITE_CHIPS.map((chip) => (
          <g key={`${chip.x}-${chip.y}`}>
            <rect
              x={chip.x}
              y={chip.y}
              width={chip.w}
              height={chip.h}
              rx="3"
              fill="#252d39"
              stroke="#465467"
              strokeWidth="1"
            />
            <line
              x1={chip.x + 6}
              y1={chip.y + chip.h / 2}
              x2={chip.x + chip.w - 6}
              y2={chip.y + chip.h / 2}
              stroke="#61728a"
              strokeWidth="1"
              opacity="0.7"
            />
            {Array.from({ length: chip.pins }).map((_, idx) => {
              const px = chip.x + 7 + idx * 8;
              return (
                <g key={px} stroke="#465467" strokeWidth="1.2">
                  <line x1={px} y1={chip.y - 4} x2={px} y2={chip.y} />
                  <line x1={px} y1={chip.y + chip.h} x2={px} y2={chip.y + chip.h + 4} />
                </g>
              );
            })}
          </g>
        ))}

        {/* Branch junction dots */}
        {JUNCTIONS.map((j) => (
          <circle
            key={`${j.x}-${j.y}`}
            cx={j.x}
            cy={j.y}
            r="2.4"
            fill="#202630"
            stroke="#61728a"
            strokeWidth="1.2"
          />
        ))}

        {/* Terminal pads / vias */}
        {TRACES.map((trace, i) => (
          <g
            key={`${trace.id}-pad`}
            ref={(el) => {
              padRefs.current[i] = el;
            }}
            className="sc-pad"
          >
            {trace.pad === "via" ? (
              <circle
                cx={trace.end.x}
                cy={trace.end.y}
                r="4"
                fill="#202630"
                stroke="#9cc7ff"
                strokeWidth="1.3"
              />
            ) : trace.pad === "ring" ? (
              <>
                <circle
                  cx={trace.end.x}
                  cy={trace.end.y}
                  r="5.5"
                  fill="#202630"
                  stroke="#61728a"
                  strokeWidth="1.1"
                />
                <circle
                  cx={trace.end.x}
                  cy={trace.end.y}
                  r="2.2"
                  fill="#9cc7ff"
                />
              </>
            ) : (
              <circle
                cx={trace.end.x}
                cy={trace.end.y}
                r="2.8"
                fill="#9cc7ff"
              />
            )}
          </g>
        ))}

        {/* Central KUM processor core */}
        <g className="sc-core">
          {/* Outer frame around chip pins */}
          <rect
            x="206"
            y="168"
            width="128"
            height="104"
            rx="12"
            fill="#252d39"
            stroke="#465467"
            strokeWidth="1.1"
          />

          {/* Metallic pins connecting chip die to traces */}
          <g stroke="#9cc7ff" strokeWidth="2" strokeLinecap="round" opacity="0.65">
            {TOP_BOTTOM_PINS.map((x) => (
              <g key={`tb-${x}`}>
                <line x1={x} y1="168" x2={x} y2="176" />
                <line x1={x} y1="264" x2={x} y2="272" />
              </g>
            ))}
            {SIDE_PINS.map((y) => (
              <g key={`lr-${y}`}>
                <line x1="206" y1={y} x2="214" y2={y} />
                <line x1="326" y1={y} x2="334" y2={y} />
              </g>
            ))}
          </g>

          {/* Silicon die */}
          <rect
            className="sc-core-die"
            x="214"
            y="176"
            width="112"
            height="88"
            rx="8"
            fill="#2864b8"
            stroke="#9cc7ff"
            strokeWidth="1.2"
          />

          {/* Inner pin-1 orientation corner */}
          <circle cx="226" cy="188" r="2.2" fill="#dcebff" opacity="0.85" />
          <circle className="sc-core-led" cx="314" cy="188" r="2.2" fill="#9cc7ff" />

          {/* Clean etched brand wordmark */}
          <text
            x="270"
            y="228"
            textAnchor="middle"
            fill="#f4f5f7"
            className="sc-core-label"
          >
            KUM
          </text>
          <line
            x1="246"
            y1="242"
            x2="294"
            y2="242"
            stroke="#b9d4f8"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.7"
          />
        </g>
      </svg>
    </figure>
  );
}
