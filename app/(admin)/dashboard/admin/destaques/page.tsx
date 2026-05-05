import { redirect } from "next/navigation";

export default function AdminDestaquesPage() {
  // Alias legado: mantém links antigos sem 404.
  redirect("/dashboard/admin/financeiro");
}
