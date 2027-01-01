import { ImageResponse } from "next/og";
import { fullName } from "@/content/portfolio";

export const shareSize = { width: 1200, height: 630 };

/** The grid at its focus, the same figure the contact chapter resolves to. */
export function shareImage(title: string, detail: string) {
  const focus = { x: 930, y: 410 };
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, background: "#101113", color: "#f3f1e9" }}>
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", top: 0, left: 0 }}>
          {Array.from({ length: 13 }, (_, i) => {
            const x = 40 + i * 93;
            const end = focus.x + (x - focus.x) * (1 - 630 / focus.y);
            return <line key={i} x1={x} y1={0} x2={end} y2={630} stroke="#d1ff57" strokeOpacity={0.5} strokeWidth={1.5} />;
          })}
        </svg>
        <div style={{ display: "flex", fontSize: title.length > 18 ? 92 : 124, lineHeight: 1, letterSpacing: -4, maxWidth: 900 }}>{title}</div>
        <div style={{ display: "flex", fontSize: 34, maxWidth: 800 }}>{title === fullName ? detail : `${detail}. ${fullName}`}</div>
      </div>
    ),
    shareSize,
  );
}
