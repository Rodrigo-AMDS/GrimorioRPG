# Módulo — Experiência de carregamento

> Estados de carregamento, erro e recuperação compartilhados por toda a plataforma. Referência visual atual: abertura protegida da ficha do personagem.

## Resumo

- Planejadas: 0
- Em andamento: 0
- Em validação: 0
- Bloqueadas: 0
- Concluídas: 3

<a id="load-001"></a>
## [x] LOAD-001 — Tela de carregamento ao abrir o Grimório

- **Status:** Concluída
- **Origem:** pedido para que o clique em “Abrir Grimório”, após o login, e demais telas de carregamento sigam a experiência criada para a ficha do personagem.
- **Objetivo:** exibir uma tela de carregamento imediatamente após o login, enquanto o usuário clica em “Abrir Grimório” e o painel é carregado.
- **Inclui:** componente visual reutilizável; mensagem contextual; estados de erro/recuperação; desktop, mobile e movimento reduzido; transição sem salto para o painel.
- **Specs afetadas:** `spec/screens/login-and-library-loading.md`.
- **Segurança:** fallbacks não podem receber nomes, imagens, contagens ou outros dados privados antes da autorização da rota.
- **Comportamento:** não simular porcentagem; navegação deve continuar interrompível; cada fluxo deve oferecer uma saída segura quando a espera persistir.
- **Critérios de aceite:** o clique em “Abrir Grimório” mostra feedback imediato; nenhum loading permanece sobre conteúdo pronto; falhas têm recuperação; acessibilidade usa `aria-live`, `aria-busy` e foco adequado quando necessário.
- **Verificações previstas:** build, navegação real por rota, conexão lenta, falha do banco, 390 px, desktop e `prefers-reduced-motion`.
- **Verificações executadas:** `npx tsc --noEmit` passou; `npm test -- --run` passou (3 arquivos, 6 testes); `npm run build` compilou, tipou e gerou as páginas, mas terminou com `SecurityFatalError` do Next.js 16.4.0 por vulnerabilidade conhecida; `npm run lint` não executa porque falta `eslint.config.js` para ESLint 9.
- **Revisão lógica:** o loading do login não recebe dados privados; o botão fica desabilitado durante a Server Action; `/painel/loading.tsx` aparece enquanto a rota protegida consulta a sessão/campanhas; falhas de credencial continuam neutras; o loading é substituído pela página pronta; `aria-live`, `aria-busy`, teclado, 390 px e movimento reduzido foram tratados.
- **Fluxo para conferência:** em `/entrar`, preencher credenciais válidas e clicar em “ABRIR O GRIMÓRIO”; confirmar a troca imediata do botão para “ABRINDO O GRIMÓRIO…” e, durante uma conexão lenta, a tela protegida antes da Biblioteca dos Mundos. Repetir com credenciais inválidas e confirmar a mensagem neutra.
- **Validação do usuário:** aprovada em 10/11/2026.
- **Commit:** `eddcad8 feat(loading): show feedback while opening grimoire`.

<a id="load-002"></a>
## [ ] LOAD-002 — Acelerar autenticação e entrada no painel

- **Status:** Planejada
- **Origem:** pedido para tornar o login sensivelmente mais rápido.
- **Specs afetadas:** `spec/system/security-and-data.md` e nova spec de tela para `/entrar`.
- **Objetivo:** reduzir o tempo entre enviar credenciais válidas e visualizar o painel, sem enfraquecer autenticação, sessão ou mensagens neutras de erro.
- **Inclui:** medir separadamente validação, consulta de conta, verificação de senha, criação do cookie e redirecionamento; remover trabalho desnecessário do caminho crítico; otimizar a transição visual do formulário para o painel; comparar medições antes/depois em desenvolvimento e produção local.
- **Não inclui:** trocar o modelo de autenticação por usuário e senha, expor detalhes de credenciais inválidas, reduzir o custo de hash de senha sem análise de segurança ou alterar dados de contas.
- **Critérios de aceite:** credenciais válidas chegam ao painel com melhora mensurável; login inválido mantém resposta indistinguível; a sessão continua `httpOnly`, `sameSite=lax` e com duração atual; erros de banco e sessão expirada seguem recuperáveis; o formulário não parece travado enquanto a ação está em andamento.
- **Verificações previstas:** testes de credencial válida e inválida; inspeção dos atributos do cookie; medição de ao menos três tentativas com o servidor aquecido; teste de sessão expirada e indisponibilidade do banco; largura de 390 px e navegação por teclado.
- **Commit:** a definir após aceite.

<a id="load-003"></a>
## [x] LOAD-003 — Acelerar abertura de campanha com transição protegida

- **Status:** Concluída
- **Origem:** pedido para que o clique em uma campanha mostre imediatamente uma tela de carregamento e reduza o tempo até a campanha abrir.
- **Specs afetadas:** `spec/screens/campaign-loading.md`, `spec/system/security-and-data.md` e `spec/system/master-navigation.md`.
- **Objetivo:** entregar feedback imediato ao clicar em uma campanha e reduzir o bloqueio até o conteúdo essencial autorizado estar disponível.
- **Inclui:** baseline de navegação e consultas da rota; seleção mínima e consultas paralelas quando seguras; prefetch controlado dos links de campanha; estado de carregamento reutilizável inspirado no arquivo protegido da ficha, com mensagem contextual, saída para o painel e recuperação; transição sem salto visual para o arquivo da campanha.
- **Não inclui:** exibir nome, imagem, contagens, jogadores ou qualquer dado da campanha antes de a autorização no servidor terminar; simular porcentagem; alterar permissões, memberships ou dados da campanha.
- **Critérios de aceite:** clicar numa campanha mostra imediatamente o estado protegido; usuários autorizados chegam ao conteúdo essencial com melhora mensurável; usuário sem sessão vai para `/entrar` e acesso negado não revela dados; espera persistente oferece voltar ao painel e tentar novamente; o loading respeita movimento reduzido, teclado e 390 px.
- **Verificações previstas:** medições com rota aquecida e sem prefetch; acesso autorizado, sem sessão e cruzado entre campanhas; conexão lenta e falha de banco; navegador desktop/mobile; `prefers-reduced-motion`; confirmação de que o conteúdo final substitui o loading sem sobreposição.
- **Verificações executadas:** `npx tsc --noEmit` passou; `npm test -- --run` passou (3 arquivos, 6 testes); consulta da campanha reduzida a `id`, `name`, `ownerId` e dados mínimos de membros/personagens; `git diff --check` sem erro.
- **Revisão lógica:** a autorização continua ocorrendo antes da renderização do conteúdo; o loading não recebe `campaignId` visual, nome ou contagens; sessão ausente mantém redirecionamento para `/entrar`; acesso cruzado continua bloqueado por `requireCampaignAccess`; o estado respeita teclado, 390 px e movimento reduzido via componente reutilizável.
- **Fluxo para conferência:** na Biblioteca dos Mundos, clicar em uma campanha e confirmar o loading “ABRINDO A CAMPANHA” antes do arquivo; repetir com conexão lenta; confirmar que a campanha autorizada substitui o loading sem sobreposição e que uma campanha sem autorização não revela dados.
- **Validação do usuário:** aprovada em 10/11/2026.
- **Commit:** `a60f9cf feat(loading): protect campaign opening transition`.

<a id="load-004"></a>
## [x] LOAD-004 — Refinar loading arcano reutilizável

- **Status:** Concluída
- **Origem:** refinamento visual do loading de abertura da ficha de personagem e padronização dos carregamentos da plataforma.
- **Objetivo:** substituir a composição pesada por um estado minimalista, centralizado e reutilizável, preservando a identidade visual e o comportamento protegido das rotas.
- **Inclui:** símbolo de estrela, círculo arcano único, ponto orbital discreto, pulsação suave, barra indeterminada fina, textos contextuais personalizáveis, movimento reduzido e responsividade.
- **Não inclui:** alterações em autenticação, autorização, consultas, persistência, regras, sidebar definitiva ou motor de módulos.
- **Specs afetadas:** `spec/screens/character-sheet.md`, `spec/screens/campaign-loading.md` e `spec/screens/login-and-library-loading.md`.
- **Critérios de aceite:** não há card, etapas, textos internos, skeletons ou link de saída no loading normal; o conteúdo permanece centralizado em desktop e 390 px; a animação é discreta e respeita `prefers-reduced-motion`; os fallbacks continuam sem dados privados; erros continuam usando o estado de erro existente.
- **Verificações previstas:** `npx tsc --noEmit`, `npm test -- --run`, `git diff --check`, build local e inspeção visual em desktop, 390 px e movimento reduzido.
- **Verificações executadas:** `npx tsc --noEmit` passou; `npm test -- --run` passou (11 arquivos, 31 testes); `git diff --check` passou; `npm run build` passou com Next.js 16.4.6 e gerou as rotas; inspeção no navegador confirmou que a autenticação continua redirecionando uma sessão sem acesso para `/entrar`. A captura do fallback real depende de uma espera de rota/conexão lenta, pois as rotas protegidas redirecionam antes de permanecerem visíveis em navegação local rápida.
- **Revisão lógica:** o componente compartilhado não recebe nem renderiza dados de campanha/personagem; os fallbacks continuam sendo arquivos `loading.tsx` do App Router e não alteram autorização, queries ou persistência; a ficha deixou de expor rail, etapas, skeletons e link de saída; o estado de erro da ficha continua separado e recuperável; texto, barra e símbolo têm apenas função visual, sem porcentagem simulada ou atraso artificial; `aria-live`, `aria-busy`, `aria-label`, responsividade a 390 px e `prefers-reduced-motion` foram mantidos/tratados. A estabilidade da sidebar real permanece limitada ao shell que já existir, pois o fallback da ficha é um segmento de rota sem layout compartilhado próprio.
- **Fluxo para conferência:** abrir uma ficha, uma campanha e a Biblioteca em conexão lenta; observar o símbolo, texto curto e barra fina, confirmando que o loading desaparece assim que o conteúdo fica pronto e que não há dados privados antecipados.
- **Validação do usuário:** aprovada em 16/11/2026.
- **Commit:** `feat(loading): refine arcane loading experience` (criado localmente após aceite).
