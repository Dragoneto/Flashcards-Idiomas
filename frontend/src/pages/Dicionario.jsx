import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { IconArrowLeft, IconSearch, IconVolume, IconTrash } from "../components/Icons";
import { PageBackground } from "../components/PageBackground";
import { lerMinhas, salvarMinhas, lerSabidos, salvarSabidos, falar } from "../data/progresso";
import { romanizar } from "../data/romanizar";
import { NIVEIS as NIVEIS_DECKS } from "../data/decksProntos";

const NIVEIS = [
  { v: "all", label: "Todos os níveis" },
  { v: "level1", label: "Iniciante" },
  { v: "level2", label: "Intermediário" },
  { v: "level3", label: "Avançado / Fluente" },
];
const NOME_NIVEL = { level1: "Iniciante", level2: "Intermediário", level3: "Avançado" };
const TEM_HANGUL = /[가-힣]/;
const WIKI = "https://en.wiktionary.org";

// Lista própria: todas as palavras/frases dos decks do app, por nível.
const LISTA = (() => {
  const vistos = new Set();
  const out = [];
  for (const nv of NIVEIS_DECKS) {
    for (const cat of nv.categorias) {
      for (const c of cat.cards) {
        if (!c.target || vistos.has(c.target)) continue;
        vistos.add(c.target);
        out.push({
          code: c.target, word: c.target, pt: c.pt,
          phonetic: c.phonetic || romanizar(c.target),
          example: c.example || "", exampleTranslation: c.exampleTranslation || "",
          tip: c.tip || "", nivel: nv.krdict, fonte: "local",
        });
      }
    }
  }
  return out;
})();

const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const embaralhar = (arr) => [...arr].sort(() => Math.random() - 0.5);
const limpaHtml = (h = "") => {
  const d = document.createElement("div");
  d.innerHTML = h;
  d.querySelectorAll("style,script").forEach((e) => e.remove());
  return d.textContent.replace(/\s+/g, " ").trim();
};

async function traduzir(texto) {
  try {
    const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(texto)}&langpair=en|pt-BR`);
    const j = await r.json();
    const t = j?.responseData?.translatedText;
    return t && !/MYMEMORY|QUERY LENGTH/i.test(t) ? t : "";
  } catch { return ""; }
}

async function buscarWiktionary(termo) {
  const sr = await fetch(`${WIKI}/w/api.php?action=opensearch&format=json&origin=*&limit=10&namespace=0&search=${encodeURIComponent(termo)}`);
  const titulos = ((await sr.json())[1] || []).filter((t) => TEM_HANGUL.test(t)).slice(0, 6);
  const res = await Promise.all(titulos.map(async (t) => {
    try {
      const r = await fetch(`${WIKI}/api/rest_v1/page/definition/${encodeURIComponent(t)}`);
      if (!r.ok) return null;
      const ko = (await r.json()).ko;
      if (!ko?.length) return null;
      const defs = ko.flatMap((e) => (e.definitions || []).slice(0, 2).map((d) => limpaHtml(d.definition)))
        .filter(Boolean).slice(0, 3);
      if (!defs.length) return null;
      const en = [...new Set(defs.join("; ").split(/;\s*/).map((x) => x.trim()).filter(Boolean))].join("; ");
      const pt = await traduzir(en);
      return {
        code: t, word: t, en, pt: pt || en, phonetic: romanizar(t),
        example: "", exampleTranslation: "", tip: ko[0].partOfSpeech || "", fonte: "wiktionary",
      };
    } catch { return null; }
  }));
  return res.filter(Boolean);
}

export default function Dicionario() {
  const [q, setQ] = useState("");
  const [params] = useSearchParams();
  const [nivel, setNivel] = useState(() => NIVEIS.some((n) => n.v === params.get("nivel")) ? params.get("nivel") : "level1");
  const [itens, setItens] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [minhas, setMinhas] = useState(() => lerMinhas());
  const buscaId = useRef(0); // ignora respostas de buscas antigas

  const doNivel = (n) => LISTA.filter((w) => n === "all" || w.nivel === n);

  const sortear = (n = nivel) => {
    buscaId.current++; setCarregando(false);
    setErro(""); setQ("");
    setItens(embaralhar(doNivel(n)).slice(0, 12));
  };

  useEffect(() => { sortear(nivel); /* eslint-disable-next-line */ }, []);

  const buscar = async (termo) => {
    const t = termo.trim();
    if (!t) return;
    const id = ++buscaId.current;
    setErro(""); setCarregando(true);
    const nt = norm(t);
    const locais = doNivel(nivel).filter((w) => w.word.includes(t) || norm(w.pt).includes(nt)).slice(0, 20);
    setItens(locais);
    let extras = [];
    if (TEM_HANGUL.test(t)) {
      try {
        extras = (await buscarWiktionary(t)).filter((w) => !locais.some((l) => l.code === w.code));
      } catch {
        if (!locais.length && id === buscaId.current) setErro("Não foi possível consultar o Wiktionary agora. Tente de novo.");
      }
    }
    if (id !== buscaId.current) return; // chegou uma busca mais nova
    const todos = [...locais, ...extras];
    setItens(todos);
    if (!todos.length && !erro) {
      setErro(TEM_HANGUL.test(t)
        ? "Nenhuma palavra encontrada."
        : "Nada na lista do app. Para buscar qualquer palavra, digite em coreano (use o conversor Hangul).");
    }
    setCarregando(false);
  };

  const jaTenho = (w) => minhas.some((m) => m.code === w.code);

  const adicionar = (w) => {
    const card = {
      code: w.code, pt: w.pt, target: w.word, phonetic: w.phonetic,
      example: w.example, exampleTranslation: w.exampleTranslation,
      tip: w.tip + (w.en && w.fonte === "wiktionary" ? ` · inglês: ${w.en}` : ""),
    };
    const novo = [...minhas, card];
    setMinhas(novo); salvarMinhas(novo);
  };

  const remover = (code) => {
    // O progresso de estudo é salvo por posição: ao remover, tira o índice e desloca os seguintes.
    const pos = minhas.findIndex((m) => m.code === code);
    if (pos >= 0) {
      const sabidos = lerSabidos("ko", "minhas-palavras");
      salvarSabidos("ko", "minhas-palavras",
        sabidos.filter((i) => i !== pos).map((i) => (i > pos ? i - 1 : i)));
    }
    const novo = minhas.filter((m) => m.code !== code);
    setMinhas(novo); salvarMinhas(novo);
  };

  return (
    <div className="page">
      <PageBackground seed={2} />

      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
        <Link to="/prontos">
          <button className="btn-secondary btn-sm" style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <IconArrowLeft size={14} /> Decks prontos
          </button>
        </Link>
        {minhas.length > 0 && (
          <Link to="/prontos/ko/minhas-palavras">
            <button className="btn-primary btn-sm">Estudar minhas palavras ({minhas.length})</button>
          </Link>
        )}
      </div>

      <div style={{ textAlign: "center", marginBottom: 18 }}>
        <h1 style={{ fontSize: "2rem", fontWeight: 900, color: "var(--purple)" }}>Dicionário de coreano</h1>
        <p style={{ color: "var(--muted)", fontWeight: 700, fontSize: "0.9rem", marginTop: 4 }}>
          Lista do app por nível + Wiktionary (busca livre), traduzido com MyMemory
        </p>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <form onSubmit={(e) => { e.preventDefault(); buscar(q); }}
          style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <input placeholder="Coreano ou português (ex: 사랑, escola)" value={q}
            onChange={(e) => setQ(e.target.value)} />
          <select value={nivel} onChange={(e) => { setNivel(e.target.value); if (!q.trim()) sortear(e.target.value); }}>
            {NIVEIS.map((n) => <option key={n.v} value={n.v}>{n.label}</option>)}
          </select>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn-primary" type="submit" disabled={carregando} style={{ flex: 1, display: "flex", gap: 6, alignItems: "center", justifyContent: "center" }}>
              <IconSearch size={16} color="#fff" /> Buscar
            </button>
            <button className="btn-yellow" type="button" disabled={carregando} onClick={() => sortear()} style={{ flex: 1 }}>
              Sortear palavras
            </button>
          </div>
          <p style={{ fontSize: "0.78rem", color: "var(--muted)", fontWeight: 700 }}>
            Não sabe digitar em coreano? Use <Link to="/hangul" style={{ color: "var(--purple)" }}>o conversor Hangul</Link> ou o botão de sortear.
            O filtro de nível vale só para a lista do app.
          </p>
        </form>
      </div>

      {carregando && <div style={{ textAlign: "center" }}><span className="spinner spinner-dark" /></div>}
      {erro && <div className="alert alert-error" style={{ marginBottom: 16 }}>{erro}</div>}

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {itens.map((w) => (
          <div key={`${w.fonte}-${w.code}`} className="card" style={{ textAlign: "left", padding: "16px 18px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span lang="ko" style={{ fontSize: "1.5rem", fontWeight: 900, color: "var(--purple)" }}>{w.word}</span>
              <button className="btn-secondary btn-icon" aria-label="Ouvir" onClick={() => falar(w.word, "ko-KR")}>
                <IconVolume size={15} />
              </button>
              <span style={{ marginLeft: "auto" }} className="badge badge-yellow">
                {w.fonte === "wiktionary" ? "Wiktionary" : NOME_NIVEL[w.nivel]}
              </span>
            </div>
            <p style={{ fontStyle: "italic", fontWeight: 700, color: "var(--muted)", fontSize: "0.85rem" }}>
              [{w.phonetic}]{w.fonte === "wiktionary" && w.tip ? ` · ${w.tip}` : ""}
            </p>
            <p style={{ fontWeight: 900, marginTop: 6 }}>{w.pt}</p>
            {w.en && w.en !== w.pt && <p style={{ fontSize: "0.8rem", color: "var(--muted)", fontWeight: 700 }}>inglês: {w.en}</p>}
            {w.example && <p lang="ko" style={{ fontSize: "0.82rem", marginTop: 4 }}>{w.example}</p>}
            <button className={jaTenho(w) ? "btn-secondary btn-sm" : "btn-green btn-sm"}
              style={{ marginTop: 10 }} disabled={jaTenho(w)} onClick={() => adicionar(w)}>
              {jaTenho(w) ? "Já está nos seus cards" : "+ Adicionar aos meus cards"}
            </button>
          </div>
        ))}
      </div>

      {minhas.length > 0 && (
        <div style={{ marginTop: 28 }}>
          <h2 style={{ fontWeight: 900, color: "var(--purple)", marginBottom: 10 }}>Minhas palavras ({minhas.length})</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {minhas.map((m) => (
              <div key={m.code} className="deck-card" style={{ background: "#fff", cursor: "default", padding: "10px 14px" }}>
                <span lang="ko" style={{ fontWeight: 900, fontSize: "1.1rem" }}>{m.target}</span>
                <span style={{ flex: 1, color: "var(--muted)", fontWeight: 700 }}>{m.pt}</span>
                <button className="btn-danger btn-icon" aria-label={`Remover ${m.target}`} onClick={() => remover(m.code)}>
                  <IconTrash size={14} color="#fff" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
