import { Link, useNavigate } from "react-router-dom";
import { Flag, IconArrowLeft } from "../components/Icons";
import { PageBackground } from "../components/PageBackground";
import { IDIOMAS_PRONTOS, categoriasCom } from "../data/decksProntos";
import { lerSabidos } from "../data/progresso";

const LANG = "ko";

export default function Prontos() {
  const navigate = useNavigate();
  const idioma = IDIOMAS_PRONTOS[LANG];
  const categorias = categoriasCom(LANG);
  const logado = Boolean(localStorage.getItem("token"));

  const total = categorias.reduce((n, c) => n + c.cards.length, 0);
  const sabidos = categorias.reduce((n, c) => n + lerSabidos(LANG, c.id).length, 0);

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

      <div style={{ textAlign: "center", marginBottom: 22 }}>
        <img src="https://flagcdn.com/h80/kr.png" alt="Coreia do Sul" height={52}
          style={{ borderRadius: 6, border: "2.5px solid #2D3436", boxShadow: "3px 3px 0 rgba(0,0,0,0.15)" }} />
        <h1 style={{ fontSize: "2.1rem", fontWeight: 900, color: idioma.accent, marginTop: 10 }}>
          Decks prontos de {idioma.name}
        </h1>
        <p style={{ color: "var(--muted)", fontWeight: 700, fontSize: "0.92rem", marginTop: 4 }}>
          Frases do dia a dia com Hangul, pronúncia e dicas. Não precisa de conta!
        </p>
        <div style={{ marginTop: 14, display: "flex", gap: 10, justifyContent: "center", alignItems: "center", flexWrap: "wrap" }}>
          <span className="badge badge-green">{sabidos} de {total} frases aprendidas</span>
          <Link to="/dicionario">
            <button className="btn-teal btn-sm">📖 Buscar mais palavras no dicionário</button>
          </Link>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {categorias.map((c) => {
          const feitos = lerSabidos(LANG, c.id).length;
          const pct = Math.round((feitos / c.cards.length) * 100);
          return (
            <div key={c.id} className="deck-card" role="button" tabIndex={0}
              style={{ background: c.color.bg, borderColor: c.color.border }}
              onClick={() => navigate(`/prontos/${LANG}/${c.id}`)}
              onKeyDown={(e) => { if (e.key === "Enter") navigate(`/prontos/${LANG}/${c.id}`); }}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: "#fff",
                border: `2.5px solid ${c.color.border}`, display: "flex", alignItems: "center",
                justifyContent: "center", fontSize: "1.6rem", flexShrink: 0,
                boxShadow: "3px 3px 0 rgba(0,0,0,0.12)" }}>
                {c.emoji}
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 900, fontSize: "1.05rem", color: c.color.border }}>{c.name}</p>
                <p style={{ color: "var(--muted)", fontSize: "0.82rem", fontWeight: 700, marginTop: 2 }}>
                  {c.cards.length} frases · {feitos} aprendidas
                </p>
                <div style={{ height: 8, background: "#fff", borderRadius: 999, marginTop: 8,
                  border: `1.5px solid ${c.color.border}`, overflow: "hidden" }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: c.color.accent }} />
                </div>
              </div>
              <Flag code={idioma.flag} height={18} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
