import { useState } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import { Flag, IconArrowLeft, IconVolume } from "../components/Icons";
import { PageBackground } from "../components/PageBackground";
import { IDIOMAS_PRONTOS, NIVEIS, categoriasCom } from "../data/decksProntos";
import { lerSabidos, salvarSabidos, falar } from "../data/progresso";

const LANG = "ko";
const TAM_RODADA = 10;

const embaralhar = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

// Junta os cards de uma categoria, de um nível inteiro ou de todos os níveis.
function montarItens({ cat, nivel }) {
  let cats = [];
  let titulo = "";
  let emoji = "";
  let cor = null;
  if (cat) {
    const c = categoriasCom(LANG).find((x) => x.id === cat);
    if (!c) return null;
    cats = [c]; titulo = c.name; emoji = c.emoji; cor = c.color;
  } else if (nivel === "todos") {
    cats = NIVEIS.flatMap((n) => n.categorias); titulo = "Todos os níveis"; emoji = "🌏";
  } else {
    const n = NIVEIS.find((x) => x.id === nivel);
    if (!n) return null;
    cats = n.categorias; titulo = `Nível ${n.name}`; emoji = n.emoji;
  }
  const itens = cats.flatMap((c) => c.cards.map((card, idx) => ({ key: `${c.id}:${idx}`, catId: c.id, idx, card, cor: c.color, tema: c.name })));
  return { itens, titulo, emoji, cor };
}

// Lê o progresso de todas as categorias envolvidas: { catId: [índices dominados] }
const lerMapa = (itens) => Object.fromEntries([...new Set(itens.map((i) => i.catId))].map((id) => [id, lerSabidos(LANG, id)]));
const sabe = (mapa, it) => (mapa[it.catId] || []).includes(it.idx);

// Rodada de ritmo constante: até 10 cards, priorizando os que você ainda não domina
// e completando com revisão dos que já domina.
function montarRodada(itens, mapa) {
  const novos = embaralhar(itens.filter((i) => !sabe(mapa, i)));
  const revisao = embaralhar(itens.filter((i) => sabe(mapa, i)));
  const fila = [...novos, ...revisao].slice(0, TAM_RODADA);
  return { fila: embaralhar(fila), novos: fila.filter((i) => !sabe(mapa, i)).length };
}

export default function EstudoPronto() {
  const { cat, nivel } = useParams();
  const idioma = IDIOMAS_PRONTOS[LANG];
  const [base]              = useState(() => montarItens({ cat, nivel }));
  const [mapa, setMapa]     = useState(() => (base ? lerMapa(base.itens) : {}));
  const [rodada, setRodada] = useState(() => (base ? montarRodada(base.itens, lerMapa(base.itens)) : { fila: [], novos: 0 }));
  const [pos, setPos]       = useState(0);
  const [virado, setVirado] = useState(false);
  const [errados, setErrados] = useState([]);

  if (!base || !base.itens.length) return <Navigate to="/prontos" replace />;

  const fila = rodada.fila;
  const fim = pos >= fila.length;
  const item = fim ? null : fila[pos];
  const card = item?.card;
  const cor = item?.cor || base.cor || { bg: "#EDE9FE", border: "#5B21B6", accent: "#7C3AED" };
  const misto = !cat;
  const total = base.itens.length;
  const dominados = base.itens.filter((i) => sabe(mapa, i)).length;

  const responder = (acertou) => {
    const atual = mapa[item.catId] || [];
    const novoCat = acertou ? [...new Set([...atual, item.idx])] : atual.filter((i) => i !== item.idx);
    salvarSabidos(LANG, item.catId, novoCat);
    setMapa((m) => ({ ...m, [item.catId]: novoCat }));
    if (!acertou) setErrados((e) => [...e, item]);
    setVirado(false);
    setPos((p) => p + 1);
  };

  const novaRodada = (lista) => {
    setRodada(lista ? { fila: embaralhar(lista), novos: lista.filter((i) => !sabe(mapa, i)).length } : montarRodada(base.itens, mapa));
    setErrados([]); setPos(0); setVirado(false);
  };

  return (
    <div className="page">
      <PageBackground seed={1} />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, gap: 8 }}>
        <Link to="/prontos">
          <button className="btn-secondary btn-sm" style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <IconArrowLeft size={14} /> Níveis
          </button>
        </Link>
        <span className="badge" style={{ background: cor.bg, color: cor.border }}>
          {base.emoji} {base.titulo}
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
                {misto && (
                  <span className="badge" style={{ position: "absolute", top: 18, background: cor.bg, color: cor.border, fontSize: "0.7rem" }}>
                    {item.tema}
                  </span>
                )}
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
                  <span lang={LANG} style={{ fontSize: "2rem", fontWeight: 900, color: cor.border, lineHeight: 1.2 }}>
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
                    <p lang={LANG} style={{ fontWeight: 800 }}>{card.example}</p>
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
            <button className="btn-primary" onClick={() => novaRodada()}>
              {dominados >= total ? "Rodada de revisão" : "▶ Próxima rodada"}
            </button>
            {errados.length > 0 && (
              <button className="btn-coral" onClick={() => novaRodada(errados)}>
                Revisar as {errados.length} que errei
              </button>
            )}
            <p style={{ fontSize: "0.82rem", fontWeight: 800, color: "var(--muted)" }}>
              {dominados} de {total} cards dominados {misto ? "neste nível" : "neste tema"}
            </p>
            <Link to="/prontos"><button className="btn-secondary" style={{ width: "100%" }}>Voltar aos níveis</button></Link>
          </div>
        </div>
      )}
    </div>
  );
}
