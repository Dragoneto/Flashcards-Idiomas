// Progresso dos decks prontos, salvo no navegador (sem login).
const key = (lang, cat) => `prontos:${lang}:${cat}`;

export function lerSabidos(lang, cat) {
  try {
    const raw = localStorage.getItem(key(lang, cat));
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function salvarSabidos(lang, cat, indices) {
  try {
    localStorage.setItem(key(lang, cat), JSON.stringify([...new Set(indices)]));
  } catch {
    /* navegador sem storage: progresso só vale nesta sessão */
  }
}

export function falar(text, langTag) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = langTag;
  utt.rate = 0.8;
  window.speechSynthesis.speak(utt);
}

// Palavras adicionadas a partir do dicionário (krdict)
const MINHAS = "dicionario:minhas-palavras";
export function lerMinhas() {
  try {
    const arr = JSON.parse(localStorage.getItem(MINHAS) || "[]");
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}
export function salvarMinhas(cards) {
  try { localStorage.setItem(MINHAS, JSON.stringify(cards)); } catch { /* sem storage */ }
}
