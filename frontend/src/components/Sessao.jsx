import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Flag, IconArrowLeft, IconVolume } from "./Icons";
import { PageBackground } from "./PageBackground";
import { falar } from "../data/progresso";
import { lerRevisoes, estaVencido, responder, resumoHoje, sequencia } from "../data/srs";

const TAM_RODADA = 10;
const COR_PADRAO = { bg: "#EDE9FE", border: "#5B21B6", accent: "#7C3AED" };
const MODOS = [
  { id: "cartas", nome: "Cartas" },
  { id: "escolha", nome: "Múltipla escolha" },
  { id: "digitar", nome: "Digitar" },
];
const BOTOES = [
  { n: 0, txt: "Errei", cls: "btn-coral" },
  { n: 1, txt: "Difícil", cls: "btn-yellow" },
  { n: 2, txt: "Bom", cls: "btn-green" },
  { n: 3, txt: "Fácil", cls: "btn-teal" },
];

const embaralhar = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\p{L}\p{N}]/gu, "");

// Rodada: primeiro os vencidos (mais atrasados antes), depois os novos, depois os que vencem logo.
function montarRodada(itens) {
  const revs = lerRevisoes();
  const venc = itens.filter((i) => estaVencido(revs[i.key])).sort((a, b) => revs[a.key].due.localeCompare(revs[b.key].due));
  const novos = embaralhar(itens.filter((i) => !revs[i.key]));
  const resto = itens.filter((i) => revs[i.key] && !estaVencido(revs[i.key])).sort((a, b) => revs[a.key].due.localeCompare(revs[b.key].due));
  const fila = [...venc, ...novos, ...resto].slice(0, TAM_RODADA);
  return { fila: embaralhar(fila), vencidos: fila.filter((i) => venc.includes(i)).length, novos: fila.filter((i) => novos.includes(i)).length };
}

function opcoes(item, itens) {
  const mesmoTema = itens.filter((i) => i.key !== item.key && i.target !== item.target && i.tema === item.tema);
  const outros = itens.filter((i) => i.key !== item.key && i.target !== item.target);
  const pool = [...embaralhar(mesmoTema), ...embaralhar(outros)];
  const vistos = new Set([item.target]);
  const erradas = [];
  for (const p of pool) { if (!vistos.has(p.target)) { vistos.add(p.target); erradas.push(p.target); } if (erradas.length === 3) break; }
  return embaralhar([item.target, ...erradas]);
}

export default function Sessao({ itens, titulo, voltarPara = "/prontos", voltarTxt = "Níveis", cor: corBase, onResposta, rotuloTema }) {
  const [modo, setModo] = useState(() => { try { return localStorage.getItem("estudo:modo") || "cartas"; } catch { return "cartas"; } });
  const [rodada, setRodada] = useState(() => montarRodada(itens));
  const [pos, setPos] = useState(0);
  const [virado, setVirado] = useState(false);
  const [resp, setResp] = useState(null);      // modos escolha/digitar: { certo, dado }
  const [digitado, setDigitado] = useState("");
  const [errados, setErrados] = useState([]);
  const [placar, setPlacar] = useState({ rev: 0, ac: 0 });
  const [, forcar] = useState(0);

  const fila = rodada.fila;
  const fim = pos >= fila.length;
  const item = fim ? null : fila[pos];
  const cor = item?.cor || corBase || COR_PADRAO;
  const opts = useMemo(() => (item && modo === "escolha" ? opcoes(item, itens) : []), [item, modo, itens]);

  const escolherModo = (m) => {
    setModo(m); setVirado(false); setResp(null); setDigitado("");
    try { localStorage.setItem("estudo:modo", m); } catch { /* ok */ }
  };

  const avancar = () => { setVirado(false); setResp(null); setDigitado(""); setPos((p) => p + 1); };

  const registrar = (botao) => {
    responder(item.key, botao);
    onResposta?.(item, botao);
    setPlacar((p) => ({ rev: p.rev + 1, ac: p.ac + (botao > 0 ? 1 : 0) }));
    if (botao === 0) setErrados((e) => [...e, item]);
  };

  const darNota = (botao) => { registrar(botao); avancar(); };

  const responderEscolha = (op) => {
    if (resp) return;
    const certo = op === item.target;
    setResp({ certo, dado: op }); registrar(certo ? 2 : 0);
  };
  const responderDigitado = (e) => {
    e.preventDefault();
    if (resp || !digitado.trim()) return;
    const d = norm(digitado);
    const certo = d === norm(item.target) || (item.phonetic && d === norm(item.phonetic));
    setResp({ certo, dado: digitado }); registrar(certo ? 2 : 0);
  };
  const desistir = () => { if (!resp) { setResp({ certo: false, dado: "" }); registrar(0); } };

  const novaRodada = (lista) => {
    setRodada(lista ? { fila: embaralhar(lista), vencidos: 0, novos: 0 } : montarRodada(itens));
    setErrados([]); setPos(0); setVirado(false); setResp(null); setDigitado(""); setPlacar({ rev: 0, ac: 0 });
    forcar((n) => n + 1);
  };

  const hojeRes = resumoHoje();
  const revs = lerRevisoes();
  const dominados = itens.filter((i) => revs[i.key]?.int >= 7).length; // intervalo de 7+ dias = bem aprendido

  return (
    <div className="page">
      <PageBackground seed={1} />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, gap: 8 }}>
        <Link to={voltarPara}>
          <button className="btn-secondary btn-sm" style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <IconArrowLeft size={14} /> {voltarTxt}
          </button>
        </Link>
        <span className="badge" style={{ background: cor.bg, color: cor.border }}>{titulo}</span>
      </div>

      <div role="tablist" style={{ display: "flex", gap: 6, justifyContent: "center", flexWrap: "wrap", marginBottom: 14 }}>
        {MODOS.map((m) => (
          <button key={m.id} role="tab" aria-selected={modo === m.id}
            className={`btn-sm ${modo === m.id ? "btn-primary" : "btn-secondary"}`} onClick={() => escolherModo(m.id)}>
            {m.nome}
          </button>
        ))}
      </div>

      {!fim && item && (
        <>
          <p style={{ textAlign: "center", fontWeight: 800, color: "var(--muted)", marginBottom: 10 }}>
            {pos + 1} de {fila.length}
            <span style={{ fontSize: "0.78rem", marginLeft: 8 }}>
              ({rodada.vencidos} para revisar · {rodada.novos} {rodada.novos === 1 ? "novo" : "novos"})
            </span>
          </p>
          <div style={{ height: 8, background: "#fff", borderRadius: 999, marginBottom: 18, border: "2px solid var(--dark)", overflow: "hidden" }}>
            <div style={{ width: `${(pos / fila.length) * 100}%`, height: "100%", background: cor.accent, transition: "width 0.3s" }} />
          </div>

          {modo === "cartas" && (
            <>
              <div className="flashcard" style={{ height: 360 }} onClick={() => setVirado((v) => !v)} role="button" tabIndex={0}
                aria-label={virado ? "Mostrar frente" : "Revelar tradução"}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setVirado((v) => !v); } }}>
                <div className={`flashcard-inner${virado ? " flipped" : ""}`} style={{ height: 360 }}>
                  <div className="flashcard-front">
                    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 10, background: cor.accent, borderRadius: "18px 18px 0 0" }} />
                    {rotuloTema && item.tema && (
                      <span className="badge" style={{ position: "absolute", top: 18, background: cor.bg, color: cor.border, fontSize: "0.7rem" }}>{item.tema}</span>
                    )}
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
                      <Flag code="br" height={16} />
                      <span style={{ fontSize: "0.75rem", fontWeight: 800, color: "var(--muted)" }}>Como se diz em Coreano?</span>
                    </div>
                    <p style={{ fontSize: "1.9rem", fontWeight: 900, color: cor.border, lineHeight: 1.2 }}>{item.pt}</p>
                    <p style={{ marginTop: 18, fontSize: "0.82rem", fontWeight: 800, color: "var(--muted)" }}>Toque para revelar</p>
                  </div>
                  <div className="flashcard-back" style={{ background: cor.bg, justifyContent: "flex-start", paddingTop: 26, gap: 8 }}>
                    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 10, background: cor.accent, borderRadius: "18px 18px 0 0" }} />
                    <Resposta item={item} cor={cor} />
                  </div>
                </div>
              </div>
              <div style={{ marginTop: 22 }}>
                {virado ? (
                  <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
                    {BOTOES.map((b) => (
                      <button key={b.n} className={b.cls} style={{ flex: "1 1 70px" }} onClick={() => darNota(b.n)}>{b.txt}</button>
                    ))}
                  </div>
                ) : (
                  <button className="btn-primary" style={{ width: "100%" }} onClick={() => setVirado(true)}>Revelar</button>
                )}
              </div>
            </>
          )}

          {modo !== "cartas" && (
            <div className="card" style={{ textAlign: "center" }}>
              <p style={{ fontSize: "0.78rem", fontWeight: 800, color: "var(--muted)" }}>Como se diz em Coreano?</p>
              <p style={{ fontSize: "1.8rem", fontWeight: 900, color: cor.border, margin: "8px 0 16px", lineHeight: 1.25 }}>{item.pt}</p>

              {modo === "escolha" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {opts.map((op) => {
                    const certa = resp && op === item.target;
                    const errada = resp && op === resp.dado && !resp.certo;
                    return (
                      <button key={op} lang="ko" disabled={Boolean(resp)} onClick={() => responderEscolha(op)}
                        className={certa ? "btn-green" : errada ? "btn-coral" : "btn-secondary"}
                        style={{ fontSize: "1.15rem", fontWeight: 800 }}>{op}</button>
                    );
                  })}
                </div>
              )}

              {modo === "digitar" && (
                <form onSubmit={responderDigitado} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <input lang="ko" autoFocus disabled={Boolean(resp)} value={digitado} onChange={(e) => setDigitado(e.target.value)}
                    placeholder="Em coreano (ou romanização, ex: annyeong)" />
                  {!resp && (
                    <div style={{ display: "flex", gap: 8 }}>
                      <button className="btn-primary" type="submit" style={{ flex: 1 }}>Conferir</button>
                      <button className="btn-secondary" type="button" onClick={desistir}>Não sei</button>
                    </div>
                  )}
                </form>
              )}

              {resp && (
                <div style={{ marginTop: 14 }}>
                  <p style={{ fontWeight: 900, color: resp.certo ? "#3E9947" : "#CC4444" }}>{resp.certo ? "Acertou!" : "Não foi dessa vez"}</p>
                  <div style={{ background: cor.bg, borderRadius: 14, padding: 12, marginTop: 8 }}>
                    <Resposta item={item} cor={cor} />
                  </div>
                  <button className="btn-primary" style={{ width: "100%", marginTop: 12 }} onClick={avancar}>Continuar</button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {fim && (
        <div className="card bounce-in" style={{ marginTop: 20 }}>
          <h2 style={{ fontWeight: 900, color: cor.border }}>{errados.length === 0 ? "Mandou bem!" : "Rodada concluída!"}</h2>
          <p style={{ fontWeight: 700, color: "var(--muted)", marginTop: 6 }}>
            {placar.ac} de {placar.rev} sem errar nesta rodada.
          </p>
          <p style={{ fontWeight: 800, marginTop: 10 }}>
            Hoje: {hojeRes.rev} de {hojeRes.meta} cards da meta · sequência de {sequencia()} {sequencia() === 1 ? "dia" : "dias"}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 18 }}>
            <button className="btn-primary" onClick={() => novaRodada()}>Próxima rodada</button>
            {errados.length > 0 && (
              <button className="btn-coral" onClick={() => novaRodada(errados)}>Revisar as {errados.length} que errei</button>
            )}
            <p style={{ fontSize: "0.82rem", fontWeight: 800, color: "var(--muted)" }}>
              {dominados} de {itens.length} cards bem aprendidos (próxima revisão em 7+ dias)
            </p>
            <Link to={voltarPara}><button className="btn-secondary" style={{ width: "100%" }}>{voltarTxt}</button></Link>
          </div>
        </div>
      )}
    </div>
  );
}

function Resposta({ item, cor }) {
  return (
    <>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
        <span lang="ko" style={{ fontSize: "2rem", fontWeight: 900, color: cor.border, lineHeight: 1.2 }}>{item.target}</span>
        <button className="btn-secondary btn-icon" aria-label="Ouvir pronúncia" style={{ background: "#fff", flexShrink: 0 }}
          onClick={(e) => { e.stopPropagation(); falar(item.target, "ko-KR"); }}>
          <IconVolume size={16} color={cor.border} />
        </button>
      </div>
      {item.phonetic && <p style={{ fontStyle: "italic", fontWeight: 800, color: cor.border, opacity: 0.85 }}>[{item.phonetic}]</p>}
      {item.example && (
        <div style={{ background: "#fff", borderRadius: 14, padding: "10px 14px", border: `2px solid ${cor.border}`, width: "100%", marginTop: 4 }}>
          <p lang="ko" style={{ fontWeight: 800 }}>{item.example}</p>
          {item.exampleTranslation && <p style={{ fontSize: "0.85rem", color: "var(--muted)", fontWeight: 700, marginTop: 2 }}>{item.exampleTranslation}</p>}
        </div>
      )}
      {item.tip && <p style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--dark)", lineHeight: 1.45, marginTop: 4, maxHeight: 96, overflow: "auto" }}>Dica: {item.tip}</p>}
    </>
  );
}
