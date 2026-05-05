import { ratelimit } from "@/lib/ratelimit";

export async function GET(req: Request) {
  // Endpoint placeholder legado sem consumidor identificado no MVP.
  void req;
  await ratelimit.limit("public_api");
  return Response.json(
    { success: false, message: "Endpoint indisponível" },
    { status: 410 }
  );
}

