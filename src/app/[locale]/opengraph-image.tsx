import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

const COPY: Record<string, { line1: string; line2: string; sub: string }> = {
  en: {
    line1: "Anything you need.",
    line2: "Everything digital.",
    sub: "INDEPENDENT DIGITAL SOLUTIONS STUDIO",
  },
  de: {
    line1: "Was auch immer Sie brauchen.",
    line2: "Alles rund ums Digitale.",
    sub: "UNABHÄNGIGES STUDIO FÜR DIGITALE LÖSUNGEN",
  },
  ro: {
    line1: "Orice ai nevoie.",
    line2: "Tot ce înseamnă digital.",
    sub: "STUDIO INDEPENDENT DE SOLUȚII DIGITALE",
  },
};

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const copy = COPY[locale] ?? COPY.en!;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          backgroundColor: "#08090A",
          color: "#F5F5F5",
          fontFamily: "sans-serif",
          border: "1px solid #26282A",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 52, fontWeight: 700, letterSpacing: "-2px" }}>
            <span style={{ color: "#F5F5F5" }}>any</span>
            <span style={{ color: "#BEFF46" }}>do.</span>
          </div>
          <div
            style={{
              fontSize: 18,
              letterSpacing: "4px",
              color: "#A1A1AA",
            }}
          >
            EN / DE / RO
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.06, color: "#F5F5F5" }}>
            {copy.line1}
          </div>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.06, color: "#BEFF46" }}>
            {copy.line2}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #26282A",
            paddingTop: 28,
            fontSize: 18,
            letterSpacing: "3px",
            color: "#A1A1AA",
          }}
        >
          <span>{copy.sub}</span>
          <span style={{ color: "#BEFF46" }}>ANYTHING. EVERYTHING. ONLINE.</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
