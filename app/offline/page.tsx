export default function OfflinePage() {
  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-2xl flex-col items-center justify-center px-6 text-center">
      <h1 className="text-2xl font-semibold text-white">Sem conexao</h1>
      <p className="mt-3 text-sm text-zinc-300">
        Sem conexao. Verifique sua internet.
      </p>
    </main>
  );
}
