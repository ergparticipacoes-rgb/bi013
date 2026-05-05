import { extractYouTubeId } from "@/lib/youtube";

/**
 * Chaves canônicas e aliases aceitos no JSON `data` (multipart) — mesmo contrato em CREATE e UPDATE.
 * Persistência no Mongo: sempre `externalVideoUrl` (ver `lib/models/Property.ts`).
 */
const EXTERNAL_VIDEO_BODY_KEYS = [
  "externalVideoUrl",
  "videoUrl",
  "youtubeUrl",
  "youtubeLink",
  "youtube",
  "video",
  "linkVideo",
  "tourVirtual",
] as const;

export type ImovelVideoSnap = { stored: string; pending: string };

/** Mesma regra visual do formulário: confirmado no estado OU pendente no input com URL YouTube válida. */
export function resolveImovelExternalVideoUrlForApi(snap: ImovelVideoSnap): string {
  const stored = (snap.stored ?? "").trim();
  const pending = (snap.pending ?? "").trim();
  if (stored) return stored;
  if (pending && extractYouTubeId(pending)) return pending;
  return "";
}

/** Lê o primeiro valor string não vazio entre aliases (corpo já parseado como objeto). */
export function pickExternalVideoUrlFromRequestBody(body: Record<string, unknown>): string {
  for (const k of EXTERNAL_VIDEO_BODY_KEYS) {
    const x = body[k];
    if (typeof x === "string" && x.trim()) return x.trim();
  }
  const midias = body.midias;
  if (midias && typeof midias === "object" && !Array.isArray(midias)) {
    const nested = (midias as Record<string, unknown>).video;
    if (typeof nested === "string" && nested.trim()) return nested.trim();
  }
  return "";
}

export function bodyDeclaresExternalVideoField(body: Record<string, unknown>): boolean {
  for (const k of EXTERNAL_VIDEO_BODY_KEYS) {
    if (Object.prototype.hasOwnProperty.call(body, k)) return true;
  }
  const midias = body.midias;
  if (midias && typeof midias === "object" && !Array.isArray(midias)) {
    if (Object.prototype.hasOwnProperty.call(midias, "video")) return true;
  }
  return false;
}

/** Snapshot mínimo do formulário de cadastro/edição para montar o JSON da API. */
export type ImovelFormFieldsForApi = {
  titulo: string;
  tipo: string;
  finalidade: string;
  cidade: string;
  bairro: string;
  descricao: string;
  areaUtil: string;
  quartos: string;
  banheiros: string;
  garagem: string;
  caracteristicas: string[];
  telefone: string;
  /** Particular: nome público do anunciante (persistido em `contato.nome`). */
  nomeExibicao?: string;
};

export type BuildImovelJsonDataPayloadArgs = {
  formData: ImovelFormFieldsForApi;
  valor: number;
  /** Já resolvido com `resolveImovelExternalVideoUrlForApi` (trim aplicado aqui de novo). */
  externalVideoUrl: string;
  variant: "particular" | "profissional" | "operador_master";
  contatoModo: "padrao" | "custom";
  contatoNomeOutro: string;
  contatoWhatsappOutro: string;
  contatoEmailOutro: string;
  isEditing: boolean;
  existingImages: string[];
};

/**
 * Objeto serializado em `FormData.append("data", JSON.stringify(...))` — idêntico para CREATE (POST) e UPDATE (PUT).
 * Campos de vídeo: `externalVideoUrl` e `videoUrl` (mesmo valor), alinhados ao PATCH que persiste em `externalVideoUrl`.
 */
export function buildImovelJsonDataPayload(args: BuildImovelJsonDataPayloadArgs): Record<string, unknown> {
  const v = (args.externalVideoUrl ?? "").trim();
  const base: Record<string, unknown> = {
    titulo: args.formData.titulo,
    tipo: args.formData.tipo,
    finalidade: args.formData.finalidade,
    cidade: args.formData.cidade,
    bairro: args.formData.bairro,
    descricao: args.formData.descricao,
    quartos: args.formData.quartos ? parseInt(args.formData.quartos, 10) : undefined,
    banheiros: args.formData.banheiros ? parseInt(args.formData.banheiros, 10) : undefined,
    vagas: args.formData.garagem ? parseInt(args.formData.garagem, 10) : undefined,
    metragem: args.formData.areaUtil ? parseFloat(args.formData.areaUtil) : undefined,
    caracteristicas: args.formData.caracteristicas,
    valor: args.valor,
    externalVideoUrl: v,
  };

  if (args.variant === "particular") {
    base.telefone = args.formData.telefone;
    base.whatsapp = args.formData.telefone;
    const rawNome = (args.formData.nomeExibicao ?? "").trim();
    const nomePublico = rawNome.length >= 2 ? rawNome.slice(0, 60) : "";
    base.contato = { nome: nomePublico };
  } else {
    base.contatoModo = args.contatoModo;
    if (args.contatoModo === "custom") {
      base.contatoNome = args.contatoNomeOutro.trim();
      base.contatoWhatsapp = args.contatoWhatsappOutro;
      if (args.contatoEmailOutro.trim()) {
        base.contatoEmail = args.contatoEmailOutro.trim();
      }
    }
  }

  if (args.isEditing) {
    return {
      ...base,
      imagensManter: args.existingImages,
      imagemCapa: args.existingImages[0] || undefined,
    };
  }

  return base;
}
