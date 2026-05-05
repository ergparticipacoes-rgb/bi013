import { NextRequest, NextResponse } from "next/server";
import { appendFileSync, writeFileSync } from "fs";
import { join } from "path";

interface AnalyticsEvent {
  type: "view" | "click" | "filter" | "search" | "lead" | "share";
  timestamp: number;
  data: Record<string, any>;
}

function logAnalytics(event: AnalyticsEvent) {
  const logPath = join(process.cwd(), "logs", "v62", "analytics.log");
  const timestamp = new Date().toISOString();
  const logEntry = `[${timestamp}] ${JSON.stringify(event)}\n`;
  
  try {
    appendFileSync(logPath, logEntry, "utf-8");
  } catch (error) {
    console.error("Erro ao escrever log de analytics:", error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const event: AnalyticsEvent = await request.json();
    
    // Log do evento
    logAnalytics(event);

    // Salvar em arquivo JSON agregado (mock)
    const dataPath = join(process.cwd(), "data", "analytics.json");
    try {
      const fs = require("fs");
      const existing = fs.existsSync(dataPath)
        ? JSON.parse(fs.readFileSync(dataPath, "utf-8"))
        : { events: [] };
      
      existing.events.push(event);
      
      // Manter apenas últimos 1000 eventos
      if (existing.events.length > 1000) {
        existing.events = existing.events.slice(-1000);
      }
      
      fs.writeFileSync(dataPath, JSON.stringify(existing, null, 2), "utf-8");
    } catch (error) {
      // Falha silenciosa
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error("Erro ao processar analytics:", error);
    return NextResponse.json(
      { error: "Erro ao processar analytics", details: error.message },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const dataPath = join(process.cwd(), "data", "analytics.json");
    const fs = require("fs");
    
    if (!fs.existsSync(dataPath)) {
      return NextResponse.json({ events: [] }, { status: 200 });
    }

    const data = JSON.parse(fs.readFileSync(dataPath, "utf-8"));
    return NextResponse.json(data, { status: 200 });
  } catch (error: any) {
    console.error("Erro ao buscar analytics:", error);
    return NextResponse.json(
      { error: "Erro ao buscar analytics", details: error.message },
      { status: 500 }
    );
  }
}

