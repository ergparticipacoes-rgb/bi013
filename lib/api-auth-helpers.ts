import type { NextRequest } from "next/server";
import { COOKIE_ROLE, COOKIE_USER_ID } from "@/lib/auth-cookies";
import type { UserRole } from "@/types/user";
import { ObjectId } from "mongodb";
import { getUsersCollection } from "@/lib/users";

export function getSessionFromRequest(req: NextRequest): {
  userId: string | undefined;
  role: UserRole | undefined;
} {
  const userId = req.cookies.get(COOKIE_USER_ID)?.value;
  const role = req.cookies.get(COOKIE_ROLE)?.value as UserRole | undefined;
  return { userId, role };
}

export function requireUser(req: NextRequest): { userId: string; role: UserRole } | null {
  const { userId, role } = getSessionFromRequest(req);
  if (!userId || !role) return null;
  return { userId, role };
}

export function requireAdmin(req: NextRequest): boolean {
  const { role } = getSessionFromRequest(req);
  return role === "admin";
}

export type ServerAuthUser = {
  userId: string;
  role: UserRole;
  email: string;
  name: string;
  clientCode?: string;
};

export async function getServerAuthUser(req: NextRequest): Promise<ServerAuthUser | null> {
  const sessionUserId = req.cookies.get(COOKIE_USER_ID)?.value;
  if (!sessionUserId || !ObjectId.isValid(sessionUserId)) return null;

  const users = await getUsersCollection();
  const user = await users.findOne(
    { _id: new ObjectId(sessionUserId) },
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

export async function requireServerUser(req: NextRequest): Promise<{ userId: string; role: UserRole } | null> {
  const authUser = await getServerAuthUser(req);
  if (!authUser) return null;
  return { userId: authUser.userId, role: authUser.role };
}

export async function requireServerAdmin(req: NextRequest): Promise<boolean> {
  const authUser = await getServerAuthUser(req);
  return authUser?.role === "admin";
}
