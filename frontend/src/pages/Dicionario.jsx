import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { IconArrowLeft, IconSearch, IconVolume, IconTrash } from "../components/Icons";
import { PageBackground } from "../components/PageBackground";
import { lerMinhas, salvarMinhas, falar } from "../data/progresso";
import { romanizar } from "../data/romanizar";

const NIVEIS = [
  { v: "all", label: "Todos os níveis" },
  { v: "level1", label: "Iniciante (초급)" },
  { v: "level2", label: "Intermediário (중급)" },
  { v: "level3", label: "Avançado / Fluente (고급)" },
];
const GRADE_PT = { "초급": "Iniciante", "중급": "Intermediário", "고급": "Avançado" };
const SILABAS = ["가","나","다","마","바","사","아","자","하","고","노","도","모","보","소","오","조",
  "구","무","부","수","우","주","기","시","이","지","학","한","일","생","물","친","전","문","공","대","운","음","말","눈","손"];

export default function Dicionario() {
  const [q, setQ]           = useState("");
  const [params] = useSearchParams();
  const [nivel, setNivel]   = useState(() => NIVEIS.some((n) => n.v === params.get("nivel")) ? params.get("nivel") : "level1");
  const [itens, setItens]   = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro]     = useState("");
  const [minhas, setMinhas] = useState(() => lerMinhas());
  const [adicionando, setAdicionando] = useState(null);

  const buscar = async (termo, method) => {
    if (!termo.trim()) return;
    setCarregando(true); setErro(""); setItens([]);
    try {
      const params = new URLSearchParams({ q: termo.trim(), level: nivel, method, num: "20" });
      const r = await fetch(`/api/krdict?${params}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Erro ao buscar");
      setItens(j.items || []);
      if (!j.items?.length) setErro("Nenhuma palavra encontrada. Tente outra busca ou outro nível.");
    } catch (e) {
      setErro(e.message || "Não foi possível consultar o dicionário.");
    } finally {
      setCarregando(false);
    }
  };

  const sortear = () => {
    const s = SILABAS[Math.floor(Math.random() * SILABAS.length)];
    setQ(s);
    buscar(s, "start");
  };

  const jaTenho = (w) => minhas.some((m) => m.code === w.code);

  const adicionar = async (w) => {
    setAdicionando(w.code);
    let exemplo = "";
    try {
      const j = await (await fetch(`/api/krdict?code=${encodeURIComponent(w.code)}`)).json();
      exemplo = j.examples?.[0] || "";
    } catch { /* sem exemplo, tudo bem */ }
    const dicas = [w.pos, GRADE_PT[w.grade] && `nível ${GRADE_PT[w.grade]}`, w.en && `inglês: ${w.en}`].filter(Boolean);
    const card = {
      code: w.code,
      pt: w.pt || w.en || w.word,
      target: w.word,
      phonetic: romanizar(w.pronunciation || w.word),
      example: exemplo,
      exampleTranslation: "",
      tip: dicas.join(" · ") + (w.definitionKo ? ` — ${w.definitionKo}` : ""),
    };
    const novo = [...minhas, card];
    setMinhas(novo); salvarMinhas(novo); setAdicionando(null);
  };

  const remover = (code) => {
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
          Dados do 한국어기초사전 (Instituto Nacional da Língua Coreana)
        </p>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <form onSubmit={(e) => { e.preventDefault(); buscar(q, "include"); }}
          style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <input lang="ko" placeholder="Digite em coreano (ex: 사랑, 학교)" value={q}
            onChange={(e) => setQ(e.target.value)} />
          <select value={nivel} onChange={(e) => setNivel(e.target.value)}>
            {NIVEIS.map((n) => <option key={n.v} value={n.v}>{n.label}</option>)}
          </select>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn-primary" type="submit" disabled={carregando} style={{ flex: 1, display: "flex", gap: 6, alignItems: "center", justifyContent: "center" }}>
              <IconSearch size={16} color="#fff" /> Buscar
            </button>
            <button className="btn-yellow" type="button" disabled={carregando} onClick={sortear} style={{ flex: 1 }}>
              🎲 Sortear palavras
            </button>
          </div>
          <p style={{ fontSize: "0.78rem", color: "var(--muted)", fontWeight: 700 }}>
            Não sabe digitar em coreano? Use <Link to="/hangul" style={{ color: "var(--purple)" }}>o conversor Hangul</Link> ou o botão de sortear.
          </p>
        </form>
      </div>

      {carregando && <div style={{ textAlign: "center" }}><span className="spinner spinner-dark" /></div>}
      {erro && <div className="alert alert-error" style={{ marginBottom: 16 }}>{erro}</div>}

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {itens.map((w) => (
          <div key={w.code} className="card" style={{ textAlign: "left", padding: "16px 18px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span lang="ko" style={{ fontSize: "1.6rem", fontWeight: 900, color: "var(--purple)" }}>{w.word}</span>
              <button className="btn-secondary btn-icon" aria-label="Ouvir" onClick={() => falar(w.word, "ko-KR")}>
                <IconVolume size={15} />
              </button>
              <span style={{ marginLeft: "auto" }} className="badge badge-yellow">{GRADE_PT[w.grade] || w.grade || "—"}</span>
            </div>
            <p style={{ fontStyle: "italic", fontWeight: 700, color: "var(--muted)", fontSize: "0.85rem" }}>
              [{romanizar(w.pronunciation || w.word)}] · {w.pos}
            </p>
            <p style={{ fontWeight: 900, marginTop: 6 }}>{w.pt || w.en || "(sem tradução)"}</p>
            {w.en && w.pt && <p style={{ fontSize: "0.8rem", color: "var(--muted)", fontWeight: 700 }}>inglês: {w.en}</p>}
            {w.definitionKo && <p lang="ko" style={{ fontSize: "0.82rem", marginTop: 4 }}>{w.definitionKo}</p>}
            <button className={jaTenho(w) ? "btn-secondary btn-sm" : "btn-green btn-sm"}
              style={{ marginTop: 10 }} disabled={jaTenho(w) || adicionando === w.code}
              onClick={() => adicionar(w)}>
              {jaTenho(w) ? "✓ Já está nos seus cards" : adicionando === w.code ? "Adicionando…" : "+ Adicionar aos meus cards"}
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
