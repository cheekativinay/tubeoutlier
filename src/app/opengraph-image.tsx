import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "TubeOutlier — YouTube Feed Thumbnail Tester & Outlier Finder";
export const size = {
  width: 1200,
  height: 630,
};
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
          backgroundColor: "#09090B",
          color: "#FAFAFA",
          padding: "64px",
          border: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "10px",
              backgroundColor: "#FF0033",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "24px",
              fontWeight: 800,
              color: "#FFFFFF",
            }}
          >
            T
          </div>
          <span style={{ fontSize: "28px", fontWeight: 700, letterSpacing: "-0.02em" }}>
            TubeOutlier
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "920px" }}>
          <div
            style={{
              fontSize: "62px",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
            }}
          >
            Test thumbnails in real YouTube feeds before you publish.
          </div>
          <div style={{ fontSize: "26px", color: "#A1A1AA", lineHeight: 1.4 }}>
            390px Mobile · Desktop Grid · Sidebar · A/B Compare · Outlier Finder
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#A1A1AA",
          }}
        >
          <span>100% client-side Feed Tester</span>
          <span style={{ color: "#FAFAFA", fontWeight: 600 }}>
            Unpublished thumbnails never leave your device
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
