"use client";
import { useId, useRef, useState } from "react";
import { instagramUrl } from "@/lib/format";

export function InstagramOrder({ handle, message }: { handle: string; message: string }) {
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const [status, setStatus] = useState("");

  async function copyOrder() {
    try {
      await navigator.clipboard.writeText(message);
      setStatus("Pedido copiado. Cole na conversa com a loja.");
    } catch {
      field.current?.focus();
      field.current?.select();
      setStatus("Copie o texto selecionado e envie na conversa.");
    }
  }

  return (
    <div className="mt-3 space-y-2">
      <label htmlFor={id} className="label">Resumo do pedido</label>
      <textarea id={id} ref={field} readOnly value={message} rows={4} className="input w-full" />
      <div className="grid gap-2 sm:grid-cols-2">
        <button type="button" className="btn btn-ghost" onClick={copyOrder}>Copiar pedido</button>
        <a className="btn btn-primary" target="_blank" rel="noopener noreferrer" href={instagramUrl(handle)}>Abrir Instagram</a>
      </div>
      <p className="text-xs text-muted" role="status">{status || "Copie o resumo e envie pelo Instagram."}</p>
    </div>
  );
}
