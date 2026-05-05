import mongoose, { Schema, Model, Document, Types } from "mongoose";
import { CARACTERISTICAS_OPCOES } from "@/lib/property-caracteristicas";

export type PropertyStatus =
  | "rascunho"
  | "pendente"
  | "publicado"
  | "pausado"
  | "rejeitado";

export interface PropertyContato {
  nome?: string;
  telefone?: string;
  /** Apenas dígitos, com DDI 55 quando aplicável */
  whatsapp?: string;
  /** Opcional — ex.: contato customizado no anúncio */
  email?: string;
  userId?: string;
}

export interface IProperty extends Document {
  titulo: string;
  slug: string;
  tipo: string;
  finalidade: "venda" | "locacao" | "temporada";
  valor: number;
  cidade: string;
  bairro?: string;
  descricao?: string;
  quartos?: number;
  banheiros?: number;
  vagas?: number;
  metragem?: number;
  caracteristicas?: string[];
  imagens: string[];
  imagemCapa: string;
  /** Vídeo YouTube na página pública (embed). */
  externalVideoUrl?: string;
  contato: PropertyContato;
  /** Dono do anúncio (mesmo valor de contato.userId, para consultas diretas) */
  userId?: string;
  /** Perfil do anunciante no cadastro */
  tipoUsuario?: "particular" | "profissional" | "admin" | "operador_master";
  /** Fila operacional: admin pode conferir sem retirar do ar */
  adminReviewPending?: boolean;
  status: PropertyStatus;
  /** Data de expiração de anúncio avulso (quando aplicável). */
  expiresAt?: Date | null;
  expirationStatus?: "active" | "expiring" | "expired";
  lastExpirationContactAt?: Date | null;
  destaque: boolean;
  /** Início do período de destaque pago (ou manual). */
  destaqueInicio?: Date | null;
  /** Fim do período de destaque; vitrine prioriza se `destaque` e `destaqueFim` > agora. */
  destaqueFim?: Date | null;
  /** `incluso_ciclo` | `compra_avulsa` | `admin_manual`. Legado sem campo não entra na cota inclusa. */
  destaqueOrigem?: "incluso_ciclo" | "compra_avulsa" | "admin_manual" | null;
  /** Igual a `user.highlight_cycle_key` quando origem é incluso no ciclo. */
  destaqueCicloKey?: number | null;
  isDemo: boolean;
  /** Compatibilidade com URLs antigas /imoveis/123 (seed demo) */
  legacyNumericId?: number;
  /** Legado — documentos antigos podem ter só `ativo` */
  ativo?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const ContatoSchema = new Schema<PropertyContato>(
  {
    nome: { type: String, trim: true },
    telefone: { type: String, trim: true },
    whatsapp: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    userId: { type: String, trim: true },
  },
  { _id: false }
);

const PropertySchema = new Schema<IProperty>(
  {
    titulo: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    tipo: {
      type: String,
      required: true,
      enum: ["Apartamento", "Casa", "Sobrado", "Cobertura", "Kitnet", "Terreno", "Comercial", "Studio"],
    },
    finalidade: {
      type: String,
      required: true,
      enum: ["venda", "locacao", "temporada"],
    },
    valor: { type: Number, required: true, min: 0 },
    cidade: { type: String, required: true, trim: true },
    bairro: { type: String, trim: true },
    descricao: { type: String, trim: true },
    quartos: { type: Number, min: 0 },
    banheiros: { type: Number, min: 0 },
    vagas: { type: Number, min: 0 },
    metragem: { type: Number, min: 0 },
    caracteristicas: [{ type: String, enum: CARACTERISTICAS_OPCOES.map((item) => item.value) }],
    imagens: [{ type: String, trim: true }],
    imagemCapa: { type: String, required: true, trim: true },
    externalVideoUrl: { type: String, trim: true, default: "" },
    contato: { type: ContatoSchema, default: {} },
    userId: { type: String, trim: true, index: true },
    tipoUsuario: {
      type: String,
      enum: ["particular", "profissional", "admin", "operador_master"],
    },
    adminReviewPending: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      required: true,
      enum: ["rascunho", "pendente", "publicado", "pausado", "rejeitado"],
      default: "rascunho",
    },
    expiresAt: { type: Date, default: null },
    expirationStatus: {
      type: String,
      enum: ["active", "expiring", "expired"],
      default: "active",
    },
    lastExpirationContactAt: { type: Date, default: null },
    destaque: { type: Boolean, default: false },
    destaqueInicio: { type: Date, default: null },
    destaqueFim: { type: Date, default: null },
    destaqueOrigem: {
      type: String,
      enum: ["incluso_ciclo", "compra_avulsa", "admin_manual"],
      default: undefined,
    },
    destaqueCicloKey: { type: Number, default: null },
    isDemo: { type: Boolean, default: false },
    legacyNumericId: { type: Number, sparse: true, unique: true },
    ativo: { type: Boolean },
  },
  {
    timestamps: true,
    collection: "properties",
  }
);

PropertySchema.index({ cidade: 1, tipo: 1, finalidade: 1, valor: 1 });
PropertySchema.index({ status: 1, destaque: -1, isDemo: 1, createdAt: -1 });
PropertySchema.index({ "contato.userId": 1 });
PropertySchema.index({ adminReviewPending: 1, isDemo: 1, status: 1 });
PropertySchema.index({ expirationStatus: 1, expiresAt: 1 });

const existingPropertyModel = mongoose.models.Property as Model<IProperty> | undefined;
if (existingPropertyModel && !existingPropertyModel.schema.path("externalVideoUrl")) {
  existingPropertyModel.schema.add({
    externalVideoUrl: { type: String, trim: true, default: "" },
  });
}

const Property: Model<IProperty> =
  existingPropertyModel || mongoose.model<IProperty>("Property", PropertySchema);

export default Property;

export type PropertyLean = Omit<IProperty, keyof Document> & {
  _id: Types.ObjectId;
};
