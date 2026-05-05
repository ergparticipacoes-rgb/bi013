export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white">
      <header className="p-4 border-b bg-neutral013bg">Painel Administrativo</header>
      <main className="p-6">{children}</main>
    </div>
  );
}


