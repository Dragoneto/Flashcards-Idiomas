import { useState } from "react";
import { Link } from "react-router-dom";
import { lerRevisoes, estaVencido, resumoHoje, sequencia, ultimos7, salvarMeta } from "../data/srs";

const DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

// Sequência, meta do dia, últimos 7 dias e quantos cards vencem hoje.
export default function PainelEstudo({ compacto = false }) {
  const [meta, setMeta] = useState(() => resumoHoje().meta);
  const [, forcar] = useState(0);
  const h = resumoHoje();
  const seq = sequencia();
  const vencidos = Object.values(lerRevisoes()).filter(estaVencido).length;
  const semana = ultimos7();
  const maior = Math.max(meta, ...semana.map((d) => d.rev), 1);
  const pct = Math.min(100, Math.round((h.rev / meta) * 100));

  const mudarMeta = (e) => {
    const v = salvarMeta(e.target.value);
    setMeta(v); forcar((n) => n + 1);
  };

  return (
    <div className="card" style={{ marginBottom: 20, textAlign: "left" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <div>
          <p style={{ fontWeight: 900, fontSize: "1.3rem", color: "var(--purple)" }}>
            {seq} {seq === 1 ? "dia" : "dias"} de sequência
          </p>
          <p style={{ fontWeight: 700, color: "var(--muted)", fontSize: "0.85rem" }}>
            {vencidos > 0 ? `${vencidos} ${vencidos === 1 ? "card para revisar" : "cards para revisar"} hoje` : "Nenhuma revisão atrasada"}
          </p>
        </div>
        <Link to="/revisar"><button className="btn-primary btn-sm">{vencidos > 0 ? "Revisar agora" : "Ver estudo"}</button></Link>
      </div>

      <div style={{ marginTop: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: "0.82rem" }}>
          <span>Meta de hoje</span><span>{h.rev} / {meta}</span>
        </div>
        <div style={{ height: 10, background: "#fff", borderRadius: 999, border: "2px solid var(--dark)", overflow: "hidden", marginTop: 4 }}>
          <div style={{ width: `${pct}%`, height: "100%", background: pct >= 100 ? "#6BCB77" : "var(--purple)", transition: "width 0.3s" }} />
        </div>
      </div>

      {!compacto && (
        <>
          <div style={{ display: "flex", gap: 6, alignItems: "flex-end", height: 70, marginTop: 14 }} aria-label="Cards revisados nos últimos 7 dias">
            {semana.map((d) => (
              <div key={d.dia} style={{ flex: 1, textAlign: "center" }}>
                <div title={`${d.rev} cards`} style={{ height: Math.max(4, (d.rev / maior) * 46), background: d.rev >= meta ? "#6BCB77" : "var(--purple)",
                  borderRadius: 6, opacity: d.rev ? 1 : 0.25 }} />
                <span style={{ fontSize: "0.68rem", fontWeight: 800, color: "var(--muted)" }}>
                  {DIAS[new Date(`${d.dia}T12:00:00`).getDay()]}
                </span>
              </div>
            ))}
          </div>
          <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, fontWeight: 800, fontSize: "0.85rem" }}>
            Meta diária (cards)
            <input type="number" min={1} max={500} value={meta} onChange={mudarMeta} style={{ width: 90 }} />
          </label>
        </>
      )}
    </div>
  );
}
