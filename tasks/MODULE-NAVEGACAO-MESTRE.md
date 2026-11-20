# Módulo — Navegação do Mestre

> Shell, sidebar e navegação persistente das áreas administrativas. Spec principal: [navegação do Mestre](../spec/system/master-navigation.md).

## Resumo

- Planejadas: 0
- Em andamento: 0
- Em validação: 1
- Bloqueadas: 0
- Concluídas: 3

<a id="nav-001"></a>
## [x] NAV-001 — Unificar a sidebar do Mestre

- **Status:** Concluída
- **Objetivo:** adotar o layout atual da campanha em todas as rotas do Mestre sem trocar estrutura ao abrir a ficha.
- **Inclui:** shell comum, ícones atuais, rótulo, área ativa, campanha atual, desktop e larguras menores.
- **Não inclui:** modo recolhido ou alteração de autorização/conteúdo.
- **Critérios de aceite:** um componente comum; links escopados à campanha; navegação completa sem regressão; acessibilidade e estado ativo preservados.
- **Implementação:** jogador sem ficha abre a criação contextual com `ownerUserId` pré-selecionado; a tela usa o layout atual do arquivo da campanha e lista somente jogadores ativos vinculados à campanha.
- **Verificações:** `npx tsc --noEmit`; rota de campanha e criação protegidas no servidor. Conferir visualmente o cartão, o jogador pré-selecionado e a persistência da ficha.
- **Validação do usuário:** aceita; navbar conferida e aprovada em 10/11/2026.
- **Commit:** `feat(navigation): unify master campaign sidebar`.

<a id="nav-002"></a>
## [x] NAV-002 — Recolher a sidebar para ícones

- **Status:** Concluída
- **Origem:** backlog V2 enviado pelo usuário como TASK-020; menu lateral da ficha/campanha.
- **Dependência:** NAV-001.
- **Objetivo:** liberar espaço ao conteúdo mantendo navegação identificável e acessível.
- **Inclui:** alternância por mouse/teclado, ícones, tooltips/rótulos acessíveis, transição e estado consistente durante a campanha.
- **Decisão:** estado local à página, sem persistência entre rotas, sessões ou acessos.
- **Critérios de aceite:** rota ativa não depende só de cor; conteúdo ocupa o espaço liberado; sem overflow ou sobreposição.
- **Implementação:** a sidebar ganhou alternância por teclado e mouse, ícones centralizados, nomes acessíveis, tooltip nativo, `aria-current` para a rota ativa e transição de largura. O estado recolhido é local à página.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (5 arquivos, 10 testes passaram); `git diff --check` (passou). Não foram executados DDL, migrações ou alterações de banco.
- **Revisão lógica:** a sidebar continua gerando somente links da campanha recebida pelo `MasterShell`; o modo recolhido altera apenas apresentação e largura, sem ocultar a rota ativa do leitor de tela. O controle informa `aria-expanded`, cada destino mantém nome acessível e `aria-current`, e o estado local não interfere em autorização, dados ou navegação do servidor. Em telas pequenas, o comportamento compacto existente foi preservado.
- **Fluxo para validação:** abrir uma tela interna do Mestre; clicar em `Recolher`, confirmar que a sidebar vira uma faixa de ícones e que o conteúdo ocupa o espaço; passar o cursor e usar Tab para conferir nomes; confirmar a rota ativa com ícone e `aria-current`; expandir novamente; testar em 390 px e navegar entre Personagens, Arsenal e Configurações.
- **Validação do usuário:** aceita em 13/11/2026.
- **Commit:** `feat(navigation): adiciona sidebar recolhível`.

<a id="nav-003"></a>
## [x] NAV-003 — Restaurar o layout novo de Personagens após navegação

- **Status:** Concluída
- **Origem:** novo relato de que voltar do Arsenal para Personagens exibe o layout legado, diferente da versão nova aprovada.
- **Specs afetadas:** `spec/system/master-navigation.md` e nova spec da coleção de Personagens.
- **Objetivo:** garantir que a rota de Personagens use o layout novo ao entrar diretamente, voltar do Arsenal ou navegar pela sidebar.
- **Critérios de aceite:** nenhuma transição para o shell legado; rota ativa e links preservados; dados e autorização continuam escopados à campanha; desktop e larguras menores sem quebra.
- **Implementação:** a sidebar compartilhada usa classes próprias e CSS carregado após os estilos gerais, eliminando colisões com a sidebar administrativa anterior. A composição vertical, moldura, paleta, tipografia e rodapé seguem a imagem 2; a navegação fica na região central, com seleção por traço dourado. O chevron recolhe para 72 px, mantém tooltips e guarda o estado no navegador.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (5 arquivos, 10 testes passaram); `git diff --check` (passou). A conferência visual autenticada ficou pendente porque o controle do navegador não conseguiu identificar a URL da janela local com segurança; nenhum DDL foi executado.
- **Revisão lógica:** a sidebar recebe dados da campanha após a autorização na rota; todos os links continuam escopados ao `campaignId`. O rodapé usa o usuário da sessão e a ação existente de encerrar sessão. Falha de armazenamento local pode impedir a preferência, sem afetar a navegação; foco, nomes acessíveis e saída permanecem disponíveis nos dois estados. O conteúdo principal usa a coluna correspondente a 312 ou 72 px.
- **Fluxo para validação:** a 100% de zoom, abrir campanha, ficha e Arsenal; conferir a marca vertical, moldura e rodapé da imagem 2; recolher e expandir, navegar entre rotas para conferir persistência; testar foco, tooltips, saída e 390 px. Capturar os dois estados para comparação antes do aceite.
- **Commit:** `feat(navigation): reconstrói sidebar do Grimório`.

<a id="nav-004"></a>
## [ ] NAV-004 — Ajustar dimensionamento e acabamento da sidebar

- **Status:** Em validação
- **Origem:** refinamentos finais enviados pelo usuário em 13/11/2026.
- **Specs afetadas:** `spec/system/master-navigation.md`.
- **Objetivo:** reduzir a largura e os espaçamentos da sidebar expandida, mantendo todos os destinos visíveis em resoluções desktop convencionais.
- **Escopo:** largura aproximada de 260–280 px, itens de 40–44 px, ícones padronizados, rodapé respirado, rolagem apenas como fallback em telas menores e funcionamento do recolhimento/expansão.
- **Não inclui:** reconstruir a sidebar, alterar rotas, autorização, conteúdo, marca, paleta ou identidade visual aprovada.
- **Critérios de aceite:** todos os itens ficam visíveis sem rolagem em 1366×768, 1440×900 e 1920×1080; conteúdo acompanha a largura; modo recolhido e expandido continuam acessíveis.
- **Implementação:** a sidebar expandida passou a usar 272 px, a marca e os itens receberam espaçamentos compactos, os links usam 41 px mínimos e os ícones compartilham dimensão e tonalidade. O rodapé mantém separação própria e o modo recolhido/responsivo foi preservado.
- **Revisão lógica:** a mudança atua somente na apresentação; os links continuam escopados ao `campaignId`, `aria-current`, rótulos acessíveis, botão de recolhimento, sessão e logout não foram alterados. O conteúdo principal acompanha a coluna de 272 px no expandido e 72 px no recolhido. Em telas pequenas, a rolagem permanece disponível como fallback.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (5 arquivos, 10 testes passaram); `git diff --check` (passou). A conferência visual autenticada em 100% de zoom e nas resoluções solicitadas ficou pendente porque o navegador controlável não tinha sessão de Mestre e a janela Opera existente não pôde ser inspecionada com segurança.
- **Fluxo para validação:** conferir a sidebar expandida e recolhida em 100% de zoom nas três resoluções e em 390 px, incluindo navegação, foco e todos os itens.
- **Validação do usuário:** pendente para a conferência final desta rodada.
- **Commit:** a definir após aceite.
