/* eslint-disable @next/next/no-img-element -- <img> é o que o ImageResponse (Satori) entende */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { finalPrice, formatBRL, hasPromo } from "@/lib/format";
import { getProductBySlug, getSettings } from "@/lib/queries";

export const runtime = "nodejs";

const W = 1200;
const H = 630;

async function toDataUri(url: string, width: number, height: number, fit: "cover" | "contain") {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`imagem ${res.status}`);
  const buf = await sharp(Buffer.from(await res.arrayBuffer()))
    .resize(width, height, { fit, background: "#2A2A2A" })
    .jpeg({ quality: 85 })
    .toBuffer();
  return `data:image/jpeg;base64,${buf.toString("base64")}`;
}

/** Imagem de prévia (og:image) para o link do produto no WhatsApp: 1200x630, JPG < 300KB. */
export async function GET(request: Request, { params }: RouteContext<"/api/og/[slug]">) {
  const { slug } = await params;
  const origin = new URL(request.url).origin;
  const [product, settings, font] = await Promise.all([
    getProductBySlug(slug),
    getSettings(),
    readFile(join(process.cwd(), "src/assets/fonts/Anton-Regular.ttf")),
  ]);

  if (!product) {
    return Response.redirect(`${origin}/opengraph-image.jpg`, 302);
  }

  const abs = (u: string) => (u.startsWith("http") ? u : `${origin}${u.startsWith("/") ? "" : "/"}${u}`);
  const first = product.product_images[0];
  const [photo, logo] = await Promise.all([
    first ? toDataUri(abs(first.url), 520, 630, "cover").catch(() => null) : null,
    toDataUri(abs(settings.logo_url || "/logo-wide.png"), 340, 254, "cover").catch(() => null),
  ]);

  const promo = hasPromo(product);
  const png = new ImageResponse(
    (
      <div style={{ width: W, height: H, display: "flex", background: "#1C1C1C", fontFamily: "Anton" }}>
        <div style={{ width: 520, height: H, display: "flex", background: "#2A2A2A" }}>
          {photo && <img src={photo} width={520} height={630} style={{ objectFit: "cover" }} alt="" />}
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "44px 56px 48px" }}>
          {logo ? <img src={logo} width={220} height={164} style={{ borderRadius: 4 }} alt="" /> : <div style={{ display: "flex" }} />}
          <div style={{ display: "flex", flexDirection: "column" }}>
            {product.brand && (
              <div style={{ display: "flex", fontSize: 22, letterSpacing: 6, color: "#D0D2D1", textTransform: "uppercase", marginBottom: 10 }}>
                {product.brand}
              </div>
            )}
            <div style={{ display: "flex", fontSize: product.name.length > 28 ? 58 : 72, lineHeight: 1, color: "#F2F2F2", textTransform: "uppercase" }}>
              {product.name}
            </div>
            <div style={{ display: "flex", alignItems: "baseline", marginTop: 26 }}>
              <div style={{ display: "flex", fontSize: 76, color: "#EBC404" }}>{formatBRL(finalPrice(product))}</div>
              {promo && (
                <div style={{ display: "flex", fontSize: 34, color: "#9A9C9B", marginLeft: 20, textDecoration: "line-through" }}>
                  {formatBRL(product.price)}
                </div>
              )}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", fontSize: 22, letterSpacing: 4, color: "#1C1C1C", background: "#EBC404", padding: "10px 18px", alignSelf: "flex-start", textTransform: "uppercase" }}>
            Peça pelo WhatsApp
          </div>
        </div>
      </div>
    ),
    { width: W, height: H, fonts: [{ name: "Anton", data: font, weight: 400, style: "normal" }] },
  );

  const jpg = await sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpg), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
