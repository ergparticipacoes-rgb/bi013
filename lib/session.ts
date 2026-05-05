import type { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { COOKIE_ROLE, COOKIE_USER_ID } from "@/lib/auth-cookies";
import type { UserRole } from "@/types/user";
import { ObjectId } from "mongodb";
import { getUsersCollection } from "@/lib/users";

export type SessionPayload = {
  userId: string;
  role: UserRole;
};

function normalizeRole(r: string | undefined): UserRole | null {
  if (
    r === "admin" ||
    r === "particular" ||
    r === "profissional" ||
    r === "operador_master"
  ) {
    return r;
  }
  return null;
}

/**
 * Lê bi013_uid + bi013_role (mesmo padrão do login).
 */
export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const uid = store.get(COOKIE_USER_ID)?.value;
  const roleRaw = store.get(COOKIE_ROLE)?.value;
  const role = normalizeRole(roleRaw);
  if (!uid || !role) return null;
  return { userId: uid, role };
}

/**
 * Mesma lógica, a partir do Request (Route Handlers / middleware).
 */
export function getSessionFromRequest(request: NextRequest): SessionPayload | null {
  const uid = request.cookies.get(COOKIE_USER_ID)?.value;
  const role = normalizeRole(request.cookies.get(COOKIE_ROLE)?.value);
  if (!uid || !role) return null;
  return { userId: uid, role };
}

export type ServerSessionUser = {
  userId: string;
  role: UserRole;
  email: string;
  name: string;
  clientCode?: string;
};

export async function getServerAuthUser(): Promise<ServerSessionUser | null> {
  const store = await cookies();
  const uid = store.get(COOKIE_USER_ID)?.value;
  if (!uid || !ObjectId.isValid(uid)) return null;

  const users = await getUsersCollection();
  const user = await users.findOne(
    { _id: new ObjectId(uid) },
    { projection: { _id: 1, role: 1, email: 1, nome: 1, clientCode: 1 } }
  );
  if (!user?._id || !user.role) return null;

  return {
    userId: user._id.toString(),
    role: user.role,
    email: user.email,
    name: user.nome,
    clientCode: user.clientCode,
  };
}
