import { NextRequest, NextResponse } from "next/server";

interface Representante {
  id: string;
  nome: string;
  cidade: string;
  telefone: string;
  email: string;
  especialidades: string[];
  avatar?: string;
}

// Mock de representantes
const representantesMock: Representante[] = [
  {
    id: "1",
    nome: "Ana Silva",
    cidade: "Santos",
    telefone: "13987654321",
    email: "ana.silva@buscaimoveis013.com.br",
    especialidades: ["Apartamentos", "Coberturas"],
  },
  {
    id: "2",
    nome: "Carlos Santos",
    cidade: "São Vicente",
    telefone: "13976543210",
    email: "carlos.santos@buscaimoveis013.com.br",
    especialidades: ["Casas", "Sobrados"],
  },
  {
    id: "3",
    nome: "Marina Costa",
    cidade: "Praia Grande",
    telefone: "13965432109",
    email: "marina.costa@buscaimoveis013.com.br",
    especialidades: ["Temporada", "Aluguel"],
  },
];

export async function GET(request: NextRequest) {
  // Endpoint legado sem uso no MVP atual: retornado como indisponível.
  void request;
  void representantesMock;
  return NextResponse.json(
    { success: false, message: "Endpoint indisponível" },
    { status: 410 }
  );
}

