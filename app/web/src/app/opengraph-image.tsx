import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Memora — calm spaced repetition";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#f6f4ef",
          color: "#211e19",
          fontFamily: "Georgia, 'Times New Roman', serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            fontFamily: "system-ui, sans-serif",
            fontSize: 34,
            fontWeight: 600,
            letterSpacing: "-0.03em",
          }}
        >
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              background: "#4f7a66",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#ffffff",
              fontSize: 28,
            }}
          >
            M
          </div>
          Memora
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              fontSize: 72,
              lineHeight: 1.05,
              letterSpacing: "-0.04em",
              maxWidth: 900,
            }}
          >
            Remember with calm.
          </div>
          <div
            style={{
              fontFamily: "system-ui, sans-serif",
              fontSize: 28,
              color: "#8c8578",
              maxWidth: 760,
              lineHeight: 1.35,
            }}
          >
            Spaced repetition flashcards without the noise.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            fontFamily: "system-ui, sans-serif",
            fontSize: 22,
            color: "#3c5e4f",
            fontWeight: 600,
          }}
        >
          Spaced repetition · Daily reviews · Quiet UI
        </div>
      </div>
    ),
    { ...size },
  );
}
