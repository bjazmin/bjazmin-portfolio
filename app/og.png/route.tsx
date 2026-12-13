import { ImageResponse } from "next/og";
import { profile, launch } from "../content";

// The preview card LinkedIn, Slack and iMessage show when someone shares the link.
// A route handler rendered once at build time into out/og.png, from content.ts, so it never drifts from the page.
// (Next's opengraph-image file convention would write a file with no extension, which static hosts may serve
// with the wrong content type, and a page that sets its own openGraph would lose it.)
export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#17121c", color: "#efe9f5" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 34, color: "#c9b6ff" }}>{profile.name}</div>
          <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1, letterSpacing: -3, marginTop: 28, maxWidth: 900 }}>{profile.headline}</div>
        </div>
        <div style={{ display: "flex", gap: 96, alignItems: "flex-end", borderTop: "2px solid #efe9f544", paddingTop: 32 }}>
          {launch.figures.map((f) => (
            <div key={f.unit} style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 56, fontWeight: 700, color: "#c9b6ff" }}>{f.value}</div>
              <div style={{ fontSize: 26, color: "#a99db6" }}>{f.unit}</div>
            </div>
          ))}
          <div style={{ fontSize: 26, color: "#a99db6", marginLeft: "auto", paddingBottom: 4 }}>{`Australia launch, ${launch.year}`}</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
