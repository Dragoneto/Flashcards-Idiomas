import { useState, useMemo } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import { Flag, IconArrowLeft, IconVolume } from "../components/Icons";
import { PageBackground } from "../components/PageBackground";
import { IDIOMAS_PRONTOS, categoriasCom } from "../data/decksProntos";
import { lerSabidos, salvarSabidos, falar } from "../data/progresso";

const TAM_RODADA = 10;
const embaralhar = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
// Rodada de ritmo constante: até 10 cards, priorizando os que você ainda não domina
// e completando com revisão dos que já domina.
function montarRodada(total, sabidos) {
  const todos = Array.from({ length: total }, (_, i) => i);
  const novos = embaralhar(todos.filter((i) => !sabidos.includes(i)));
  const revisao = embaralhar(todos.filter((i) => sabidos.includes(i)));
  const fila = [...novos, ...revisao].slice(0, TAM_RODADA);
  return { fila: embaralhar(fila), novos: fila.filter((i) => !sabidos.includes(i)).length };
}

export default function EstudoPronto() {
  const { lang, cat } = useParams();
  const idioma = IDIOMAS_PRONTOS[lang];
  const [categoria] = useState(() => categoriasCom(lang).find((c) => c.id === cat));

  const [rodada, setRodada]   = useState(() => categoria ? montarRodada(categoria.cards.length, lerSabidos(lang, cat)) : { fila: [], novos: 0 });
  const fila = rodada.fila;
  const [pos, setPos]         = useState(0);
  const [virado, setVirado]   = useState(false);
  const [sabidos, setSabidos] = useState(() => lerSabidos(lang, cat));
  const [errados, setErrados] = useState([]);

  const fim = pos >= fila.length;
  const card = useMemo(() => (!fim && categoria ? categoria.cards[fila[pos]] : null), [fim, categoria, fila, pos]);

  if (!idioma || !categoria) return <Navigate to="/prontos" replace />;

  const cor = categoria.color;

  const responder = (sei) => {
    const idx = fila[pos];
    if (sei) {
      const novo = [...sabidos, idx];
      setSabidos(novo);
      salvarSabidos(lang, cat, novo);
    } else {
      setErrados((e) => [...e, idx]);
      const novo = sabidos.filter((i) => i !== idx);
      setSabidos(novo);
      salvarSabidos(lang, cat, novo);
    }
    setVirado(false);
    setPos((p) => p + 1);
  };

  const recomecar = (indices) => {
    setRodada({ fila: embaralhar(indices), novos: indices.filter((i) => !sabidos.includes(i)).length });
    setErrados([]);
    setPos(0);
    setVirado(false);
  };

  return (
    <div className="page">
      <PageBackground seed={1} />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <Link to="/prontos">
          <button className="btn-secondary btn-sm" style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <IconArrowLeft size={14} /> Categorias
          </button>
        </Link>
        <span className="badge" style={{ background: cor.bg, color: cor.border }}>
          {categoria.emoji} {categoria.name}
        </span>
      </div>

      {!fim && card && (
        <>
          <p style={{ textAlign: "center", fontWeight: 800, color: "var(--muted)", marginBottom: 10 }}>
            {pos + 1} de {fila.length}
            <span style={{ fontSize: "0.78rem", marginLeft: 8 }}>
              ({rodada.novos} {rodada.novos === 1 ? "novo" : "novos"} · {fila.length - rodada.novos} revisão)
            </span>
          </p>
          <div style={{ height: 8, background: "#fff", borderRadius: 999, marginBottom: 18,
            border: "2px solid var(--dark)", overflow: "hidden" }}>
            <div style={{ width: `${(pos / fila.length) * 100}%`, height: "100%",
              background: cor.accent, transition: "width 0.3s" }} />
          </div>

          <div className="flashcard" style={{ height: 360 }}
            onClick={() => setVirado((v) => !v)} role="button" tabIndex={0}
            aria-label={virado ? "Mostrar frente" : "Revelar tradução"}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setVirado((v) => !v); } }}>
            <div className={`flashcard-inner${virado ? " flipped" : ""}`} style={{ height: 360 }}>

              <div className="flashcard-front">
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 10,
                  background: cor.accent, borderRadius: "18px 18px 0 0" }} />
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
                  <Flag code="br" height={16} />
                  <span style={{ fontSize: "0.75rem", fontWeight: 800, color: "var(--muted)" }}>
                    Como se diz em {idioma.name}?
                  </span>
                </div>
                <p style={{ fontSize: "1.9rem", fontWeight: 900, color: cor.border, lineHeight: 1.2 }}>{card.pt}</p>
                <p style={{ marginTop: 18, fontSize: "0.82rem", fontWeight: 800, color: "var(--muted)" }}>
                  Toque para revelar
                </p>
              </div>

              <div className="flashcard-back" style={{ background: cor.bg, justifyContent: "flex-start", paddingTop: 26, gap: 8 }}>
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 10,
                  background: cor.accent, borderRadius: "18px 18px 0 0" }} />
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span lang={lang} style={{ fontSize: "2rem", fontWeight: 900, color: cor.border, lineHeight: 1.2 }}>
                    {card.target}
                  </span>
                  <button className="btn-secondary btn-icon" aria-label="Ouvir pronúncia"
                    style={{ background: "#fff", flexShrink: 0 }}
                    onClick={(e) => { e.stopPropagation(); falar(card.target, idioma.tts); }}>
                    <IconVolume size={16} color={cor.border} />
                  </button>
                </div>
                <p style={{ fontStyle: "italic", fontWeight: 800, color: cor.border, opacity: 0.85 }}>
                  [{card.phonetic}]
                </p>
                {card.example && (
                  <div style={{ background: "#fff", borderRadius: 14, padding: "10px 14px",
                    border: `2px solid ${cor.border}`, width: "100%", marginTop: 4 }}>
                    <p lang={lang} style={{ fontWeight: 800 }}>{card.example}</p>
                    {card.exampleTranslation && (
                      <p style={{ fontSize: "0.85rem", color: "var(--muted)", fontWeight: 700, marginTop: 2 }}>
                        {card.exampleTranslation}
                      </p>
                    )}
                  </div>
                )}
                {card.tip && (
                  <p style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--dark)", lineHeight: 1.45, marginTop: 4,
                    maxHeight: 96, overflow: "auto" }}>
                    💡 {card.tip}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 22, justifyContent: "center" }}>
            {virado ? (
              <>
                <button className="btn-coral" style={{ flex: 1 }} onClick={() => responder(false)}>Ainda não sei</button>
                <button className="btn-green" style={{ flex: 1 }} onClick={() => responder(true)}>Já sei!</button>
              </>
            ) : (
              <button className="btn-primary" style={{ flex: 1 }} onClick={() => setVirado(true)}>Revelar</button>
            )}
          </div>
        </>
      )}

      {fim && (
        <div className="card bounce-in" style={{ marginTop: 20 }}>
          <p style={{ fontSize: "2.4rem" }}>{errados.length === 0 ? "🏆" : "💪"}</p>
          <h2 style={{ fontWeight: 900, color: cor.border, marginTop: 6 }}>
            {errados.length === 0 ? "Mandou bem!" : "Rodada concluída!"}
          </h2>
          <p style={{ fontWeight: 700, color: "var(--muted)", marginTop: 6 }}>
            {fila.length - errados.length} de {fila.length} você já sabia.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 18 }}>
            {errados.length > 0 && (
              <button className="btn-coral" onClick={() => recomecar(errados)}>
                Revisar as {errados.length} que errei
              </button>
            )}
            <button className="btn-primary" onClick={() => {
              const r = montarRodada(categoria.cards.length, sabidos);
              setRodada(r); setErrados([]); setPos(0); setVirado(false);
            }}>
              {sabidos.length >= categoria.cards.length ? "Rodada de revisão" : "Próxima rodada"}
            </button>
            <p style={{ fontSize: "0.82rem", fontWeight: 800, color: "var(--muted)" }}>
              {sabidos.length} de {categoria.cards.length} cards dominados nesta categoria
            </p>
            <Link to="/prontos"><button className="btn-secondary" style={{ width: "100%" }}>Outras categorias</button></Link>
          </div>
        </div>
      )}
    </div>
  );
}
