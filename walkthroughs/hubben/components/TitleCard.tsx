// big Hubben logo box, centered over the page
export function TitleCard() {
  return (
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        background: "var(--ground)",
      }}
    >
      <div
        className="slide-in-up"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "2rem",
          padding: "4rem 6rem",
          background: "var(--raised)",
          border: "2px solid var(--accent)",
          borderRadius: 24,
          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.35)",
        }}
      >
        <svg
          viewBox="0 0 24 24"
          width={120}
          height={120}
          fill="#7fb0ff"
          stroke="#7fb0ff"
          strokeWidth={1}
          strokeLinejoin="round"
        >
          <polygon points="3,20.5 6.5,20.5 12.5,3.5 9,3.5" />
          <polygon points="11.5,20.5 15,20.5 21,3.5 17.5,3.5" />
        </svg>
        <span
          style={{
            color: "white",
            fontSize: "7rem",
            fontWeight: 800,
            letterSpacing: "0.04em",
          }}
        >
          HUBBEN
        </span>
      </div>
    </div>
  );
}
