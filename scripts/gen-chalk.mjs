// Textura de giz (máscara em tons de cinza): branco = pó de giz, preto = falha.
// Riscos secos na diagonal + falhas grandes + grão fino. Rodar: node scripts/gen-chalk.mjs
import sharp from "sharp";

const S = 512;
const px = new Float32Array(S * S).fill(1);
const rnd = (a, b) => a + Math.random() * (b - a);

// falhas grandes e suaves (onde o giz "pulou")
const blot = await sharp(Buffer.from(Array.from({ length: 32 * 32 }, () => Math.random() * 255)), { raw: { width: 32, height: 32, channels: 1 } })
  .resize(S, S, { kernel: "cubic" }).blur(6).raw().toBuffer();
for (let i = 0; i < S * S; i++) {
  const v = blot[i] / 255;
  if (v < 0.38) px[i] *= 0.25 + (v / 0.38) * 0.75;
}

// riscos secos: traços finos e curtos, quase todos na mesma direção (como o giz arrastando)
for (let n = 0; n < 2600; n++) {
  const len = rnd(8, 46), ang = rnd(-0.75, -0.45) + (Math.random() < 0.15 ? rnd(-0.6, 0.6) : 0);
  const x0 = rnd(0, S), y0 = rnd(0, S), dark = rnd(0.05, 0.6), w = Math.random() < 0.8 ? 1 : 2;
  for (let s = 0; s < len; s++) {
    const x = Math.round(x0 + Math.cos(ang) * s), y = Math.round(y0 + Math.sin(ang) * s);
    for (let k = 0; k < w; k++) {
      const xx = ((x + k) % S + S) % S, yy = ((y) % S + S) % S;
      px[yy * S + xx] *= 1 - dark * (0.6 + 0.4 * Math.sin((s / len) * Math.PI));
    }
  }
}

// grão fino
for (let i = 0; i < S * S; i++) {
  const r = Math.random();
  if (r < 0.06) px[i] *= rnd(0, 0.5);
  else px[i] *= rnd(0.88, 1);
}

const out = Buffer.from(Array.from(px, (v) => Math.max(0, Math.min(255, Math.round(v * 255)))));
await sharp(out, { raw: { width: S, height: S, channels: 1 } }).blur(0.45).resize(256).webp({ quality: 62 }).toFile("public/textures/chalk.webp");
console.log("ok");
