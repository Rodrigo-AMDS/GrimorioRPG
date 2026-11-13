# Módulo — Navegação do Mestre

> Shell, sidebar e navegação persistente das áreas administrativas. Spec principal: [navegação do Mestre](../spec/system/master-navigation.md).

## Resumo

- Planejadas: 2
- Em andamento: 0
- Em validação: 0
- Bloqueadas: 0
- Concluídas: 1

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
## [ ] NAV-003 — Restaurar o layout novo de Personagens após navegação

- **Status:** Planejada
- **Origem:** novo relato de que voltar do Arsenal para Personagens exibe o layout legado, diferente da versão nova aprovada.
- **Specs afetadas:** `spec/system/master-navigation.md` e nova spec da coleção de Personagens.
- **Objetivo:** garantir que a rota de Personagens use o layout novo ao entrar diretamente, voltar do Arsenal ou navegar pela sidebar.
- **Critérios de aceite:** nenhuma transição para o shell legado; rota ativa e links preservados; dados e autorização continuam escopados à campanha; desktop e larguras menores sem quebra.
- **Commit:** a definir após aceite.
