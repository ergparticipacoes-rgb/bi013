import { redirect } from "next/navigation";

/** Alias: relatórios → neural / analytics existente. */
export default function AdminRelatoriosAliasPage() {
  redirect("/dashboard/neural");
}
