import { GERADOS } from "./cardsGerados";
import { EXTRAS_KO } from "./decksExtras";
import { INTERMEDIARIO } from "./nivelIntermediario";
import { AVANCADO } from "./nivelAvancado";
import { FLUENTE } from "./nivelFluente";
import { BASICO, CUMPRIMENTOS_EXTRAS } from "./nivelBasico";
import { lerMinhas } from "./progresso";

// Decks prontos — conteúdo estático, funciona sem login e sem backend.
// Cada card: pt (frente), target (idioma), phonetic (romanização),
// example + exampleTranslation (frase de uso) e tip (dica cultural/de uso).

export const IDIOMAS_PRONTOS = {
  ko: {
    name: "Coreano",
    flag: "kr",
    tts: "ko-KR",
    accent: "#CD2E3A",
    bg: "#FFE3E6",
    border: "#9E1F2A",
  },
};

const INICIANTE = [
    {
      id: "cumprimentos",
      name: "Cumprimentos",
      emoji: "👋",
      color: { bg: "#FFE0E0", border: "#CC4444", accent: "#FF6B6B" },
      cards: [
        { pt: "Olá", target: "안녕하세요", phonetic: "annyeonghaseyo",
          example: "안녕하세요, 처음 뵙겠습니다.", exampleTranslation: "Olá, muito prazer.",
          tip: "Forma educada, serve a qualquer hora do dia. Só '안녕' (annyeong) é para amigos próximos." },
        { pt: "Obrigado(a)", target: "감사합니다", phonetic: "gamsahamnida",
          example: "도와주셔서 감사합니다.", exampleTranslation: "Obrigado por me ajudar.",
          tip: "'고마워요' (gomawoyo) também é educado, mas soa mais leve e próximo." },
        { pt: "Prazer em te conhecer", target: "만나서 반가워요", phonetic: "mannaseo bangawoyo",
          example: "저는 다비예요. 만나서 반가워요.", exampleTranslation: "Eu sou o Davi. Prazer em te conhecer.",
          tip: "Literalmente: 'fico feliz por te encontrar'. Funciona também ao rever alguém." },
        { pt: "Tchau (para quem vai embora)", target: "안녕히 가세요", phonetic: "annyeonghi gaseyo",
          example: "조심히 들어가세요. 안녕히 가세요!", exampleTranslation: "Vá com cuidado. Tchau!",
          tip: "Quem FICA diz isso. Se é você quem está saindo, diga '안녕히 계세요' (annyeonghi gyeseyo)." },
        { pt: "Desculpa", target: "죄송합니다", phonetic: "joesonghamnida",
          example: "늦어서 죄송합니다.", exampleTranslation: "Desculpa pelo atraso.",
          tip: "Bem formal. Entre amigos, '미안해' (mianhae) é o suficiente." },
        { pt: "Sim / Não", target: "네 / 아니요", phonetic: "ne / aniyo",
          example: "네, 맞아요.", exampleTranslation: "Sim, está certo.",
          tip: "'네' também é usado como 'uhum, estou ouvindo' durante a conversa." },
        { pt: "Como você tem passado?", target: "잘 지냈어요?", phonetic: "jal jinaesseoyo?",
          example: "오랜만이에요! 잘 지냈어요?", exampleTranslation: "Quanto tempo! Como você tem passado?",
          tip: "É o 'tudo bem?' de quem não se vê há um tempo. A resposta comum é '네, 잘 지냈어요'." },
        { pt: "Meu nome é Davi", target: "제 이름은 다비예요", phonetic: "je ireumeun dabiyeyo",
          example: "안녕하세요, 제 이름은 다비예요.", exampleTranslation: "Olá, meu nome é Davi.",
          tip: "Nome terminado em vogal leva '예요'; em consoante, '이에요' (ex: 민준이에요)." },
      ],
    },
    {
      id: "restaurante",
      name: "Restaurante",
      emoji: "🍜",
      color: { bg: "#FFF3CD", border: "#B8960A", accent: "#E0A800" },
      cards: [
        { pt: "O cardápio, por favor", target: "메뉴판 주세요", phonetic: "menyupan juseyo",
          example: "저기요, 메뉴판 주세요.", exampleTranslation: "Com licença, o cardápio, por favor.",
          tip: "'저기요' (jeogiyo) é o jeito educado de chamar o atendente." },
        { pt: "Água, por favor", target: "물 주세요", phonetic: "mul juseyo",
          example: "물 좀 더 주세요.", exampleTranslation: "Mais um pouco de água, por favor.",
          tip: "Água costuma ser grátis — muitas vezes fica num dispenser para você se servir." },
        { pt: "Quanto custa?", target: "얼마예요?", phonetic: "eolmayeyo?",
          example: "이거 얼마예요?", exampleTranslation: "Quanto custa isto?",
          tip: "Serve em qualquer loja. '이거' (igeo) = 'isto', apontando para o item." },
        { pt: "A conta, por favor", target: "계산해 주세요", phonetic: "gyesanhae juseyo",
          example: "여기 계산해 주세요.", exampleTranslation: "A conta aqui, por favor.",
          tip: "Em muitos lugares você paga no caixa, na saída. Gorjeta não é costume." },
        { pt: "Está delicioso", target: "맛있어요", phonetic: "masisseoyo",
          example: "이 김치찌개 정말 맛있어요!", exampleTranslation: "Este kimchi jjigae está muito gostoso!",
          tip: "Elogio que sempre agrada. O contrário é '맛없어요' (madeopseoyo)." },
        { pt: "Eu não como carne", target: "고기를 안 먹어요", phonetic: "gogireul an meogeoyo",
          example: "저는 고기를 안 먹어요. 채식 메뉴 있어요?", exampleTranslation: "Eu não como carne. Tem opção vegetariana?",
          tip: "Muitos caldos levam carne ou peixe mesmo sem aparecer no nome do prato. Vale perguntar." },
        { pt: "Menos apimentado, por favor", target: "덜 맵게 해 주세요", phonetic: "deol maepge hae juseyo",
          example: "떡볶이 덜 맵게 해 주세요.", exampleTranslation: "O tteokbokki menos apimentado, por favor.",
          tip: "'안 맵게' (an maepge) pede sem pimenta nenhuma — nem todo prato permite." },
        { pt: "Bom apetite (antes de comer)", target: "잘 먹겠습니다", phonetic: "jal meokgetseumnida",
          example: "와, 맛있겠다! 잘 먹겠습니다!", exampleTranslation: "Uau, parece gostoso! Bom apetite!",
          tip: "Literalmente 'vou comer bem'. Depois da refeição, diga '잘 먹었습니다' para agradecer." },
      ],
    },
    {
      id: "viagem",
      name: "Viagem",
      emoji: "✈️",
      color: { bg: "#D1ECF1", border: "#2D9E97", accent: "#4ECDC4" },
      cards: [
        { pt: "Onde fica o banheiro?", target: "화장실이 어디예요?", phonetic: "hwajangsiri eodiyeyo?",
          example: "실례지만, 화장실이 어디예요?", exampleTranslation: "Com licença, onde fica o banheiro?",
          tip: "'어디예요?' (eodiyeyo) = 'onde fica?'. Troque o lugar e use para qualquer coisa." },
        { pt: "Onde fica a estação de metrô?", target: "지하철역이 어디예요?", phonetic: "jihacheollyeogi eodiyeyo?",
          example: "제일 가까운 지하철역이 어디예요?", exampleTranslation: "Onde fica a estação de metrô mais próxima?",
          tip: "O metrô de Seul tem placas em inglês e os números das saídas (출구) ajudam muito." },
        { pt: "Me leve até aqui, por favor", target: "여기로 가 주세요", phonetic: "yeogiro ga juseyo",
          example: "기사님, 이 주소로 가 주세요.", exampleTranslation: "Motorista, me leve a este endereço, por favor.",
          tip: "No táxi, mostre o endereço escrito em coreano no celular e diga essa frase." },
        { pt: "Eu quero ir para Myeongdong", target: "명동에 가고 싶어요", phonetic: "myeongdong-e gago sipeoyo",
          example: "명동에 가고 싶어요. 몇 번 버스 타요?", exampleTranslation: "Quero ir para Myeongdong. Qual ônibus eu pego?",
          tip: "'~에 가고 싶어요' = 'quero ir para ~'. Troque pelo lugar que quiser." },
        { pt: "Eu não falo coreano bem", target: "한국어를 잘 못해요", phonetic: "hangugeoreul jal motaeyo",
          example: "죄송해요, 한국어를 잘 못해요.", exampleTranslation: "Desculpe, eu não falo coreano bem.",
          tip: "Os coreanos costumam reagir com entusiasmo a qualquer tentativa de falar o idioma." },
        { pt: "Você fala inglês?", target: "영어 할 줄 아세요?", phonetic: "yeongeo hal jul aseyo?",
          example: "혹시 영어 할 줄 아세요?", exampleTranslation: "Por acaso você fala inglês?",
          tip: "'혹시' (hoksi) = 'por acaso'. Deixa a pergunta mais gentil." },
        { pt: "Pode falar mais devagar?", target: "천천히 말해 주세요", phonetic: "cheoncheonhi malhae juseyo",
          example: "다시 한 번 천천히 말해 주세요.", exampleTranslation: "Fale de novo, mais devagar, por favor.",
          tip: "'다시 한 번' (dasi han beon) = 'mais uma vez'." },
        { pt: "Pode tirar uma foto minha?", target: "사진 좀 찍어 주시겠어요?", phonetic: "sajin jom jjigeo jusigesseoyo?",
          example: "저기요, 사진 좀 찍어 주시겠어요?", exampleTranslation: "Com licença, pode tirar uma foto minha?",
          tip: "Na hora da foto, os coreanos dizem '하나, 둘, 셋!' (hana, dul, set — um, dois, três)." },
      ],
    },
    {
      id: "dia-a-dia",
      name: "Dia a dia",
      emoji: "☀️",
      color: { bg: "#D4EDDA", border: "#3E9947", accent: "#6BCB77" },
      cards: [
        { pt: "Tudo bem / Não tem problema", target: "괜찮아요", phonetic: "gwaenchanayo",
          example: "괜찮아요, 걱정하지 마세요.", exampleTranslation: "Tudo bem, não se preocupe.",
          tip: "Uma das palavras mais úteis: serve para 'estou bem', 'não precisa' e 'sem problema'." },
        { pt: "Entendi", target: "알겠어요", phonetic: "algesseoyo",
          example: "네, 알겠어요. 내일 봐요!", exampleTranslation: "Ok, entendi. Até amanhã!",
          tip: "Com o chefe ou em situação formal, use '알겠습니다' (algetseumnida)." },
        { pt: "Não entendi", target: "이해 못 했어요", phonetic: "ihae mot haesseoyo",
          example: "미안해요, 이해 못 했어요.", exampleTranslation: "Desculpa, não entendi.",
          tip: "Junte com '천천히 말해 주세요' para pedir que repitam devagar." },
        { pt: "Eu não sei", target: "몰라요", phonetic: "mollayo",
          example: "음… 잘 몰라요.", exampleTranslation: "Hmm… não sei bem.",
          tip: "Mais educado: '잘 모르겠어요' (jal moreugesseoyo)." },
        { pt: "Espera um pouco", target: "잠깐만요", phonetic: "jamkkanmanyo",
          example: "잠깐만요! 같이 가요.", exampleTranslation: "Espera um pouco! Vamos juntos.",
          tip: "Também serve como 'com licença' para passar no meio de gente no metrô." },
        { pt: "Eu gosto", target: "좋아해요", phonetic: "joahaeyo",
          example: "저는 한국 드라마를 좋아해요.", exampleTranslation: "Eu gosto de dramas coreanos.",
          tip: "Para algo que você gosta muito, coloque '정말' antes: '정말 좋아해요'." },
        { pt: "Que horas são?", target: "지금 몇 시예요?", phonetic: "jigeum myeot siyeyo?",
          example: "지금 몇 시예요? 늦었어요!", exampleTranslation: "Que horas são? Estou atrasado!",
          tip: "As horas usam os números nativos (한 시, 두 시…) e os minutos, os sino-coreanos (십 분…)." },
        { pt: "Que bom! / Gostei!", target: "좋아요!", phonetic: "joayo!",
          example: "내일 영화 볼래요? — 좋아요!", exampleTranslation: "Quer ver um filme amanhã? — Boa!",
          tip: "Resposta curta para aceitar um convite. É também o 'curtir' das redes sociais." },
      ],
    },
    {
      id: "emergencia",
      name: "Emergência",
      emoji: "🚨",
      color: { bg: "#E8D5FF", border: "#5B21B6", accent: "#7C3AED" },
      cards: [
        { pt: "Socorro! / Me ajude!", target: "도와주세요!", phonetic: "dowajuseyo!",
          example: "누가 좀 도와주세요!", exampleTranslation: "Alguém me ajude, por favor!",
          tip: "Emergência na Coreia: 112 (polícia) e 119 (bombeiros e ambulância)." },
        { pt: "Chame a polícia, por favor", target: "경찰 불러 주세요", phonetic: "gyeongchal bulleo juseyo",
          example: "지갑을 도둑맞았어요. 경찰 불러 주세요.", exampleTranslation: "Roubaram minha carteira. Chame a polícia, por favor.",
          tip: "Para ambulância: '구급차 불러 주세요' (gugeupcha bulleo juseyo)." },
        { pt: "Estou passando mal", target: "몸이 안 좋아요", phonetic: "momi an joayo",
          example: "갑자기 몸이 안 좋아요.", exampleTranslation: "De repente comecei a passar mal.",
          tip: "Para dizer onde dói: '머리가 아파요' (dor de cabeça), '배가 아파요' (dor de barriga)." },
        { pt: "Onde fica o hospital?", target: "병원이 어디예요?", phonetic: "byeongwoni eodiyeyo?",
          example: "근처에 병원이 어디예요?", exampleTranslation: "Onde tem um hospital aqui perto?",
          tip: "'병원' serve tanto para hospital quanto para clínica." },
        { pt: "Onde fica a farmácia?", target: "약국이 어디예요?", phonetic: "yakgugi eodiyeyo?",
          example: "이 근처에 약국이 어디예요?", exampleTranslation: "Onde fica a farmácia aqui perto?",
          tip: "Procure a placa com '약' (yak = remédio). Lojas de conveniência vendem alguns remédios básicos." },
        { pt: "Perdi meu celular", target: "핸드폰을 잃어버렸어요", phonetic: "haendeuponeul ireobeoryeosseoyo",
          example: "지하철에서 핸드폰을 잃어버렸어요.", exampleTranslation: "Perdi meu celular no metrô.",
          tip: "Os coreanos dizem '핸드폰' (handphone) para celular. Troque pelo objeto: 지갑 (carteira), 여권 (passaporte)." },
        { pt: "Estou perdido(a)", target: "길을 잃었어요", phonetic: "gireul ireosseoyo",
          example: "길을 잃었어요. 여기가 어디예요?", exampleTranslation: "Estou perdido. Onde eu estou?",
          tip: "A linha 1330 de turismo atende em vários idiomas e ajuda em situações assim." },
        { pt: "Sou alérgico(a) a amendoim", target: "땅콩 알레르기가 있어요", phonetic: "ttangkong allereugiga isseoyo",
          example: "땅콩 알레르기가 있어요. 이거 땅콩 들어가요?", exampleTranslation: "Tenho alergia a amendoim. Isto leva amendoim?",
          tip: "Troque o alimento: 새우 (camarão), 우유 (leite), 밀 (trigo)." },
      ],
    },
    ...EXTRAS_KO,
];

// Junta os cards gerados (scripts/gerar-cards.mjs) ao fim de cada categoria, sem repetir.
// Ficam no fim para não deslocar o progresso (salvo por posição) dos cards originais.
const comGerados = (cats) => cats.map((c) => {
  const extras = GERADOS[c.id];
  if (!extras) return c;
  const ja = new Set(c.cards.map((k) => k.target));
  return { ...c, cards: [...c.cards, ...extras.filter((k) => !ja.has(k.target) && ja.add(k.target))] };
});

// Níveis — todos liberados. "krdict" é o nível equivalente no dicionário oficial.
export const NIVEIS = [
  { id: "iniciante", name: "Iniciante", emoji: "🌱", krdict: "level1",
    desc: "Hangul, primeiras palavras e frases de sobrevivência.",
    categorias: comGerados([
      ...BASICO.slice(0, 2),
      ...INICIANTE.slice(0, 1).map((cat) => ({ ...cat, cards: [...cat.cards, ...CUMPRIMENTOS_EXTRAS] })),
      ...BASICO.slice(2),
      ...INICIANTE.slice(1),
    ]) },
  { id: "intermediario", name: "Intermediário", emoji: "🌿", krdict: "level2",
    desc: "Ligar ideias, opinar, trabalho, saúde e contar histórias.", categorias: comGerados(INTERMEDIARIO) },
  { id: "avancado", name: "Avançado", emoji: "🌳", krdict: "level3",
    desc: "Nuances, honoríficos, notícias e expressões idiomáticas.", categorias: comGerados(AVANCADO) },
  { id: "fluente", name: "Fluente", emoji: "🏆", krdict: "level3",
    desc: "Provérbios, hanja, gírias e escrita formal.", categorias: comGerados(FLUENTE) },
];

export const CATEGORIAS = { ko: NIVEIS.flatMap((n) => n.categorias) };
export const nivelDaCategoria = (id) => NIVEIS.find((n) => n.categorias.some((c) => c.id === id));

// Categoria dinâmica com as palavras salvas do dicionário
export const CATEGORIA_MINHAS = {
  id: "minhas-palavras",
  name: "Minhas palavras (dicionário)",
  emoji: "📖",
  color: { bg: "#EDE9FE", border: "#5B21B6", accent: "#7C3AED" },
};
export function categoriasCom(lang) {
  const base = CATEGORIAS[lang] || [];
  const minhas = lang === "ko" ? lerMinhas() : [];
  return minhas.length ? [{ ...CATEGORIA_MINHAS, cards: minhas }, ...base] : base;
}
