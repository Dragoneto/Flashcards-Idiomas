# Flashcards Idiomas 2.0 — plano

## Onde a 1.0 dói hoje
1. **Servidor dorme** (Render grátis): primeiro request leva 30–60 s. É a causa principal da lentidão ao criar deck.
2. **Dados somem**: SQLite no disco efêmero do Render é apagado a cada deploy (contas e decks).
3. **Tradução frágil**: depende da cota gratuita do MyMemory (acabou em produção) e de uma API do Google não oficial.
4. **Estudo só nos decks prontos**: os decks do usuário só têm virar-card, sem acompanhar o que ele já sabe.
5. **Progresso só no navegador** (localStorage) e por índice; não sincroniza entre aparelhos.
6. **Sem testes automáticos nem CI**; deploy manual.

## Prioridades

### P0 — Confiabilidade (1 a 2 dias)
- **Postgres gratuito** (Render ou Neon/Supabase) via `DATABASE_URL`: contas e decks passam a persistir.
- **Keep-alive**: pinger externo (cron-job.org/UptimeRobot) em `/health` a cada 10 min + warm-up no front (já feito na 1.1).
- **Tradução em camadas**: glossário local, depois cache no banco (tabela `traducao`), depois MyMemory com `de=email`, depois LibreTranslate/Lingva. Cache reduz chamadas e deixa criação de card instantânea na segunda vez.
- **Testes** (pytest no backend, Vitest no front) e GitHub Actions rodando a cada push.

### P1 — Aprender de verdade (3 a 5 dias)
- **Repetição espaçada (SM-2)** em todos os decks, inclusive os do usuário: cada card tem `proxima_revisao`, `facilidade`, `intervalo`. Tela "Revisar hoje" mostra só o que venceu.
- **Progresso na conta** (tabela `progresso`), sincronizado entre aparelhos, por `card_id` em vez de índice.
- **Metas e sequência diária** (streak), contador de cards por dia, gráfico simples da semana.
- **Modos de estudo**: múltipla escolha, digitar a resposta, ouvir e escolher (usa TTS), ordenar sílabas em Hangul.
- **Hangul do zero**: trilha das 40 letras com traço, som e palavra-exemplo com emoji, depois sílabas.

### P2 — Conteúdo e comunidade (1 semana)
- Editar card (frente, verso, exemplo, imagem), importar/exportar CSV (Anki), decks compartilháveis por link.
- Mais idiomas nos decks prontos (hoje só coreano tem conteúdo), japonês primeiro (hiragana/katakana).
- Áudio nativo (Forvo/Google TTS gravado) em vez de só `speechSynthesis`, que varia por aparelho.

### P3 — Produto e qualidade
- **PWA** (instalar no celular, funciona offline para decks prontos e revisão).
- Acessibilidade (rótulos, foco, contraste), tema escuro, tela responsiva revisada.
- Troca de ícones por set único de SVG/imagens; emojis só onde o usuário pedir.
- Recuperação de senha por e-mail; login com Google.
- Observabilidade: Sentry no front e no back.

## Arquitetura sugerida
- Front: React + Vite (mantém), React Query para cache e estados de carregamento, PWA.
- Back: Flask (mantém) + SQLAlchemy + Alembic (migrações de verdade, no lugar do `_migrate()` manual) + Postgres.
- Integrações: Wiktionary, MyMemory/LibreTranslate, Google Input Tools (com fallback local), TTS.
- Deploy: Vercel (front), Render (back) + Postgres gerenciado, GitHub Actions (testes e deploy).

## Ordem sugerida
P0 inteiro, depois SM-2 + progresso na conta (maior ganho de aprendizado), depois trilha de Hangul e modos de estudo.
