export async function POST(req: Request) {
  // Endpoint placeholder órfão: mantido para compatibilidade de rota, sem operação.
  void req;
  return Response.json(
    { success: false, message: "Endpoint descontinuado. Use /api/payment/create." },
    { status: 410 }
  );
}

