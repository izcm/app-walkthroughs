// SWH brand accent, not hubben's
const swh = { accent: "#8bb9ee" };

// fades in after `delay` seconds ("both" keeps it hidden until then)
const fadeInAfter = (delay: number) => ({
  animation: `fadeIn 0.8s ease-out ${delay}s both`,
});

// SWH ending: title from the left, then tagline, then logo + swh.no
export function EndCard() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        alignItems: "center",
        justifyContent: "center",
        gap: "1.5rem",
        overflow: "hidden",
        background: "var(--ground)",
        color: "var(--fg)",
      }}
    >
      {/* title, comes in from the left after the last text left to the right */}
      <h1
        className="slide-in-left"
        style={{
          margin: 0,
          fontFamily: '"Newsreader", serif',
          fontSize: "6rem",
          fontWeight: 400,
          lineHeight: 1.25,
        }}
      >
        SWH{" "}
        <span
          style={{
            color: swh.accent,
            fontFamily: '"Cormorant Garamond", serif',
          }}
        >
          Studio.
        </span>
      </h1>

      {/* tagline */}
      <p
        style={{
          margin: 0,
          fontFamily: '"Inter", sans-serif',
          fontSize: "2rem",
          fontWeight: 300,
          ...fadeInAfter(0.8),
        }}
      >
        Skreddersydd programvare for din bedrift.
      </p>

      {/* logo + site */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "1rem",
          marginTop: "3rem",
          fontFamily: '"Inter", sans-serif',
          fontSize: "1.5rem",
          fontWeight: 300,
          color: "var(--muted)",
          ...fadeInAfter(1.8),
        }}
      >
        <SwhLogo size={64} />
        swh.no
      </div>
    </div>
  );
}

// the SWH cube logo (swh-landing/public/favicon.svg), brand colors kept as is
function SwhLogo({ size }: { size: number }) {
  return (
    <svg viewBox="-25.4 -8 430 430" width={size} height={size}>
      {/* small cube: just its three faces */}
      <g transform="translate(94.79, 132.36)">
        <polygon
          points="0,44.2 94.79,88.4 94.79,206.89 0,162.69"
          fill="#5983b0"
        />
        <polygon
          points="94.79,88.4 189.58,44.2 189.58,162.69 94.79,206.89"
          fill="#76a2d0"
        />
        <polygon
          points="0,44.2 94.79,0 189.58,44.2 94.79,88.4"
          fill="#b5d9fb"
        />
      </g>

      {/* big cube: one even outline */}
      <g
        fill="none"
        stroke="#95c2f1"
        strokeWidth={16}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <polygon points="0,88.4 189.58,0 379.17,88.4 189.58,176.81" />
        <polyline points="0,88.4 0,325.38 189.58,413.79 379.17,325.38 379.17,88.4" />
        <line x1="189.58" y1="176.81" x2="189.58" y2="413.79" />
      </g>
    </svg>
  );
}
