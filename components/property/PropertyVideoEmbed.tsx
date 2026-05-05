import { extractYouTubeId } from "@/lib/youtube";

type Props = {
  externalVideoUrl?: string | null;
};

export function PropertyVideoEmbed({ externalVideoUrl }: Props) {
  const videoId = extractYouTubeId(externalVideoUrl);

  if (!videoId) return null;

  return (
    <section className="mt-8 rounded-2xl border bg-white p-4 shadow-sm">
      <h2 className="mb-3 text-xl font-semibold text-slate-900">Vídeo do imóvel</h2>

      <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
        <iframe
          src={`https://www.youtube.com/embed/${videoId}`}
          title="Vídeo do imóvel"
          className="h-full w-full"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    </section>
  );
}
