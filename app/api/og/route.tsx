import { ImageResponse } from "next/og";

export const runtime = "edge";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const title = searchParams.get("title") || "Busca Imóveis 013 Prime";

  return new ImageResponse(
    (
      <div
        style={{
          background: "#0D3B66",
          color: "#C9A76A",
          height: "100%",
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 72,
          fontFamily: "Playfair Display",
        }}
      >
        {title}
      </div>
    ),
    { width: 1200, height: 630 }
  );
}

