// Repetição espaçada (SM-2 simplificado), metas e sequência diária.
// Tudo funciona no navegador (inclusive sem login). Com login, o estado é sincronizado
// com a conta pelo endpoint /study/sync (quem tem `t` maior vence, por card).
import api from "../api/axios";

const K_REV = "srs:revisoes";
const K_ATV = "srs:atividade";
const K_META = "srs:meta";
const K_META_SUJA = "srs:meta-suja";

const ler = (k, padrao) => {
  try { const v = JSON.parse(localStorage.getItem(k)); return v ?? padrao; } catch { return padrao; }
};
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sem storage */ } };

export const hoje = (d = new Date()) => {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
const somaDias = (dia, n) => {
  const [y, m, d] = dia.split("-").map(Number);
  return hoje(new Date(y, m - 1, d + n));
};

export const chaveDe = (catId, target) => `ko:${catId}:${target}`;

export const lerRevisoes = () => ler(K_REV, {});
export const lerAtividade = () => ler(K_ATV, {});
export const lerMeta = () => Number(ler(K_META, 10)) || 10;

export function salvarMeta(n) {
  const v = Math.min(Math.max(parseInt(n, 10) || 10, 1), 500);
  gravar(K_META, v);
  gravar(K_META_SUJA, true);
  agendarSync();
  return v;
}

// Botões: 0 = Errei, 1 = Difícil, 2 = Bom, 3 = Fácil
export function proximoEstado(est, botao, agora = Date.now()) {
  const e = est ? { ...est } : { ease: 2.5, int: 0, reps: 0, due: hoje(), t: 0 };
  const q = [1, 3, 4, 5][botao];
  e.ease = Math.max(1.3, e.ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  if (botao === 0) {
    e.reps = 0; e.int = 1;
  } else {
    e.reps += 1;
    if (e.reps === 1) e.int = botao === 3 ? 3 : 1;
    else if (e.reps === 2) e.int = botao === 1 ? 2 : botao === 3 ? 6 : 4;
    else e.int = Math.max(e.int + 1, Math.round(e.int * (botao === 1 ? 1.2 : e.ease * (botao === 3 ? 1.3 : 1))));
  }
  e.due = somaDias(hoje(), e.int);
  e.t = agora;
  return e;
}

export function responder(chave, botao) {
  const revs = lerRevisoes();
  revs[chave] = proximoEstado(revs[chave], botao);
  gravar(K_REV, revs);

  const atv = lerAtividade();
  const dia = hoje();
  const a = atv[dia] || { rev: 0, ac: 0 };
  atv[dia] = { rev: a.rev + 1, ac: a.ac + (botao > 0 ? 1 : 0) };
  gravar(K_ATV, atv);
  agendarSync();
  return revs[chave];
}

export const estaVencido = (est) => Boolean(est) && est.due <= hoje();

export function resumoHoje() {
  const a = lerAtividade()[hoje()] || { rev: 0, ac: 0 };
  return { ...a, meta: lerMeta() };
}

// Dias seguidos com pelo menos 1 revisão. Se hoje ainda não teve, a sequência de ontem continua valendo.
export function sequencia() {
  const atv = lerAtividade();
  let dia = hoje();
  if (!(atv[dia]?.rev > 0)) dia = somaDias(dia, -1);
  let n = 0;
  while (atv[dia]?.rev > 0) { n++; dia = somaDias(dia, -1); }
  return n;
}

export function ultimos7() {
  const atv = lerAtividade();
  return Array.from({ length: 7 }, (_, i) => {
    const dia = somaDias(hoje(), i - 6);
    return { dia, rev: atv[dia]?.rev || 0 };
  });
}

// ---------- sincronização com a conta ----------
let timer = null;
export function agendarSync() {
  if (!localStorage.getItem("token")) return;
  clearTimeout(timer);
  timer = setTimeout(sincronizar, 2500);
}

export async function sincronizar() {
  if (!localStorage.getItem("token")) return false;
  try {
    const envio = { revisoes: lerRevisoes(), atividade: lerAtividade() };
    if (ler(K_META_SUJA, false)) envio.meta = lerMeta();
    const { data } = await api.post("/study/sync", envio);
    // merge: servidor devolve o estado completo (já com o nosso dentro)
    const local = lerRevisoes();
    for (const [k, v] of Object.entries(data.revisoes || {})) {
      if (!local[k] || v.t >= local[k].t) local[k] = v;
    }
    gravar(K_REV, local);
    const atv = lerAtividade();
    for (const [d, v] of Object.entries(data.atividade || {})) {
      const a = atv[d] || { rev: 0, ac: 0 };
      atv[d] = { rev: Math.max(a.rev, v.rev), ac: Math.max(a.ac, v.ac) };
    }
    gravar(K_ATV, atv);
    gravar(K_META, data.meta);
    gravar(K_META_SUJA, false);
    return true;
  } catch {
    return false; // offline ou servidor dormindo: tenta de novo na próxima ação
  }
}
