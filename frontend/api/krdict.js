// Função serverless da Vercel: proxy para a Open API do 한국어기초사전 (krdict),
// do Instituto Nacional da Língua Coreana. A chave fica só no servidor
// (variável de ambiente KRDICT_API_KEY), nunca no navegador.
//
// GET /api/krdict?q=사랑&level=level1&method=start&num=20
// GET /api/krdict?code=12345            → exemplos de uma palavra (view)
import { XMLParser } from "fast-xml-parser";

const BASE = "https://krdict.korean.go.kr/api";
const LEVELS = new Set(["all", "level1", "level2", "level3"]);
const METHODS = new Set(["exact", "include", "start", "end"]);

const parser = new XMLParser({
  ignoreAttributes: true,
  parseTagValue: false,
  trimValues: true,
  isArray: (name) => ["item", "sense", "translation", "sense_info", "example_info"].includes(name),
});

const asText = (v) => (v == null ? "" : typeof v === "object" ? (v["#text"] ?? "") : String(v)).trim();

async function getXml(path, params) {
  const url = `${BASE}/${path}?${new URLSearchParams(params)}`;
  const r = await fetch(url, { headers: { Accept: "application/xml" } });
  const text = await r.text();
  const doc = parser.parse(text);
  if (doc.error) {
    const e = new Error(asText(doc.error.message) || "Erro na API do krdict");
    e.code = asText(doc.error.error_code);
    throw e;
  }
  return doc.channel || {};
}

// Tradução EN → PT-BR (MyMemory, gratuita). Se falhar, devolve vazio.
async function toPt(text) {
  if (!text) return "";
  try {
    const u = `https://api.mymemory.translated.net/get?${new URLSearchParams({ q: text, langpair: "en|pt-BR" })}`;
    const j = await (await fetch(u)).json();
    const t = asText(j?.responseData?.translatedText);
    return t && t.toLowerCase() !== text.toLowerCase() ? t : "";
  } catch {
    return "";
  }
}

export default async function handler(req, res) {
  const key = process.env.KRDICT_API_KEY;
  if (!key) {
    return res.status(500).json({ error: "A chave KRDICT_API_KEY não está configurada na Vercel." });
  }

  try {
    // ── Detalhe: exemplos de uma palavra ──
    if (req.query.code) {
      const ch = await getXml("view", {
        key, method: "target_code", q: String(req.query.code), translated: "y", trans_lang: "1",
      });
      const item = (ch.item || [])[0] || {};
      const wi = item.word_info || {};
      const examples = [];
      for (const s of wi.sense_info || []) {
        for (const ex of s.example_info || []) {
          const t = asText(ex.example);
          if (t && examples.length < 3) examples.push(t);
        }
      }
      return res.status(200).json({ code: String(req.query.code), examples });
    }

    // ── Busca ──
    const q = String(req.query.q || "").trim();
    if (!q) return res.status(400).json({ error: "Informe uma palavra em coreano (q)." });
    const level  = LEVELS.has(req.query.level) ? req.query.level : "all";
    const method = METHODS.has(req.query.method) ? req.query.method : "include";
    const num    = Math.min(Math.max(parseInt(req.query.num, 10) || 20, 10), 50);
    const start  = Math.min(Math.max(parseInt(req.query.start, 10) || 1, 1), 1000);

    const ch = await getXml("search", {
      key, q, part: "word", sort: "popular", translated: "y", trans_lang: "1",
      advanced: "y", method, level, type1: "word", num: String(num), start: String(start),
    });

    const items = (ch.item || []).map((it) => {
      const sense = (it.sense || [])[0] || {};
      const tr = (sense.translation || [])[0] || {};
      return {
        code: asText(it.target_code),
        word: asText(it.word),
        pronunciation: asText(it.pronunciation).replace(/[ːˑ\s]/g, ""),
        grade: asText(it.word_grade),
        pos: asText(it.pos),
        definitionKo: asText(sense.definition),
        en: asText(tr.trans_word),
        enDef: asText(tr.trans_dfn),
      };
    }).filter((w) => w.word);

    // Traduz para português (em paralelo, com limite).
    await Promise.all(items.slice(0, 30).map(async (w) => { w.pt = await toPt(w.en || w.enDef); }));

    res.setHeader("Cache-Control", "s-maxage=86400, stale-while-revalidate");
    return res.status(200).json({ total: Number(asText(ch.total)) || items.length, items });
  } catch (e) {
    return res.status(502).json({ error: e.message || "Falha ao consultar o krdict", code: e.code || null });
  }
}
