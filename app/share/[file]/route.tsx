import { ImageResponse } from "next/og";
import { fullName, projects, site } from "@/content/portfolio";
import { shareSize } from "@/lib/share";

/* Ordinary .png files, not Next's opengraph-image convention: those addresses
   have no extension, and a file host would not know that they are images. */
export const dynamic = "force-static";
export const dynamicParams = false;

const cards = new Map([
  ["home.png", { title: fullName, detail: site.role }],
  ...projects.map((p) => [`${p.slug}.png`, { title: p.title, detail: `${p.discipline}. ${fullName}` }] as const),
]);

export const generateStaticParams = () => [...cards.keys()].map((file) => ({ file }));

/** The grid at its focus, the same figure the contact chapter resolves to. */
export async function GET(_: Request, { params }: RouteContext<"/share/[file]">) {
  const { title, detail } = cards.get((await params).file)!;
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
        <div style={{ display: "flex", fontSize: 34, maxWidth: 800 }}>{detail}</div>
      </div>
    ),
    shareSize,
  );
}
