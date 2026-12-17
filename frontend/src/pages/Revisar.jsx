import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { IconArrowLeft } from "../components/Icons";
import { PageBackground } from "../components/PageBackground";
import PainelEstudo from "../components/PainelEstudo";
import Sessao from "../components/Sessao";
import { NIVEIS, categoriasCom } from "../data/decksProntos";
import { lerRevisoes, estaVencido, chaveDe, sincronizar } from "../data/srs";

// Todos os cards dos decks prontos (e "Minhas palavras") que vencem hoje ou antes.
function cardsVencidos() {
  const revs = lerRevisoes();
  const cats = [...categoriasCom("ko").filter((c) => c.id === "minhas-palavras"), ...NIVEIS.flatMap((n) => n.categorias)];
  return cats.flatMap((c) => c.cards.map((card, idx) => ({
    ...card, key: chaveDe(c.id, card.target), catId: c.id, idx, cor: c.color, tema: c.name,
  }))).filter((i) => estaVencido(revs[i.key]));
}

export default function Revisar() {
  const [iniciou, setIniciou] = useState(false);
  const [versao, setVersao] = useState(0);
  const logado = Boolean(localStorage.getItem("token"));

  // Puxa o progresso da conta (outro aparelho) antes de montar a lista.
  useEffect(() => { if (logado) sincronizar().then((ok) => ok && setVersao((v) => v + 1)); }, [logado]);

  const vencidos = useMemo(() => cardsVencidos(), [versao, iniciou]); // eslint-disable-line react-hooks/exhaustive-deps

  if (iniciou && vencidos.length) {
    return <Sessao itens={vencidos} titulo="Revisão de hoje" voltarPara="/revisar" voltarTxt="Estudo" rotuloTema />;
  }

  return (
    <div className="page">
      <PageBackground seed={3} />
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
        <Link to={logado ? "/" : "/prontos"}>
          <button className="btn-secondary btn-sm" style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <IconArrowLeft size={14} /> Voltar
          </button>
        </Link>
      </div>
      <h1 style={{ textAlign: "center", fontSize: "2rem", fontWeight: 900, color: "var(--purple)", marginBottom: 16 }}>Estudo de hoje</h1>

      <PainelEstudo />

      <div className="card" style={{ textAlign: "center" }}>
        {vencidos.length > 0 ? (
          <>
            <p style={{ fontWeight: 900, fontSize: "1.1rem" }}>
              {vencidos.length} {vencidos.length === 1 ? "card vence" : "cards vencem"} hoje
            </p>
            <p style={{ color: "var(--muted)", fontWeight: 700, fontSize: "0.85rem", margin: "4px 0 14px" }}>
              Revisar no dia certo é o que fixa a palavra na memória.
            </p>
            <button className="btn-primary" style={{ width: "100%" }} onClick={() => setIniciou(true)}>Começar revisão</button>
          </>
        ) : (
          <>
            <p style={{ fontWeight: 900, fontSize: "1.1rem" }}>Nada para revisar agora</p>
            <p style={{ color: "var(--muted)", fontWeight: 700, fontSize: "0.85rem", margin: "4px 0 14px" }}>
              Estude cards novos; eles voltam aqui no dia certo.
            </p>
            <Link to="/prontos"><button className="btn-primary" style={{ width: "100%" }}>Estudar cards novos</button></Link>
          </>
        )}
        {!logado && (
          <p style={{ fontSize: "0.78rem", color: "var(--muted)", fontWeight: 700, marginTop: 12 }}>
            Seu progresso fica neste navegador. <Link to="/register" style={{ color: "var(--purple)" }}>Crie uma conta</Link> para guardá-lo e usar em outros aparelhos.
          </p>
        )}
      </div>
    </div>
  );
}
