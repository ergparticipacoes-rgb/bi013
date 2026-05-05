// app/api/share/[id]/route.ts
// API para gerar dados de compartilhamento com mídia rica

import { NextRequest, NextResponse } from "next/server";
import { findImovelForPublicDetail } from "@/lib/properties-service";
import { getReactiveCopy } from "@/lib/copyReactive";
import { generateShareImage } from "@/lib/utils/generateShareImage";
import { getUserProfile } from "@/lib/userProfile";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: imovelIdStr } = await params;
    const imovel = await findImovelForPublicDetail(imovelIdStr);

    if (!imovel) {
      return NextResponse.json({ error: "Imóvel não encontrado" }, { status: 404 });
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const propertyUrl = `${siteUrl}/imoveis/${imovelIdStr}`;

    const userProfile = getUserProfile();

    const shareText = getReactiveCopy({
      userProfile,
      imovel: {
        cidade: imovel.cidade,
        tipo: imovel.tipo,
        preco: imovel.preco,
        bairro: imovel.bairro,
      },
    });

    const imageBuffer = await generateShareImage({ imovel, siteUrl });

    return NextResponse.json(
      {
        success: true,
        url: propertyUrl,
        text: shareText,
        image: `data:image/png;base64,${imageBuffer.toString("base64")}`,
        whatsappUrl: `https://wa.me/?text=${encodeURIComponent(`${shareText}\n\n🔗 ${propertyUrl}`)}`,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("Erro ao gerar dados de compartilhamento:", error);
    return NextResponse.json(
      {
        error: "Erro ao gerar dados de compartilhamento",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
