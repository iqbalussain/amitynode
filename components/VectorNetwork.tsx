/**
 * Original vector line-art: a small network diagram (monitor → switch →
 * access point / camera / phone) drawn in a single muted accent.
 * Lines carry .vector-line so GSAP ScrollTrigger can draw them on scroll;
 * without JS they render fully drawn.
 */
export default function VectorNetwork({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`vector-network ${className}`}
      viewBox="0 0 560 420"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* connecting lines */}
      <path className="vector-line" d="M120 300 H280 V210" />
      <path className="vector-line" d="M280 210 V110 H430" />
      <path className="vector-line" d="M280 210 H440 V300" />
      <path className="vector-line" d="M280 210 L150 120" />
      <path className="vector-line" d="M120 300 V360 H440" />
      {/* monitor */}
      <g className="vector-node">
        <rect x="60" y="258" width="120" height="76" rx="4" />
        <path d="M72 278h96M72 294h64M72 310h80" className="vector-faint" />
        <path d="M120 334v18M92 360h56" />
      </g>
      {/* switch */}
      <g className="vector-node">
        <rect x="228" y="186" width="104" height="48" rx="4" />
        {[248, 272, 296, 320].map((x) => (
          <circle key={x} cx={x} cy="210" r="4" className="vector-dot" />
        ))}
      </g>
      {/* access point + arcs */}
      <g className="vector-node">
        <ellipse cx="462" cy="110" rx="34" ry="12" />
        <path d="M438 84a34 34 0 0 1 48 0" className="vector-arc" />
        <path d="M424 66a54 54 0 0 1 76 0" className="vector-arc vector-arc-2" />
      </g>
      {/* camera */}
      <g className="vector-node">
        <path d="M404 286h72l-10 34h-52z" />
        <circle cx="440" cy="303" r="9" />
        <path d="M424 320 396 392M456 320l28 72" className="vector-faint" />
      </g>
      {/* phone */}
      <g className="vector-node">
        <rect x="122" y="78" width="56" height="104" rx="8" />
        <path d="M134 102h32M134 120h32M134 138h20" className="vector-faint" />
        <circle cx="150" cy="166" r="3" className="vector-dot" />
      </g>
      {/* junction pulses */}
      <circle cx="280" cy="210" r="5" className="vector-pulse" />
      <circle cx="120" cy="300" r="4" className="vector-pulse vector-pulse-2" />
      <circle cx="440" cy="300" r="4" className="vector-pulse vector-pulse-3" />
    </svg>
  );
}
