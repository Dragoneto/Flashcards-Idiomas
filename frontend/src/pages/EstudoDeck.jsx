import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
import Sessao from "../components/Sessao";
import { PageBackground } from "../components/PageBackground";
import { sincronizar } from "../data/srs";

// Estuda um deck do usuário com o mesmo motor de repetição espaçada dos decks prontos.
export default function EstudoDeck() {
  const { id } = useParams();
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    Promise.all([api.get("/decks"), api.get(`/decks/${id}/cards`), sincronizar()]).then(([d, c]) => {
      const deck = d.data.find((x) => String(x.id) === String(id));
      setDados({ deck, cards: c.data });
    }).catch(() => setErro("Não foi possível carregar o deck. O servidor pode estar acordando, tente de novo."));
  }, [id]);

  if (erro) return <div className="page"><PageBackground seed={1} /><div className="alert alert-error">{erro}</div></div>;
  if (!dados) return <div className="page" style={{ textAlign: "center" }}><span className="spinner spinner-dark" /></div>;
  if (!dados.cards.length) {
    return (
      <div className="page">
        <PageBackground seed={1} />
        <div className="card">
          <p style={{ fontWeight: 900 }}>Este deck ainda não tem cards.</p>
          <Link to={`/decks/${id}/cards`}><button className="btn-primary" style={{ marginTop: 12 }}>Adicionar cards</button></Link>
        </div>
      </div>
    );
  }

  // Cards sem tradução (criados na 1.0 sem cota do MyMemory) ficam de fora: verso igual à frente.
  const itens = dados.cards.filter((c) => c.back && c.back.trim().toLowerCase() !== c.front.trim().toLowerCase()).map((c) => ({
    key: `card:${c.id}`, pt: c.front, target: c.back, phonetic: c.romanization || "",
  }));
  if (!itens.length) {
    return <div className="page"><PageBackground seed={1} /><div className="card"><p style={{ fontWeight: 900 }}>Os cards deste deck ainda não têm tradução. Apague e adicione de novo.</p></div></div>;
  }
  return <Sessao itens={itens} titulo={dados.deck?.name || "Deck"} voltarPara={`/decks/${id}/cards`} voltarTxt="Cards" />;
}
