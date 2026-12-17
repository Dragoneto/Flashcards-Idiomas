// Romanização revisada (aproximada) de Hangul, com ligação de consoante final
// quando a sílaba seguinte começa com ㅇ. Usar de preferência sobre o campo
// "pronúncia" do dicionário, que já traz as mudanças de som.
const INI = ["g","kk","n","d","tt","r","m","b","pp","s","ss","","j","jj","ch","k","t","p","h"];
const MED = ["a","ae","ya","yae","eo","e","yeo","ye","o","wa","wae","oe","yo","u","wo","we","wi","yu","eu","ui","i"];
const FIN = ["","k","k","k","n","n","n","t","l","k","m","l","l","l","p","l","m","p","p","t","t","ng","t","t","k","t","p","t"];
// Final → som quando passa para a próxima sílaba (ligação)
const LINK = { 1:"g", 2:"kk", 4:"n", 7:"d", 8:"r", 16:"m", 17:"b", 19:"s", 20:"ss", 22:"j", 23:"ch", 24:"k", 25:"t", 26:"p" };

export function romanizar(texto = "") {
  const chars = [...texto];
  let out = "";
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i].charCodeAt(0) - 0xac00;
    if (c < 0 || c > 11171) { out += chars[i]; continue; }
    const ini = Math.floor(c / 588), med = Math.floor((c % 588) / 28), fin = c % 28;
    out += INI[ini] + MED[med];
    const next = chars[i + 1] ? chars[i + 1].charCodeAt(0) - 0xac00 : -1;
    const nextSilent = next >= 0 && next <= 11171 && Math.floor(next / 588) === 11;
    out += fin && nextSilent && LINK[fin] ? LINK[fin] : FIN[fin];
  }
  return out;
}
