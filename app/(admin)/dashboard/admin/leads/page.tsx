import { redirect } from "next/navigation";

/** Alias: menu admin → painel legado de leads. */
export default function AdminLeadsAliasPage() {
  redirect("/dashboard/leads");
}
