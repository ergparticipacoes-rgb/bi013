import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({
      ok: false,
      message: "Endpoint indisponível em produção",
    });
  }

  try {
    const client = await clientPromise;
    const db = client.db("bi013");

    const result = await db.collection("test").insertOne({
      status: "conectado",
      data: new Date(),
    });

    return NextResponse.json({
      success: true,
      insertedId: result.insertedId,
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: String(error),
    });
  }
}
