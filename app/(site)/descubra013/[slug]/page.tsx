import { blogPosts } from "@/data/blogPosts";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { IMAGE_CONFIG } from "@/lib/imageUtils";

// ✅ SEO dinâmico (sem conflito com metadata)
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) {
    return {
      title: "Artigo não encontrado | Busca Imóveis 013",
      description: "O artigo que você tentou acessar não foi encontrado.",
    };
  }

  return {
    title: `${post.titulo} | Busca Imóveis 013`,
    description: post.subtitulo,
    openGraph: {
      title: `${post.titulo} | Busca Imóveis 013`,
      description: post.subtitulo,
      images: [post.imagem],
      type: "article",
    },
  };
}

// ✅ Garante que o Next gere os slugs durante o build
export async function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

// ✅ Página do artigo
export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) {
    console.warn("❌ Artigo não encontrado para o slug:", slug);
    console.log("✅ Slugs disponíveis:", blogPosts.map((p) => p.slug));
    return (
      <main className="min-h-screen bg-[#f5f6f8] py-16">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h1 className="text-3xl font-bold text-gray-700 mb-6">Artigo não encontrado</h1>
          <p className="text-sm text-gray-500 mb-4">Slug procurado: {slug || "(vazio)"}</p>
          <p className="text-xs text-gray-400 mb-4">Slugs disponíveis: {blogPosts.map((p) => p.slug).join(", ")}</p>
          <Link href="/descubra013" className="text-[#0055aa] font-semibold hover:underline inline-flex items-center gap-2">
            ← Voltar para Descubra 013
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f6f8] py-16">
      <article className="max-w-4xl mx-auto px-6">
        <p className="text-sm text-gray-500 mb-4">⏱️ Leitura: {post.tempoLeitura}</p>
        <h1 className="text-4xl md:text-5xl font-bold text-[#111827] mb-6 leading-tight">{post.titulo}</h1>
        <p className="text-lg text-[#374151] mb-8 leading-relaxed">{post.subtitulo}</p>

        <div className="w-full rounded-xl shadow-md mb-10 overflow-hidden relative aspect-video">
          <Image
            src={post.imagem}
            alt={post.titulo}
            fill
            className="object-cover"
            quality={IMAGE_CONFIG.primary.quality}
            priority={IMAGE_CONFIG.primary.priority}
            loading={IMAGE_CONFIG.primary.loading}
            placeholder={IMAGE_CONFIG.primary.placeholder}
            blurDataURL={IMAGE_CONFIG.primary.blurDataURL}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 1200px"
          />
        </div>

        <div className="prose prose-lg text-[#1f2937] leading-relaxed whitespace-pre-line mb-12 prose-headings:text-[#111827] prose-p:text-[#374151] prose-strong:text-[#111827]">
          {post.conteudo}
        </div>

        <div className="text-center mt-10 pt-8 border-t border-gray-200">
          <Link href="/descubra013" className="text-[#0055aa] font-semibold hover:underline inline-flex items-center gap-2">
            ← Voltar para Descubra 013
          </Link>
        </div>
      </article>
    </main>
  );
}
