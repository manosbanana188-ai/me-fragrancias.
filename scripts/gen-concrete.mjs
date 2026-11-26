// Textura de cimento no mesmo cinza do fundo do logo (#2A2A28), para o logo parecer sem fundo.
// Rodar: node scripts/gen-concrete.mjs
import sharp from "sharp";

const W = 960, H = 660;
const noise = async (w, h) => {
  const buf = Buffer.alloc(w * h);
  for (let i = 0; i < buf.length; i++) buf[i] = Math.random() * 255;
  return sharp(buf, { raw: { width: w, height: h, channels: 1 } }).resize(W, H, { kernel: "cubic" }).blur(w < 100 ? 18 : 1.2).raw().toBuffer();
};

const [low, mid, fine] = await Promise.all([noise(22, 15), noise(132, 90), noise(W, H)]);
const out = Buffer.alloc(W * H * 3);
for (let i = 0; i < W * H; i++) {
  const n = (low[i] - 128) * 0.11 + (mid[i] - 128) * 0.05 + (fine[i] - 128) * 0.06;
  // poros escuros esparsos
  const pore = fine[i] > 250 ? -10 : 0;
  const v = 41 + n + pore;
  out[i * 3] = Math.max(0, Math.min(255, v + 1));
  out[i * 3 + 1] = Math.max(0, Math.min(255, v + 1));
  out[i * 3 + 2] = Math.max(0, Math.min(255, v - 1));
}
await sharp(out, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 62, mozjpeg: true }).toFile("public/textures/concrete.jpg");
console.log("ok");
