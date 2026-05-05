// app/(site)/imoveis/components/MapaLocalizacao.tsx
"use client";

import { MapPin } from "lucide-react";

interface MapaLocalizacaoProps {
  cidade: string;
  bairro?: string;
}

// Coordenadas aproximadas das cidades da Baixada Santista
const coordenadasCidades: Record<string, { lat: number; lng: number }> = {
  "Santos": { lat: -23.9608, lng: -46.3331 },
  "São Vicente": { lat: -23.9631, lng: -46.3919 },
  "Praia Grande": { lat: -24.0058, lng: -46.4028 },
  "Mongaguá": { lat: -24.0931, lng: -46.6208 },
  "Itanhaém": { lat: -24.1831, lng: -46.7889 },
  "Peruíbe": { lat: -24.3208, lng: -46.9981 },
  "Guarujá": { lat: -23.9931, lng: -46.2564 },
  "Bertioga": { lat: -23.8531, lng: -46.1389 },
  "Cubatão": { lat: -23.8953, lng: -46.4253 },
};

export default function MapaLocalizacao({ cidade, bairro }: MapaLocalizacaoProps) {
  // Obter coordenadas da cidade
  const coords = coordenadasCidades[cidade] || coordenadasCidades["Santos"];
  const query = bairro ? `${bairro}, ${cidade}, SP` : `${cidade}, SP`;
  
  // URL do OpenStreetMap - mapa real e interativo
  // Usando Leaflet CDN para renderizar mapa real
  const mapId = `map-${cidade}-${bairro || ''}`.replace(/\s+/g, '-');

  return (
    <div className="w-full h-96 rounded-xl overflow-hidden relative shadow-md bg-gray-100">
      {/* Mapa real usando OpenStreetMap via iframe */}
      <iframe
        width="100%"
        height="100%"
        style={{ border: 0 }}
        loading="lazy"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
        src={`https://www.openstreetmap.org/export/embed.html?bbox=${coords.lng - 0.05},${coords.lat - 0.03},${coords.lng + 0.05},${coords.lat + 0.03}&layer=mapnik&marker=${coords.lat},${coords.lng}`}
        className="w-full h-full"
        title={`Mapa de ${bairro || cidade}`}
      />
      
      {/* Badge de localização */}
      <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm px-4 py-3 rounded-xl shadow-lg border border-gray-200 z-10">
        <p className="text-sm font-semibold text-gray-900 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#0E3A59]" />
          {bairro ? `${bairro}, ` : ""}{cidade}
        </p>
        <p className="text-xs text-gray-600 mt-1">
          Localização aproximada
        </p>
      </div>
      
      {/* Link para abrir no OpenStreetMap */}
      <a
        href={`https://www.openstreetmap.org/?mlat=${coords.lat}&mlon=${coords.lng}&zoom=13`}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm px-3 py-2 rounded-lg shadow-md border border-gray-200 hover:bg-white transition-colors text-xs font-medium text-gray-700 z-10"
      >
        Ver mapa completo →
      </a>
    </div>
  );
}

