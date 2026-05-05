// app/(site)/imoveis/ImoveisContentSimple.tsx
"use client";

import Image from "next/image";
import { useState } from "react";
import { Imovel } from "@/data/imoveis-demo-simple";

function SimpleCardImage({ src, alt }: { src: string; alt: string }) {
  const [imgSrc, setImgSrc] = useState(src);
  return (
    <Image
      src={imgSrc}
      alt={alt}
      width={600}
      height={400}
      loading="lazy"
      placeholder="empty"
      className="w-full h-60 object-cover object-center"
      unoptimized={imgSrc.startsWith('/img/')}
      onError={() => setImgSrc("/placeholder-imovel.jpg")}
    />
  );
}

export default function ImoveisContent({ imoveis }: { imoveis: Imovel[] }) {
  if (!imoveis || imoveis.length === 0)
    return <p className="text-center text-gray-500">Nenhum imóvel disponível.</p>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {imoveis.map((imovel) => (
        <div
          key={imovel.id}
          className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition"
        >
          <SimpleCardImage src={imovel.capa} alt={imovel.titulo} />
          <div className="p-4">
            <h3 className="text-xl font-semibold text-primary mb-1">
              {imovel.titulo}
            </h3>
            <p className="text-gray-600">{imovel.cidade}</p>
            <p className="text-sm text-gray-400 mb-2">{imovel.tipo}</p>
            <p className="text-lg font-bold text-accent">{imovel.preco}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

