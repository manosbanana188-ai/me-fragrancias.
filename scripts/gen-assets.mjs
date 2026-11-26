// Gera a textura de grão (public/textures/grain.webp). Logo, ícones e og-image: scripts/gen-brand.mjs
import sharp from "sharp";

// textura de grão (tileável)
const n = 128, px = Buffer.alloc(n * n * 4);
for (let i = 0; i < n * n; i++) { const v = Math.random() * 255; px.set([v, v, v, Math.random() * 40], i * 4); }
await sharp(px, { raw: { width: n, height: n, channels: 4 } }).webp({ quality: 40, alphaQuality: 40 }).toFile("public/textures/grain.webp");
console.log("assets ok");
