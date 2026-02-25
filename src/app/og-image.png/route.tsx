import { ImageResponse } from "next/og";

export const runtime = "edge";

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 1200,
          height: 630,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#c0c0c0",
          backgroundImage:
            "repeating-conic-gradient(#a0a0a0 0% 25%, #c0c0c0 0% 50%)",
          backgroundSize: "4px 4px",
          fontFamily: "monospace",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            backgroundColor: "#fff",
            border: "4px solid #000",
            padding: "40px 60px",
          }}
        >
          <svg
            width="128"
            height="128"
            viewBox="0 0 32 32"
          >
            <rect x="4" y="2" width="24" height="20" rx="2" fill="#000" />
            <rect x="6" y="4" width="20" height="14" fill="#c0c0c0" />
            <rect x="10" y="7" width="3" height="3" fill="#000" />
            <rect x="19" y="7" width="3" height="3" fill="#000" />
            <rect x="11" y="12" width="1" height="1" fill="#000" />
            <rect x="20" y="12" width="1" height="1" fill="#000" />
            <rect x="12" y="13" width="8" height="1" fill="#000" />
            <rect x="10" y="22" width="12" height="2" fill="#000" />
            <rect x="8" y="24" width="16" height="2" fill="#000" />
          </svg>
          <div
            style={{
              fontSize: 48,
              fontWeight: "bold",
              marginTop: 20,
              color: "#000",
            }}
          >
            Infinite Desk
          </div>
          <div
            style={{
              fontSize: 24,
              marginTop: 12,
              color: "#333",
            }}
          >
            Classic Mac OS on an Infinite Canvas
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
