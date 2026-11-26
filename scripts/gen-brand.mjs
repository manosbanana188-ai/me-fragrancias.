// Recria cópias públicas da logo fornecida com a identidade da loja.
import { copyFileSync } from "node:fs";
copyFileSync("public/logo-wide.png", "public/logo.png");
console.log("Logo pública atualizada.");
