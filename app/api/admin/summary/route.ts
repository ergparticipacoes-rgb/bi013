import { NextRequest, NextResponse } from "next/server";
import { requireServerAdmin } from "@/lib/api-auth-helpers";
import { connectMongo } from "@/lib/db";
import Property from "@/lib/models/Property";
import Lead from "@/lib/models/Lead";
import { getPaymentsCollection } from "@/lib/payments";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Imóveis reais com flag de conferência pós-publicação (painel /dashboard/imoveis). */
const filaConferencia = { isDemo: { $ne: true }, adminReviewPending: true };
/** Status aguardando liberação na vitrine. */
const filaPublicacaoPendente = { isDemo: { $ne: true }, status: "pendente" as const };
/** Sem fotos no array (capa legada pode existir). */
const semFotosNoArray = {
  isDemo: { $ne: true },
  $expr: { $lte: [{ $size: { $ifNull: ["$imagens", []] } }, 0] },
};
/** Nenhum telefone/WhatsApp com ao menos 10 dígitos (heurística simples). */
const semContatoValido = {
  isDemo: { $ne: true },
  $nor: [{ "contato.whatsapp": { $regex: /\d{10,}/ } }, { "contato.telefone": { $regex: /\d{10,}/ } }],
};

export async function GET(req: NextRequest) {
  if (!(await requireServerAdmin(req))) {
    return NextResponse.json({ success: false, error: "Acesso negado" }, { status: 403 });
  }
  try {
    await connectMongo();
    const paymentsCol = await getPaymentsCollection();
    const pendingPaymentsFilter = { status: { $in: ["pending", "pendente"] as string[] } } as Record<
      string,
      unknown
    >;
    const [
      pendingImoveis,
      imoveisAguardandoConferencia,
      leadsNovos,
      mensagensSuporteNovas,
      imoveisSemFoto,
      imoveisSemContatoValido,
      pendingPayments,
    ] = await Promise.all([
      Property.countDocuments(filaPublicacaoPendente),
      Property.countDocuments(filaConferencia),
      Lead.countDocuments({ status: "novo" }),
      Lead.countDocuments({
        status: "novo",
        $or: [{ origem: "suporte" }, { idImovel: "suporte" }, { canal: "pagina_suporte" }],
      }),
      Property.countDocuments(semFotosNoArray),
      Property.countDocuments(semContatoValido),
      paymentsCol.countDocuments(pendingPaymentsFilter),
    ]);
    return NextResponse.json({
      success: true,
      /** @deprecated nome — use `imoveisPendentesPublicacao`; mantido para compat. */
      pendingImoveis,
      imoveisPendentesPublicacao: pendingImoveis,
      imoveisAguardandoConferencia,
      leadsNovos,
      mensagensSuporteNovas,
      imoveisSemFoto,
      imoveisSemContatoValido,
      pendingPayments,
    });
  } catch (e: unknown) {
    console.error("GET /api/admin/summary", e);
    return NextResponse.json(
      { success: false, error: e instanceof Error ? e.message : "Erro" },
      { status: 500 }
    );
  }
}
