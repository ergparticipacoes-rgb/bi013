import { redirect } from "next/navigation";

/** Alias: menu admin → listagem legada de imóveis. */
export default function AdminImoveisAliasPage() {
  redirect("/dashboard/imoveis");
}
