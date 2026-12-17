import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { IconArrowLeft } from "../components/Icons";
import { PageBackground } from "../components/PageBackground";
import { IDIOMAS_PRONTOS, NIVEIS, CATEGORIA_MINHAS } from "../data/decksProntos";
import { lerSabidos, lerMinhas } from "../data/progresso";

const LANG = "ko";
const NIVEL_KEY = "prontos:nivel";

function nivelSalvo() {
  try { return localStorage.getItem(NIVEL_KEY) || "iniciante"; } catch { return "iniciante"; }
}

export default function Prontos() {
  const navigate = useNavigate();
  const idioma = IDIOMAS_PRONTOS[LANG];
  const [nivelId, setNivelId] = useState(nivelSalvo);
  const nivel = NIVEIS.find((n) => n.id === nivelId) || NIVEIS[0];
  const minhas = lerMinhas();
  const logado = Boolean(localStorage.getItem("token"));

  const escolher = (id) => {
    setNivelId(id);
    try { localStorage.setItem(NIVEL_KEY, id); } catch { /* ok */ }
  };

  const contar = (cats) => {
    const total = cats.reduce((n, c) => n + c.cards.length, 0);
    const feitos = cats.reduce((n, c) => n + lerSabidos(LANG, c.id).length, 0);
    return { total, feitos };
  };
  const { total, feitos } = contar(nivel.categorias);

  const categorias = minhas.length
    ? [{ ...CATEGORIA_MINHAS, cards: minhas }, ...nivel.categorias]
    : nivel.categorias;

  return (
    <div className="page">
      <PageBackground seed={0} />

      <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: 12 }}>
        <Link to={logado ? "/" : "/login"}>
          <button className="btn-secondary btn-sm" style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <IconArrowLeft size={14} /> {logado ? "Meus decks" : "Entrar"}
          </button>
        </Link>
      </div>

      <div style={{ textAlign: "center", marginBottom: 18 }}>
        <img src="https://flagcdn.com/h80/kr.png" alt="Coreia do Sul" height={48}
          style={{ borderRadius: 6, border: "2.5px solid #2D3436", boxShadow: "3px 3px 0 rgba(0,0,0,0.15)" }} />
        <h1 style={{ fontSize: "2.1rem", fontWeight: 900, color: idioma.accent, marginTop: 10 }}>
          Coreano por níveis
        </h1>
        <p style={{ color: "var(--muted)", fontWeight: 700, fontSize: "0.92rem", marginTop: 4 }}>
          Rodadas de 10 cards que misturam novidades e revisão.
        </p>
      </div>

      {/* ── Seletor de nível ── */}
      <div role="tablist" aria-label="Nível" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 14 }}>
        {NIVEIS.map((n) => {
          const ativo = n.id === nivel.id;
          const c = contar(n.categorias);
          return (
            <button key={n.id} role="tab" aria-selected={ativo} onClick={() => escolher(n.id)}
              className={ativo ? "btn-primary" : "btn-secondary"}
              style={{ padding: "10px 4px", borderRadius: 16, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
              <span style={{ fontSize: "1.3rem" }}>{n.emoji}</span>
              <span style={{ fontSize: "0.78rem" }}>{n.name}</span>
              <span style={{ fontSize: "0.68rem", opacity: 0.8 }}>{c.feitos}/{c.total}</span>
            </button>
          );
        })}
      </div>

      <div className="card" style={{ marginBottom: 18, padding: "14px 18px" }}>
        <p style={{ fontWeight: 800, color: "var(--muted)", fontSize: "0.9rem" }}>{nivel.desc}</p>
        <div style={{ height: 10, background: "#fff", borderRadius: 999, margin: "10px 0 6px",
          border: "2px solid var(--dark)", overflow: "hidden" }}>
          <div style={{ width: `${total ? (feitos / total) * 100 : 0}%`, height: "100%", background: "var(--green)", transition: "width .4s" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span className="badge badge-green">{feitos} de {total} dominados</span>
          <span style={{ fontSize: "0.8rem", fontWeight: 800, color: "var(--muted)" }}>
            {nivel.categorias.length} temas
          </span>
        </div>
        <button className="btn-primary bounce-in" onClick={() => navigate(`/estudar/${nivel.id}`)}
          style={{ width: "100%", marginTop: 14, padding: "16px", fontSize: "1.25rem" }}>
          Bora aprender! <span style={{ fontSize: "0.85rem", opacity: 0.85 }}>(mistura tudo do {nivel.name})</span>
        </button>
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <button className="btn-yellow btn-sm" style={{ flex: 1 }} onClick={() => navigate("/estudar/todos")}>
            Misturar todos os níveis
          </button>
          <Link to={`/dicionario?nivel=${nivel.krdict}`} style={{ flex: 1 }}>
            <button className="btn-teal btn-sm" style={{ width: "100%" }}>Dicionário</button>
          </Link>
          <Link to="/revisar" style={{ flex: 1 }}>
            <button className="btn-primary btn-sm" style={{ width: "100%" }}>Estudo de hoje</button>
          </Link>
        </div>
      </div>

      <h2 style={{ fontWeight: 900, color: "var(--dark)", fontSize: "1.1rem", margin: "4px 0 10px" }}>
        Ou escolha um tema do {nivel.name}
      </h2>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {categorias.map((c) => {
          const feitosCat = lerSabidos(LANG, c.id).length;
          const pct = Math.round((feitosCat / c.cards.length) * 100);
          const ir = () => navigate(`/prontos/${LANG}/${c.id}`);
          return (
            <div key={c.id} className="deck-card" role="button" tabIndex={0}
              style={{ background: c.color.bg, borderColor: c.color.border }}
              onClick={ir} onKeyDown={(e) => { if (e.key === "Enter") ir(); }}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: "#fff",
                border: `2.5px solid ${c.color.border}`, display: "flex", alignItems: "center",
                justifyContent: "center", fontSize: "1.6rem", flexShrink: 0,
                boxShadow: "3px 3px 0 rgba(0,0,0,0.12)" }}>
                {c.emoji}
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 900, fontSize: "1.05rem", color: c.color.border }}>{c.name}</p>
                <p style={{ color: "var(--muted)", fontSize: "0.82rem", fontWeight: 700, marginTop: 2 }}>
                  {c.cards.length} cards · {feitosCat} dominados
                </p>
                <div style={{ height: 8, background: "#fff", borderRadius: 999, marginTop: 8,
                  border: `1.5px solid ${c.color.border}`, overflow: "hidden" }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: c.color.accent }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
