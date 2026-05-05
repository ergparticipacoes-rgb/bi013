import { NextRequest } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const targetUrl = new URL(`/api/share/${id}`, request.url);
  return Response.redirect(targetUrl, 307);
}
