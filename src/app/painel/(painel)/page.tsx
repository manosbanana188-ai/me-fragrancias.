import Link from "next/link";
import { PageHeader } from "@/components/admin/PageHeader";
import { WhatsAppIcon } from "@/components/icons";
import { requireAdmin } from "@/lib/supabase/admin-guard";

export const metadata = { title: "Métricas" };

type Summary = { product_id: string | null; product_name: string | null; product_slug: string | null; clicks: number };
type Daily = { day: string; clicks: number };

const fmtDay = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "UTC" });

export default async function DashboardPage({ searchParams }: PageProps<"/painel">) {
  const { d } = await searchParams;
  const days = d === "30" ? 30 : 7;
  const { supabase, mfaEnabled } = await requireAdmin();

  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - (days - 1));
  const sinceIso = since.toISOString();

  const [{ data: summaryData }, { data: dailyData }] = await Promise.all([
    supabase.rpc("whatsapp_clicks_summary", { since: sinceIso }),
    supabase.rpc("whatsapp_clicks_daily", { since: sinceIso }),
  ]);
  const summary = ((summaryData ?? []) as Summary[]).map((s) => ({ ...s, clicks: Number(s.clicks) }));
  const dailyMap = new Map(((dailyData ?? []) as Daily[]).map((r) => [r.day, Number(r.clicks)]));

  // série completa, inclusive dias sem clique
  const series: { day: string; clicks: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const dt = new Date();
    dt.setDate(dt.getDate() - i);
    const key = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(dt);
    series.push({ day: key, clicks: dailyMap.get(key) ?? 0 });
  }

  const total = summary.reduce((a, s) => a + s.clicks, 0);
  const productClicks = summary.filter((s) => s.product_id).reduce((a, s) => a + s.clicks, 0);
  const maxDay = Math.max(1, ...series.map((s) => s.clicks));
  const maxProduct = Math.max(1, ...summary.map((s) => s.clicks));

  const tab = (n: number) =>
    `rounded-[var(--radius)] px-4 py-2 text-sm font-semibold transition-colors ${days === n ? "bg-primary text-on-primary" : "text-muted hover:text-text"}`;

  return (
    <>
      <PageHeader
        title="Métricas"
        subtitle="Cada vez que um cliente toca em um botão de WhatsApp da loja, conta aqui. É o termômetro do interesse nos produtos."
        action={
          <div className="flex rounded-[var(--radius-md)] border border-border bg-background p-1" role="tablist">
            <Link href="/painel?d=7" className={tab(7)} aria-current={days === 7}>7 dias</Link>
            <Link href="/painel?d=30" className={tab(30)} aria-current={days === 30}>30 dias</Link>
          </div>
        }
      />

      {!mfaEnabled && (
        <Link
          href="/painel/seguranca"
          className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-primary/60 bg-primary/10 p-4 text-sm transition-colors hover:bg-primary/15"
        >
          <span>
            <strong className="text-primary">Proteja o painel:</strong> ative a verificação em duas etapas. Leva 1 minuto e impede que alguém entre só com a senha.
          </span>
          <span className="btn btn-primary min-h-10 px-4 text-xs">Ativar agora</span>
        </Link>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Cliques no total", value: total, hint: "Todos os botões de WhatsApp somados" },
          { label: "Pedidos de produto", value: productClicks, hint: "Clicou em \"Pedir no WhatsApp\" num produto, já com o tamanho" },
          { label: "Fale com a gente", value: total - productClicks, hint: "Clicou no botão geral, para tirar dúvida" },
        ].map((k) => (
          <div key={k.label} className="rounded-[var(--radius-md)] border border-border bg-background p-5">
            <p className="label">{k.label}</p>
            <p className="display mt-2 text-5xl text-primary tabular-nums">{k.value}</p>
            <p className="mt-2 text-xs text-subtle">{k.hint}</p>
          </div>
        ))}
      </div>

      <section className="mt-6 rounded-[var(--radius-md)] border border-border bg-background p-5">
        <h2 className="label mb-1">Cliques por dia</h2>
        <p className="mb-5 text-xs text-subtle">Passe o mouse nas barras para ver o número de cada dia.</p>
        <div className="flex h-44 items-end gap-1" role="img" aria-label={`Cliques por dia nos últimos ${days} dias`}>
          {series.map((s) => (
            <div key={s.day} className="group relative flex h-full flex-1 flex-col justify-end">
              <div
                className="min-h-[2px] rounded-t-[2px] bg-primary/80 transition-colors group-hover:bg-primary"
                style={{ height: `${(s.clicks / maxDay) * 100}%` }}
              />
              <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-[var(--radius-sm)] bg-text px-1.5 py-0.5 text-xs font-semibold text-background group-hover:block">
                {s.clicks}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-subtle">
          <span>{fmtDay.format(new Date(series[0].day))}</span>
          <span>{fmtDay.format(new Date(series[series.length - 1].day))}</span>
        </div>
      </section>

      <section className="mt-6 rounded-[var(--radius-md)] border border-border bg-background p-5">
        <h2 className="label mb-1">Cliques por produto</h2>
        <p className="mb-5 text-xs text-subtle">Os produtos que mais geram pedidos aparecem primeiro. Clique no nome para editar.</p>
        {summary.length === 0 ? (
          <div className="py-10 text-center text-sm text-muted">
            <WhatsAppIcon className="mx-auto mb-3 size-8 text-border" />
            Nenhum clique nesse período ainda.
          </div>
        ) : (
          <ul className="space-y-3">
            {summary.map((s) => (
              <li key={s.product_id ?? "geral"}>
                <div className="mb-1 flex items-baseline justify-between gap-4 text-sm">
                  {s.product_id ? (
                    <Link href={`/painel/produtos/${s.product_id}`} className="truncate hover:text-primary">{s.product_name ?? "Produto removido"}</Link>
                  ) : (
                    <span className="truncate text-muted">Botão &quot;Fale com a gente&quot;</span>
                  )}
                  <span className="font-semibold tabular-nums text-primary">{s.clicks}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-surface">
                  <div className={`h-full rounded-full ${s.product_id ? "bg-primary" : "bg-muted/60"}`} style={{ width: `${(s.clicks / maxProduct) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
