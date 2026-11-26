import Link from "next/link";
import { MarkIcon } from "@/components/icons";

export default function NotFound() {
  return (
    <main className="grid flex-1 place-items-center px-4 py-24 text-center">
      <div>
        <MarkIcon className="mx-auto w-16 text-primary" />
        <h1 className="display mt-6 text-6xl">Página não encontrada</h1>
        <p className="mt-3 text-muted">Esse link não existe mais ou o produto saiu de linha.</p>
        <Link href="/" className="btn btn-primary mt-8">Voltar para a loja</Link>
      </div>
    </main>
  );
}
