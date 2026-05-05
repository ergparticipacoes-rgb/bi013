import clientPromise from "@/lib/mongodb";

const DB_NAME = "bi013";
const COLLECTION = "audit_logs";

export type AuditLogInput = {
  actor_user_id: string;
  entity_type: string;
  entity_id: string;
  action: string;
  meta?: Record<string, unknown>;
};

/**
 * Registro append-only para ações administrativas (ex.: destaque manual).
 * Falha silenciosa em log para não bloquear a operação principal.
 */
export async function insertAuditLog(input: AuditLogInput): Promise<void> {
  try {
    const client = await clientPromise;
    await client.db(DB_NAME).collection(COLLECTION).insertOne({
      ...input,
      createdAt: new Date(),
    });
  } catch (e) {
    console.error("insertAuditLog:", e instanceof Error ? e.message : e);
  }
}
