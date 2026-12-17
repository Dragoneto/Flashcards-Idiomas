import { useMemo } from "react";
import { useParams, Navigate } from "react-router-dom";
import Sessao from "../components/Sessao";
import { NIVEIS, categoriasCom } from "../data/decksProntos";
import { lerSabidos, salvarSabidos } from "../data/progresso";
import { chaveDe } from "../data/srs";

const LANG = "ko";

// Junta os cards de uma categoria, de um nível inteiro ou de todos os níveis.
function montarItens({ cat, nivel }) {
  let cats = [];
  let titulo = "";
  let cor = null;
  if (cat) {
    const c = categoriasCom(LANG).find((x) => x.id === cat);
    if (!c) return null;
    cats = [c]; titulo = c.name; cor = c.color;
  } else if (nivel === "todos") {
    cats = NIVEIS.flatMap((n) => n.categorias); titulo = "Todos os níveis";
  } else {
    const n = NIVEIS.find((x) => x.id === nivel);
    if (!n) return null;
    cats = n.categorias; titulo = `Nível ${n.name}`;
  }
  const itens = cats.flatMap((c) => c.cards.map((card, idx) => ({
    ...card, key: chaveDe(c.id, card.target), catId: c.id, idx, cor: c.color, tema: c.name,
  })));
  return { itens, titulo, cor };
}

export default function EstudoPronto() {
  const { cat, nivel } = useParams();
  const base = useMemo(() => montarItens({ cat, nivel }), [cat, nivel]);
  if (!base || !base.itens.length) return <Navigate to="/prontos" replace />;

  // Mantém o contador de "cards feitos" da tela de níveis em dia.
  const aoResponder = (item, botao) => {
    const atual = lerSabidos(LANG, item.catId);
    salvarSabidos(LANG, item.catId, botao > 0 ? [...atual, item.idx] : atual.filter((i) => i !== item.idx));
  };

  return <Sessao itens={base.itens} titulo={base.titulo} cor={base.cor} rotuloTema={!cat} onResposta={aoResponder} />;
}
