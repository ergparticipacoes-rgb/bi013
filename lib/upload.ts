import path from "node:path";
import sharp from "sharp";
import multer from "multer";
import { uploadImage } from "@/lib/storage";

export const UPLOAD_MAX_FILES = 10;
export const UPLOAD_MAX_FILE_SIZE = 5 * 1024 * 1024;

export type UploadedImageResult = {
  path: string;
  size: number;
  mimeType: string;
};

function sanitizeBaseName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .toLowerCase();
}

function pickOutputExt(mimeType: string): "webp" | "jpg" {
  if (mimeType === "image/png" || mimeType === "image/webp") return "webp";
  return "jpg";
}

function ensureValidImage(file: File): void {
  if (!file.type.startsWith("image/")) {
    throw new Error(`Arquivo ${file.name} não é imagem`);
  }
  if (file.size > UPLOAD_MAX_FILE_SIZE) {
    throw new Error(`Arquivo ${file.name} excede 5MB`);
  }
}

/**
 * Mantém o contrato equivalente ao multer:
 * - limita quantidade e tamanho
 * - normaliza nome
 * - converte para webp/jpg
 * - salva em /public/uploads/imoveis/{id}
 */
export async function savePropertyImages(
  propertyId: string,
  files: File[]
): Promise<UploadedImageResult[]> {
  if (files.length > UPLOAD_MAX_FILES) {
    throw new Error(`Máximo de ${UPLOAD_MAX_FILES} imagens por imóvel`);
  }

  const out: UploadedImageResult[] = [];
  for (const file of files) {
    ensureValidImage(file);
    const ext = pickOutputExt(file.type);
    const base = sanitizeBaseName(path.parse(file.name).name || "imagem");
    const filename = `${Date.now()}-${base}.${ext}`;
    const folder = `imoveis/${propertyId}`;

    const input = Buffer.from(await file.arrayBuffer());
    const pipeline = sharp(input).rotate();
    const output =
      ext === "webp"
        ? await pipeline.webp({ quality: 82 }).toBuffer()
        : await pipeline.jpeg({ quality: 85, mozjpeg: true }).toBuffer();

    const savedPath = await uploadImage(output, folder);
    out.push({
      path: savedPath,
      size: output.byteLength,
      mimeType: ext === "webp" ? "image/webp" : "image/jpeg",
    });
  }

  return out;
}

/** Tipo auxiliar para documentar limite estilo multer (uso futuro). */
export type MulterLikeLimits = multer.Options["limits"];

export const MULTER_LIKE_LIMITS: MulterLikeLimits = {
  fileSize: UPLOAD_MAX_FILE_SIZE,
  files: UPLOAD_MAX_FILES,
};

/** Documentação/compatibilidade para pipeline multer em memória. */
export const MULTER_MEMORY_STORAGE = multer.memoryStorage();
