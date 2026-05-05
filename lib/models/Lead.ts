import mongoose, { Schema, Model, Document } from "mongoose";

/** Alinhado à collection `leads` (MongoDB) — uso opcional via Mongoose. */
export interface ILead extends Document {
  idImovel: string;
  property_id?: string;
  user_id?: string;
  propertyId?: string;
  propertyTitle?: string;
  ownerId?: string;
  nome: string;
  email?: string;
  telefone: string;
  whatsapp?: string;
  tipo?: "imovel" | "busca" | "plano";
  plano_interesse?: string;
  etapa_funil?: "visitou_planos" | "iniciou_checkout" | "pagou";
  cidade?: string;
  mensagem: string;
  message?: string;
  tipoImovel?: string;
  faixaValor?: string;
  finalidade?: string;
  prazo?: string;
  observacoes?: string;
  origem: string;
  canalPreferido?: "whatsapp" | "email";
  canal?: string;
  status?:
    | "novo"
    | "em_espera"
    | "em_atendimento"
    | "atendido"
    | "arquivado";
  data: Date;
  score?: number;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const LeadSchema = new Schema<ILead>(
  {
    idImovel: {
      type: String,
      required: true,
      trim: true,
      default: "site",
    },
    property_id: { type: String, trim: true },
    user_id: { type: String, trim: true },
    nome: {
      type: String,
      required: true,
      trim: true,
    },
    propertyId: { type: String, trim: true },
    propertyTitle: { type: String, trim: true },
    ownerId: { type: String, trim: true, index: true },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    telefone: {
      type: String,
      required: true,
      trim: true,
    },
    whatsapp: { type: String, trim: true },
    tipo: {
      type: String,
      enum: ["imovel", "busca", "plano"],
    },
    plano_interesse: { type: String, trim: true },
    etapa_funil: {
      type: String,
      enum: ["visitou_planos", "iniciou_checkout", "pagou"],
    },
    cidade: {
      type: String,
      trim: true,
    },
    mensagem: {
      type: String,
      required: true,
      trim: true,
    },
    message: { type: String, trim: true },
    tipoImovel: { type: String, trim: true },
    faixaValor: { type: String, trim: true },
    finalidade: { type: String, trim: true },
    prazo: { type: String, trim: true },
    observacoes: { type: String, trim: true },
    origem: {
      type: String,
      required: true,
      trim: true,
      default: "form",
    },
    canalPreferido: {
      type: String,
      enum: ["whatsapp", "email"],
    },
    canal: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: [
        "novo",
        "em_espera",
        "em_atendimento",
        "atendido",
        "arquivado",
      ],
      default: "novo",
    },
    score: {
      type: Number,
      default: 0,
      min: 0,
    },
    data: {
      type: Date,
      default: Date.now,
    },
    utm_source: {
      type: String,
      trim: true,
    },
    utm_medium: {
      type: String,
      trim: true,
    },
    utm_campaign: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

LeadSchema.index({ idImovel: 1 });
LeadSchema.index({ ownerId: 1, createdAt: -1 });
LeadSchema.index({ propertyId: 1 });
LeadSchema.index({ email: 1 });
LeadSchema.index({ origem: 1 });
LeadSchema.index({ data: -1 });
LeadSchema.index({ createdAt: -1 });

const Lead: Model<ILead> =
  mongoose.models.Lead || mongoose.model<ILead>("Lead", LeadSchema);

export default Lead;
