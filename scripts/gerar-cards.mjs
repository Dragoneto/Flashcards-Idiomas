// Gera frontend/src/data/cardsGerados.js a partir das sementes em scripts/sementes/.
//
//   node scripts/gerar-cards.mjs              -> gera os cards (romanização local)
//   node scripts/gerar-cards.mjs --validar    -> antes, confere cada palavra de vocabulário no
//                                                Wiktionary (API) e traz a definição em inglês
//
// Cada card vai para a categoria certa (id) e herda o nível dela em decksProntos.js.
// O merge com os cards existentes (sem duplicar) acontece lá, em tempo de execução.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { romanizar } from "../frontend/src/data/romanizar.js";
import { VOCABULARIO } from "./sementes/vocabulario.mjs";
import { FRASES_BASICO } from "./sementes/frases-basico.mjs";
import { FRASES_INTERMEDIARIO, FRASES_AVANCADO } from "./sementes/frases-intermediario.mjs";
import { FRASES_FLUENTE } from "./sementes/frases-fluente.mjs";
import { HANGUL_SILABAS } from "./sementes/hangul-silabas.mjs";

const validar = process.argv.includes("--validar");
const SAIDA = join(dirname(fileURLToPath(import.meta.url)), "../frontend/src/data/cardsGerados.js");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function noWiktionary(palavra) {
  try {
    const r = await fetch(`https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(palavra)}`,
      { headers: { "User-Agent": "flashcards-idiomas/1.0 (projeto academico)" } });
    if (!r.ok) return null;
    const ko = (await r.json()).ko;
    const def = ko?.[0]?.definitions?.[0]?.definition || "";
    return def.replace(/<[^>]+>/g, "").trim() || "(sem definição)";
  } catch { return null; }
}

const fontes = { ...VOCABULARIO, ...FRASES_BASICO, ...FRASES_INTERMEDIARIO, ...FRASES_AVANCADO, ...FRASES_FLUENTE, ...HANGUL_SILABAS };
const saida = {};
const naoEncontradas = [];

for (const [cat, pares] of Object.entries(fontes)) {
  saida[cat] = [];
  const vocab = cat in VOCABULARIO;
  for (const [pt, target] of pares) {
    if (validar && vocab) {
      const def = await noWiktionary(target);
      await sleep(150);
      if (!def) naoEncontradas.push(`${cat}: ${target} (${pt})`);
    }
    saida[cat].push({ pt, target, phonetic: romanizar(target) });
  }
}

const corpo = Object.entries(saida).map(([cat, cards]) =>
  `  ${JSON.stringify(cat)}: [\n${cards.map((c) => `    ${JSON.stringify(c)},`).join("\n")}\n  ],`).join("\n");
writeFileSync(SAIDA, `// GERADO por scripts/gerar-cards.mjs — não edite à mão. Cards extras por categoria (id).\nexport const GERADOS = {\n${corpo}\n};\n`);

const total = Object.values(saida).reduce((n, l) => n + l.length, 0);
console.log(`${total} cards gerados em ${Object.keys(saida).length} categorias -> ${SAIDA}`);
if (validar) console.log(naoEncontradas.length ? `Sem entrada no Wiktionary:\n - ${naoEncontradas.join("\n - ")}` : "Todas as palavras de vocabulário existem no Wiktionary.");
