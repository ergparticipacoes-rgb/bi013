import { NextRequest, NextResponse } from "next/server";
import { connectMongo } from "@/lib/db";
import { aggregatePublishedSorted } from "@/lib/property-vitrine-query";

export async function POST(request: NextRequest) {
  try {
    await connectMongo();

    const body = await request.json();
    const { cidade, tipo, finalidade, faixaValor } = body;

    const query: Record<string, unknown> = {
      status: "publicado",
    };

    // Filtro por cidade (opcional)
    if (cidade && cidade !== "") {
      query.cidade = cidade;
    }

    // Filtro por tipo (opcional)
    if (tipo && tipo !== "") {
      query.tipo = tipo;
    }

    // Filtro por finalidade (opcional)
    if (finalidade && finalidade !== "") {
      query.finalidade = finalidade;
    }

    // Filtro por faixa de valor
    if (faixaValor && faixaValor !== "") {
      let min = 0;
      let max: number | null = null;

      // Parse da faixa de valor baseado no formato e finalidade
      if (faixaValor.includes("Até")) {
        const match = faixaValor.match(/Até\s*(\d+)/);
        if (match) {
          let valor = parseInt(match[1].replace(/[^\d]/g, ""));
          
          if (finalidade === "venda") {
            // "Até 300 mil" -> 0 até 300.000
            max = valor * 1000;
          } else if (finalidade === "locacao") {
            // "Até 2 mil" -> 0 até 2000
            max = valor * 1000;
          } else if (finalidade === "temporada") {
            // "Até 300/dia" -> 0 até 300
            max = valor;
          }
        }
      } else if (faixaValor.includes("-")) {
        const parts = faixaValor.split("-").map((p: string) => p.trim());
        
        if (parts.length === 2) {
          // Extrair números de cada parte
          const part1Match = parts[0].match(/(\d+)/);
          const part2Match = parts[1].match(/(\d+)/);
          
          if (part1Match && part2Match) {
            let num1 = parseInt(part1Match[1]);
            let num2 = parseInt(part2Match[1]);
            
            if (finalidade === "venda") {
              // "300 mil - 600 mil" -> 300000 até 600000
              // "600 mil - 1 milhão" -> 600000 até 1000000
              min = num1 * 1000;
              if (parts[1].includes("milhão")) {
                max = num2 * 1000000;
              } else {
                max = num2 * 1000;
              }
            } else if (finalidade === "locacao") {
              // "2 mil - 4 mil" -> 2000 até 4000
              min = num1 * 1000;
              max = num2 * 1000;
            } else if (finalidade === "temporada") {
              // "300/dia - 600/dia" -> 300 até 600
              min = num1;
              max = num2;
            }
          }
        }
      } else if (faixaValor.includes("Acima")) {
        const match = faixaValor.match(/Acima\s*(?:de\s*)?(\d+)/);
        if (match) {
          let valor = parseInt(match[1].replace(/[^\d]/g, ""));
          
          if (finalidade === "venda") {
            // "Acima de 1 milhão" -> >= 1000000
            if (faixaValor.includes("milhão")) {
              min = valor * 1000000;
            } else {
              min = valor * 1000;
            }
          } else if (finalidade === "locacao") {
            // "Acima de 8 mil" -> >= 8000
            min = valor * 1000;
          } else if (finalidade === "temporada") {
            // "Acima de 1000/dia" -> >= 1000
            min = valor;
          }
        }
      }

      // Aplicar filtro de valor
      if (max !== null) {
        query.valor = { $gte: min, $lte: max };
      } else if (min > 0) {
        query.valor = { $gte: min };
      }
    }

    const results = await aggregatePublishedSorted(query, 30);

    // Se houver resultados, retorná-los
    if (results.length > 0) {
      return NextResponse.json({
        success: true,
        count: results.length,
        results: results,
      });
    }

    const allProperties = await aggregatePublishedSorted(
      {
        $or: [{ status: "publicado" }, { ativo: true, status: { $exists: false } }],
      },
      30
    );

    // Se houver imóveis cadastrados, retornar redirect
    if (allProperties.length > 0) {
      return NextResponse.json({
        redirect: "/imoveis",
        message: "Exibindo todos os imóveis disponíveis no momento.",
      });
    }

    // Se não houver nenhum imóvel cadastrado, também redirecionar
    return NextResponse.json({
      redirect: "/imoveis",
      message: "Exibindo todos os imóveis disponíveis no momento.",
    });
  } catch (error: any) {
    console.error("Erro ao buscar imóveis:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Erro ao buscar imóveis",
        message: error.message,
      },
      { status: 500 }
    );
  }
}

