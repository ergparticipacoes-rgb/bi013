// lib/utils/generateShareImage.ts
// Geração de imagem OG dinâmica para compartilhamento

import sharp from "sharp";
import QRCode from "qrcode";
import { Imovel } from "@/data/imoveis-demo-expanded";

interface ShareImageOptions {
  imovel: Imovel;
  siteUrl: string;
}

export async function generateShareImage(options: ShareImageOptions): Promise<Buffer> {
  const { imovel, siteUrl } = options;
  const propertyUrl = `${siteUrl}/imoveis/${imovel.id}`;

  // Gerar QR Code
  const qrCodeDataUrl = await QRCode.toDataURL(propertyUrl, {
    width: 200,
    margin: 1,
    color: {
      dark: "#0E3A59",
      light: "#FFFFFF",
    },
  });

  // Converter QR Code para Buffer
  const qrCodeBuffer = Buffer.from(qrCodeDataUrl.split(",")[1], "base64");

  // Criar imagem composta
  const width = 1200;
  const height = 630;

  // SVG para o layout da imagem OG
  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <!-- Background gradiente -->
      <defs>
        <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#0E3A59;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#125074;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#bgGradient)"/>
      
      <!-- Título do imóvel -->
      <text x="50" y="100" font-family="Arial, sans-serif" font-size="48" font-weight="bold" fill="#FFFFFF">
        ${imovel.titulo.length > 50 ? imovel.titulo.substring(0, 50) + "..." : imovel.titulo}
      </text>
      
      <!-- Cidade e Preço -->
      <text x="50" y="200" font-family="Arial, sans-serif" font-size="36" fill="#FFFFFF" opacity="0.9">
        ${imovel.cidade} • ${imovel.preco}
      </text>
      
      <!-- Tipo e Negócio -->
      <text x="50" y="280" font-family="Arial, sans-serif" font-size="28" fill="#FFFFFF" opacity="0.8">
        ${imovel.tipo} • ${imovel.tipo_negocio === "venda" ? "Venda" : imovel.tipo_negocio === "locacao" ? "Locação" : "Temporada"}
      </text>
      
      <!-- Logo/Branding -->
      <text x="50" y="550" font-family="Arial, sans-serif" font-size="32" font-weight="bold" fill="#FFFFFF">
        Busca Imóveis 013
      </text>
      
      <!-- QR Code placeholder (será sobreposto) -->
      <rect x="900" y="200" width="250" height="250" fill="#FFFFFF" opacity="0.1" rx="10"/>
    </svg>
  `;

  // Criar SVG buffer
  const svgBuffer = Buffer.from(svg);

  // Carregar imagem de capa do imóvel se disponível (fallback)
  let coverImage: Buffer | null = null;
  try {
    // Tentar carregar imagem da capa
    const coverPath = imovel.imagens?.[0];
    if (coverPath) {
      // Se for URL, não carregamos (em produção seria necessário)
      // Por enquanto, usamos apenas o SVG
    }
  } catch (error) {
    console.warn("Não foi possível carregar imagem de capa:", error);
  }

  // Compor a imagem final
  const image = sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 14, g: 58, b: 89, alpha: 1 },
    },
  })
    .composite([
      { input: svgBuffer },
      {
        input: qrCodeBuffer,
        top: 200,
        left: 900,
      },
    ]);

  return await image.png().toBuffer();
}

export async function generateShareImageUrl(imovel: Imovel): Promise<string> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const imageBuffer = await generateShareImage({ imovel, siteUrl });
  
  // Em produção, você salvaria isso em storage (S3, Cloudinary, etc)
  // Por enquanto, retornamos uma URL de API que servirá a imagem
  return `${siteUrl}/api/share/${imovel.id}`;
}

