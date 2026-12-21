import type { Metadata } from "next";
import { Logo } from "@/components/Logo";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Connexion à l'administration", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ suite?: string }> }) {
  const { suite } = await searchParams;
  return (
    <main className="on-dark flex min-h-svh items-center justify-center bg-nuit px-5 text-white">
      <div className="w-full max-w-sm">
        <Logo />
        <h1 className="mt-10 text-3xl">Administration</h1>
        <p className="mt-2 text-sable">Accès réservé à l'équipe ACP.</p>
        <LoginForm suite={suite} />
      </div>
    </main>
  );
}
