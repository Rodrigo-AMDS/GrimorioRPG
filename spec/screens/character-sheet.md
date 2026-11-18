# Ficha do aventureiro (visão do Mestre)

> Estado: atual, com evolução planejada
> Última atualização: 2026-11-14
> Itens relacionados: [desempenho](../../tasks/MODULE-PERSONAGEM.md#per-002), [retrato](../../tasks/MODULE-PERSONAGEM.md#per-003), [condição inicial](../../tasks/MODULE-PERSONAGEM.md#per-004), [reestruturação funcional da Condição](../../tasks/MODULE-PERSONAGEM.md#per-031), [mãos](../../tasks/MODULE-PERSONAGEM.md#per-005), [mochila](../../tasks/MODULE-PERSONAGEM.md#per-006), [salvamento automático](../../tasks/MODULE-PERSONAGEM.md#per-007), [habilidades](../../tasks/MODULE-PERSONAGEM.md#per-008), [desempenho da imagem](../../tasks/MODULE-PERSONAGEM.md#per-009) e [prioridade do retrato](../../tasks/MODULE-PERSONAGEM.md#per-012)

## Identificação

- **Rota:** `/campanhas/[id]/mestre/personagens/[characterId]`
- **Papel autorizado:** Mestre com permissão de gerenciamento da campanha; a autorização é conferida no servidor.
- **Objetivo:** consultar e editar a ficha estrutural do aventureiro e administrar seus itens.
- **Fonte de design:** a plataforma atual e esta spec são a referência temporária. O usuário confirmou em 16/10/2026 que o Figma está desatualizado; sua sincronização foi separada em tasks próprias registradas em `docs/FIGMA.md`.
- **Requisitos relacionados:** `docs/PRODUCT_SPEC.md`, `spec/system/security-and-data.md` e [Navegação das áreas do Mestre](../system/master-navigation.md).

## Estrutura e conteúdo

A ficha é dividida em Identidade, Condição, Equipamento e Habilidades. A página mostra o nome, classe, nível e espécie do personagem. Identidade contém campos estruturais, atributos e um retrato que ocupa a altura restante do cartão lateral, alinhando sua base ao cartão de campos no desktop. A imagem usa contenção proporcional, sem deformação ou corte, é solicitada com prioridade alta e decodificação assíncrona; novos uploads grandes são reduzidos no navegador para uma versão WebP de até 768 px. O estado de carregamento/erro mantém o mesmo espaço visual e permite recuperação por novo upload. Em larguras menores, os cartões são empilhados e o retrato assume proporção horizontal. A composição atual da Identidade usa cabeçalho contextual reutilizável, formulário em duas colunas no desktop, atributos compactos com sigla, valor e modificador em uma grade reutilizável, e controles de salvamento que ocupam espaço apenas durante pendência, gravação ou erro. Em larguras menores, os campos voltam a uma coluna sem rolagem horizontal. Condição organiza cinco métricas de combate, vitalidade com barra proporcional e ações locais de dano/cura/PV temporários, estado atual, condições oficiais, exaustão, concentração, inspiração, testes contra a morte, seis testes de resistência calculados, 18 perícias em duas colunas alfabéticas com proficiência/especialização, Percepção Passiva, proficiências em tags, defesas, dados de vida e descansos confirmáveis. A implementação da Condição usa as regras de D&D 5e de 2014 e não aplica penalidades ou automações de regras ainda não validadas. As demais seções aparecem na aba correspondente. Alterações são salvas pelo formulário autorizado existente, preservando o JSON de `overrides`.

Equipamento mostra uma faixa compacta de indicadores, slots, a mochila do personagem, itens do Arsenal que podem ser adicionados e um cartão de inspeção para detalhes do item. A faixa exibe CA sincronizada com Condição e peso atual/capacidade com percentual e barra; pesos ausentes são explicitados, sem serem tratados silenciosamente como zero. Não há indicador de sintonização enquanto o modelo não fornecer dados reais para ele. A capacidade usa os atributos/status persistidos do personagem e a regra de tamanho/Força aprovada para D&D 2024. O Mestre define o peso unitário somente no Arsenal; a ficha apenas lê esse peso para calcular o total, que considera quantidade × peso. O quadro usa três colunas estruturais: slots de Cabeça, Amuleto, Mãos e Anel 1 à esquerda; Capa, Armadura, Pés e Anel 2 à direita; personagem centralizado; iluminação em posição complementar; e conjuntos de armas em linha própria abaixo. Armas podem ser destinadas a dois conjuntos nomeados, cada um com mão principal e mão secundária; a seleção do conjunto ativo é visual e não concede ações de combate. Armas de duas mãos continuam representadas por uma única instância e não duplicam peso. Slots ocupados mostram imagem, nome e quantidade quando aplicável. Os títulos dos conjuntos reservam espaço fixo para o indicador `ATIVO`, mantendo os quatro slots alinhados. A iluminação aguarda a extensão do enum persistido antes de aceitar gravação. A mochila oferece busca por nome, filtro por tipo, cards padronizados e estados explícitos de `Equipado`, `Conjunto alternativo`, `Disponível` e `Esgotado`; a classificação de equipado para armas considera apenas o conjunto ativo. Registros esgotados equivalentes são agrupados apenas visualmente, preservando IDs e quantidades, e não permitem arraste. Itens com slot configurado usam esse slot. A ação de desequipar também está disponível na inspeção do item. O quadro se adapta a desktop e telas estreitas, mantendo a imagem de corpo inteiro centralizada e o upload como ação discreta no cabeçalho, sem sobreposição.

O peso é lido em libras a partir do Arsenal, uma vez por instância e multiplicado pela quantidade; registros sem peso positivo são sinalizados sem serem tratados como zero. O modal traduz empunhaduras e slots estruturados para português e expõe peso unitário/total somente quando disponíveis. O catálogo de adição usa quantidade por registro, lista rolável e detalhes expansíveis sem fechar o contexto. A mochila oculta esgotados por padrão, preserva seus registros e oferece filtro explícito para exibi-los; grupos só reúnem registros esgotados com características equivalentes.

Consumíveis e munições são instâncias empilháveis: consumir ou descartar aceita quantidade, nunca ultrapassa o saldo e remove a instância quando chega a zero; adicionar novamente incrementa uma pilha existente do mesmo modelo. Consumo, descarte e ajuste de quantidade são ações distintas, com confirmação para descarte e sem aplicação automática de efeitos mecânicos. A substituição de equipamento exige confirmação quando libera outro item; uma arma de duas mãos reserva visualmente a mão secundária sem duplicar a instância.

No arraste, as áreas visuais de mão aceitam a arma de duas mãos e o destino é canonicalizado para o slot persistido correspondente do conjunto; a mão secundária permanece reservada. O modal de consumível usa controles independentes para quantidade da operação e nova quantidade total, enquanto o catálogo mantém pesquisa, filtro, quantidade por card e detalhes sem perder o contexto. A mochila oculta esgotados por padrão e informa tipos e unidades, não registros visíveis.

Durante o arraste de arma de duas mãos, a compatibilidade é visualizada por conjunto: o conjunto disponível recebe destaque verde, o conjunto que exigirá substituição recebe destaque âmbar e destinos incompatíveis permanecem atenuados. O mesmo DragOverlay compacto (imagem, nome e quantidade) é usado para itens da mochila e slots equipados. No desktop, a barra da mochila mantém título/contagem, busca e filtro na mesma linha; o catálogo do Arsenal usa registros horizontais compactos com ações por ícone. Alcances cadastrados em pés são apresentados em metros pela convenção visual adotada (`80 ft / 320 ft` → `24 m / 96 m`), sem alterar os valores mecânicos persistidos. Valores como `1d8 + 2` da Rapieira são exibidos como dano cadastrado do modelo, sem inferir se o modificador é de personagem.

Os botões de detalhe e adição do catálogo usam área de ícone fixa e centralizada. No modal de consumíveis, o rótulo de quantidade fica acima da linha composta por decremento, campo, incremento, espaçamento e ações; o ajuste de estoque e o fechamento permanecem na linha secundária. Slots ocupados e vazios compartilham a mesma área central de arte antes do nome/estado, mantendo os títulos alinhados.

Os detalhes consultados diretamente no catálogo reutilizam o modal de inspeção de equipamento em modo somente leitura. Esse modo mostra imagem, identificação, descrição e propriedades mecânicas, mas omite localização, estado, quantidade do inventário e ações operacionais; `Voltar ao catálogo` fecha apenas a inspeção e preserva pesquisa, filtros, quantidades e rolagem do catálogo.

Cada slot de equipamento mantém fluxo interno próprio para título, área de arte/ícone, nome ou estado e texto auxiliar. Slots de mãos reservados por arma de duas mãos exibem ícone de bloqueio, `Reservada` e `Arma de duas mãos`; a altura e o `overflow` dos slots impedem que qualquer uma dessas regiões ultrapasse as bordas, inclusive nos estados vazios e de iluminação.

## Evolução planejada

Esta seção registra a direção solicitada para os itens ainda não implementados:

- A abertura da ficha a partir da campanha deve ter menor tempo de espera e um estado de carregamento confiável enquanto os dados autorizados são obtidos.
- O botão `Salvar ficha` foi removido. Cada edição aguarda 800 ms sem nova alteração, serializa a ficha completa e indica estado de salvamento, sucesso e erro sem perder alterações silenciosamente. Salvamentos em voo são serializados e uma nova edição fica enfileirada para evitar respostas fora de ordem.
- A aba Habilidades deixa de tratar todo conteúdo como uma habilidade genérica. Truques, magias e demais grupos definidos para a ficha ficam separados; conteúdos padronizados são cadastrados em catálogo próprio e vinculados ao personagem, de modo análogo a modelos do Arsenal e instâncias do inventário.
- A aba Habilidades & magia usa cabeçalho compacto, busca, filtros contextuais e seções verticais recolhíveis que só aparecem quando possuem registros. Magias de nível 1 a 9 são agrupadas em ordem crescente e truques ficam separados; cada linha mostra ícone provisório, origem, ativação e efeito mecânico resumido, com preparação e usos no próprio fluxo. A exclusão sai da linha e fica disponível nas opções do detalhe, sempre com confirmação.
- O detalhe de uma habilidade, magia ou recurso abre em modal no padrão visual do Arsenal, exibindo somente propriedades preenchidas, efeito mecânico complementar sem duplicar a descrição, descrição completa, usos/recuperação e marcadores de concentração/ritual quando aplicáveis. Escape fecha os modais.
- Personagens conjuradores podem exibir um resumo compacto de conjuração alimentado por `CharacterResource`; cada espaço usa indicador circular fixo e contagem numérica disponível/máxima. Métricas de conjuração continuam limitadas aos dados atualmente homologados, sem criar um motor de conjuração ou regras universais.
- O cadastro pessoal mantém cabeçalho, conteúdo rolável e rodapé de ações fixos dentro do modal, com controles de seleção visualmente integrados e sem scrollbar branca destoante.
- O resumo de conjuração distribui estatísticas e espaços em áreas horizontais independentes; os indicadores usam dimensões fixas e os registros exibem concentração/ritual de forma discreta quando esses dados existem. A descrição resumida cresce com a largura disponível antes de truncar, enquanto preparação e opções permanecem alinhadas à direita.
- O formulário de habilidade só mostra usos, máximo e recuperação depois que `Possui usos limitados` é ativado; recursos continuam exibindo seu controle de reserva sem exigir ativação. Truques mantêm nível zero fixo e distinguem escalonamento por nível do personagem de escalonamento por espaço superior.
- A aba permite criar e editar registros pessoais no mesmo formulário e vincular definições globais pela Biblioteca. Definições globais não podem ser alteradas por uma ficha: sua remoção apenas desfaz o vínculo. O preparo pertence ao vínculo de cada personagem; truques não exibem nem persistem preparo ou ritual, e magias comuns exigem nível de 1 a 9.
- Os quadrados dos slots de mãos serão ampliados para manter ícone, conteúdo e o estado “Vazio” integralmente dentro das bordas em desktop e 390 px.
- A definição de peso dos itens permanece no Arsenal; a inspeção do personagem não oferece edição manual de peso.
- A PER-036 está em validação: o quadro de Equipamento foi compactado e a faixa superior passou a exibir CA, carga e o estado honesto da sintonização; a seleção de conjunto de armas é apenas visual até que regras de combate sejam revisadas.
- A aba Condição será evoluída na [PER-031](../../tasks/MODULE-PERSONAGEM.md#per-031) para reunir estatísticas de combate, vitalidade, perícias calculadas, condições, concentração, morte, inspiração, proficiências, defesas, dados de vida e descansos, usando somente D&D 5e de 2014 após validação das regras e do modelo de dados.
- A PER-031 está em validação: dano absorve PV temporários antes dos PV atuais; cura é limitada aos PV máximos; PV temporários substituem o valor anterior; dano durante concentração exibe um alerta para teste de Constituição, sem rolar ou aplicar resultado automaticamente; descansos alteram somente os recursos registrados no painel.
- A PER-032 está em validação: classe, antecedente, raça e nível fornecem defaults genéricos para proficiência, salvaguardas, dado de vida, proficiências fixas, idiomas e resistências, sem substituir overrides existentes ou escolhas dependentes do jogador. A composição superior mantém estatísticas, vitalidade e estado atual compactos; condições, inspiração e concentração são ações contextuais; os ajustes avançados ficam fora da visualização principal.
- A PER-033 está em validação: a Condição foi consolidada em quatro regiões, com ações de Vitalidade em popover, descansos dentro da Vitalidade, morte condicional a zero PV, Estado atual reunindo condições/inspiração/concentração/exaustão e painel lateral compacto para proficiências e defesas. As seções independentes duplicadas não participam mais da composição visual.
- A PER-034 está em validação: os cards independentes de Descansos, Inspiração, Concentração e Morte foram removidos estruturalmente; a quarta região mantém Perícias à esquerda e Proficiências/Defesas na coluna direita; inclusão de tags é contextual e o antecedente Criminoso não cria Kit de Disfarce automaticamente.
- A PER-035 foi concluída: a aba Condição usa cinco cards superiores unidos e centralizados, Vitalidade com ações separadas em Combate/Recuperação, Estado atual em quatro linhas verticais com stepper de Exaustão de 0 a 6 e estado Inativa no nível zero, seis salvaguardas com indicadores circulares padronizados, perícias em duas colunas ordenadas por locale `pt-BR` com indicadores/legenda, Proficiências na primeira linha inferior e Defesas em largura total na segunda linha, com categorias responsivas e estados vazios explícitos, sem cards duplicados no JSX.

## Estados

- **Inicial/carregando:** a rota apresenta imediatamente o loading arcano compartilhado, centralizado e sem nomes ou dados do personagem, enquanto valida sessão e acesso. O estado usa a estrela oficial, um círculo fino, um ponto orbital, uma barra indeterminada e o texto curto “Abrindo a ficha...”, sem expor etapas internas ou oferecer link durante o carregamento normal. A navegação da campanha solicita prefetch da ficha em produção.
- **Conteúdo disponível:** Identidade e Condição ficam utilizáveis após a consulta essencial. Equipamento, inventário, catálogo e Habilidades são carregados em limites de streaming próprios; se o usuário abrir uma dessas abas antes da conclusão, a própria aba mostra seu estado de preparação.
- **Vazio:** slots sem item exibem “Vazio”; mochila vazia orienta adicionar itens do Arsenal.
- **Erro e recuperação:** falha de uma ação de equipamento restaura o inventário local anterior e exibe aviso de erro. Uma falha da rota mostra uma mensagem sem afirmar alteração de dados, com ações para tentar novamente ou voltar à Biblioteca.
- **Ação em andamento/sucesso:** equipar/desequipar atualiza os slots imediatamente, fecha a inspeção, mostra o estado pendente e desabilita controles de equipamento. A confirmação de sucesso aparece quando o servidor conclui a gravação.
- **Salvamento automático:** mudanças exibem “Alterações pendentes”, depois “Salvando…” e “Ficha salva”. Falhas exibem alerta e “Tentar novamente”; a última ficha permanece enfileirada até nova tentativa. A autorização é refeita no servidor para cada gravação.
- **Feedback transitório:** “Ficha salva” aparece como confirmação por curto período e depois é ocultado; o estado salvo não reserva espaço permanente no cabeçalho.
- **Sem autorização:** sem sessão redireciona para `/entrar`; campanha ou personagem inexistente resulta em not-found; permissão insuficiente é negada no servidor.

## Interações e regras

- Os seis atributos aparecem em grade 3×2; cada card mostra somente a sigla centralizada, o valor editável e o modificador calculado com `floor((valor - 10) / 2)`. O nome completo fica disponível por tooltip e rótulo acessível, sem alterar o valor persistido nem o contrato do autosave.
- O retrato da Identidade usa uma área lateral ampliada no desktop, com imagem contida proporcionalmente, fundo integrado e ação circular discreta para importar; o nome da ação permanece disponível por acessibilidade e tooltip. Em 390 px o quadro reduz sua altura sem provocar rolagem horizontal.
- No desktop, o campo Nível permanece na primeira coluna da grade de Identidade, com rótulo diretamente acima do controle e largura proporcional ao valor numérico; em 390 px ele volta ao fluxo de uma coluna sem perder a validação.
- Formulário, retrato e atributos compartilham superfícies escuras em camadas sutis; bordas secundárias têm contraste reduzido e o dourado fica reservado para foco, ação e informação importante.
- As abas Identidade, Condição, Equipamento e Habilidades preservam a ordem e usam uma única linha dourada fina, fundo sutil e foco visível para comunicar o estado ativo; em telas estreitas podem rolar horizontalmente sem alargar a ficha.
- O Mestre altera os dados estruturais e salva a ficha.
- Ao equipar, o cliente faz atualização otimista; uma falha restaura o snapshot anterior.
- A ação no servidor valida sessão, permissão de gerenciamento, campanha, personagem, item e slot. Slots incompatíveis são liberados e o equipamento novo é persistido na mesma transação.
- A compatibilidade de equipamento é derivada de propriedades estruturadas do item (`slot` para equipamentos e armaduras; `grip` para armas), compartilhada entre drag-and-drop, modal, equipar diretamente e action do servidor. Consumíveis sem finalidade de equipamento permanecem na mochila.
- Itens ocupados podem ser inspecionados pelo próprio slot, usando o mesmo modal da mochila; a inspeção informa localização, estado, quantidade e peso somente quando esses dados existem.
- Armas configuradas com `grip: TWO_HANDS` ocupam a representação das duas mãos do mesmo conjunto e não aceitam mão secundária separada; `grip: VERSATILE` oferece as configurações de uma ou duas mãos permitidas.
- Ao desequipar, o servidor valida o mesmo escopo e limpa o slot. Nenhuma revalidação completa da rota é necessária para concluir essas duas ações.
- O estado final de equipamento é confirmado após recarregar a ficha. A confirmação depende da disponibilidade do banco remoto.

## Etapa 2 — identidade orientada pelo catálogo 2014

A criação e a edição usam `CharacterRuleSelectors`, componente compartilhado que consulta `/api/rules-catalog` com a sessão atual e filtra a edição 2014. Raça, classe, antecedente e tendência são enviados por identificadores do catálogo; os textos legados continuam sendo preservados como representação compatível. Opções de espécie e subclasses são carregadas por seus relacionamentos: opções `ANCESTRY` aparecem como ancestralidade, opções `SUBSPECIES` como sub-raça, e cada classe fornece seu rótulo de especialização e nível de desbloqueio. Alterações incompatíveis limpam as referências dependentes no cliente e são revalidadas no servidor por existência, vínculo e nível de aquisição. As escolhas selecionadas são registradas em `overrides.ruleChoices`, sem aplicação automática de benefícios.

Os campos da Identidade são organizados em Identificação, Origem racial, Classe e especialização e História e personalidade. O nível permanece junto ao nome; a escolha racial permanece ao lado da raça; a especialização permanece ao lado da classe; e a família de origem permanece junto de antecedente e tendência. O catálogo completo é carregado uma vez por resposta, com espécies, opções, classes, subclasses, antecedentes, tendências e escolhas em consultas paralelas. `lib/rules-catalog.ts` mantém esse resultado em cache compartilhado por uma hora, com tag `rules-catalog` para invalidação explícita; mudanças de raça/classe apenas derivam os registros já carregados, sem novas consultas.

Na edição, referências de espécie/opção e classe/subclasse recebidas do personagem são mantidas durante o carregamento do catálogo. A revalidação dependente só pode limpar uma escolha depois que o catálogo estiver disponível e a referência se mostrar incompatível, ou quando o usuário alterar explicitamente o campo principal. A composição visual reutiliza os mesmos grupos da criação; a coluna lateral de atributos mantém altura natural, três cards por linha e espaçamento independente da altura do formulário.

Quando uma ficha legada não possui referência de catálogo, o seletor inicia vazio e mantém o texto antigo até que o Mestre faça a regularização; nenhuma conversão destrutiva é executada automaticamente. Se o banco ainda não tiver as tabelas do catálogo, a tela mostra uma mensagem discreta com `Tentar novamente`, sem deslocar os campos nem perder o que foi preenchido. A migration do catálogo permanece uma dependência de infraestrutura e não é aplicada remotamente por esta entrega.

## Dados e autorização

- **Dados lidos/escritos:** a primeira resposta lê somente os campos essenciais do personagem e os usuários ativos vinculados à campanha. Raça, classe, antecedente e nível pertencem ao registro `Character`; tendência e família de origem pertencem a `overrides`. Valores antigos de arquétipo narrativo/futuro em `overrides` são preservados, mas não são mais exibidos nem regravados pelo formulário. O catálogo global 2014 possui referências opcionais (`speciesRuleId`, `speciesOptionId`, `classRuleId`, `subclassRuleId`, `backgroundRuleId`, `alignmentRuleId`), e o autosave valida e persiste os grupos aceitos pelo servidor, sem valores fixos no cliente. Habilidades, itens do personagem, modelos do Arsenal e imagem de corpo inteiro são lidos separadamente para suas abas.
- **Escopo de campanha/personagem:** consultas de item e personagem incluem campanha e personagem da rota.
- **Checagem no servidor:** `currentSession` e `requireCampaignAccess(..., "manage")` antes da persistência.
- **Arquivos/broadcasts envolvidos:** imagens são servidas por rota de asset privada e autorizada por campanha; a rota usa cache privado revalidável por `ETag` e só responde 304 após a autorização; esta tela não documenta broadcasts.
- **Dados que nunca podem ir ao cliente:** senha, hashes e segredos do Mestre.

## Requisitos de qualidade

- Acessibilidade e teclado: ações são controles de botão; avisos usam `status` ou `alert`.
- Responsividade: a Identidade mantém campos e retrato lado a lado no desktop, com bases alinhadas; em até 760 px, os blocos são empilhados e o retrato usa proporção horizontal sem deformar a imagem.
- Desempenho percebido/medido: o estado protegido aparece durante a espera. Em duas recargas de desenvolvimento com a rota compilada, Identidade ficou utilizável em 1,565–2,345 s; Equipamento completo ficou disponível em 1,949 s na medição conjunta. Em produção local, Identidade variou de 2,258–3,765 s e Equipamento de 2,556–4,077 s, evidenciando a variação do banco remoto. Consulte `docs/PERFORMANCE.md`.
- Testes e verificações: `npx tsc --noEmit`; `npm test`; `npm run prisma:validate`; `npm run build`; navegação, streaming das abas e largura de 390 px verificados no navegador. Testes de autorização entre campanhas e sigilo de assets continuam obrigatórios conforme `AGENTS.md`.

## Decisões pendentes e limitações

- Investigar a disponibilidade/latência do banco remoto; o streaming reduz o bloqueio da Identidade, mas não controla o tempo total das consultas remotas.
- Sincronizar no Figma o estado protegido de carregamento e os demais estados atuais da ficha após o inventário de paridade.
- Definir suporte de multiclasse para Dados de Vida; a primeira versão oferece as opções de dado para personagens de uma única classe.
- Definir debounce, indicador de estado, tratamento de conflito e recuperação de erro do salvamento automático.
- Definir a taxonomia de truques, magias, características de classe/espécie/antecedente, talentos e recursos, além da política para conteúdo homebrew.
- Validar, antes da implementação da PER-031, quais regras de D&D 5e de 2014 e quais fontes licenciadas/abertas estão disponíveis no projeto para vitalidade, condições, descansos, testes contra a morte e modificadores passivos.

## Histórico

| Data | Task | Mudança entregue |
|---|---|---|
| 2026-11-14 | PER-048 | Cadastro, edição e exclusão de registros pessoais, vínculo seguro da Biblioteca e validações de truques, magias e usos em validação. |
| 2026-11-12 | PER-021 | Feedback de autosave salvo tornado transitório, preservando pendência, gravação, erro e retry. |
| 2026-11-12 | PER-020 | Cards de atributos compactados, com nomes completos, valores destacados e modificadores em destaque, mantendo a grade 3×2. |
| 2026-11-12 | PER-019 | Retrato da Identidade ampliado no desktop, integrado ao fundo e com upload discreto, acessível e responsivo. |
| 2026-11-12 | PER-015 | Slots de mãos ampliados para manter ícone, conteúdo e o estado “Vazio” dentro das bordas em desktop e 390 px. |
| 2026-11-12 | PER-016 | Edição manual de peso removida da inspeção do personagem; o cálculo continua lendo o peso definido no Arsenal. |
| 2026-11-13 | PER-027 | Cabeçalho contextual e grade de atributos da ficha extraídos para componentes reutilizáveis, sem alterar o contrato de autosave. |
| 2026-11-13 | PER-028 | Campo Nível alinhado em um único container na primeira coluna, com largura numérica proporcional. |
| 2026-11-13 | PER-029 | Cards de atributos simplificados para sigla, valor e modificador, com nomes completos em rótulos e tooltip acessíveis. |
| 2026-11-13 | PER-030 | Indicador ativo das abas reduzido a uma linha dourada fina, sem relevo ou sombra extra. |
| 2026-11-13 | PER-031 | Reestruturação funcional planejada para a aba Condição, com regras de D&D 5e de 2014 e preservação de dados/autorização. |
| 2026-11-13 | PER-031 | Implementação da aba Condição em validação: cálculos, vitalidade, condições, defesas, proficiências, morte, concentração, inspiração e descansos. |
| 2026-11-12 | PER-017 | Identidade reorganizada em composição compacta, com cabeçalho contextual, atributos com modificadores e feedback de autosave não permanente. |
| 2026-10-16 | PER-005 | Conjuntos de mãos reorganizados, anéis e iluminação adicionados ao quadro, CA separada e vazios com símbolos contextuais. |
| 2026-11-16 | LOAD-004 | Loading da ficha substituído por composição arcana minimalista reutilizável, sem card, etapas, skeletons ou saída durante a espera normal. |
| 2026-11-10 | PER-010 | Ícones fornecidos pelo produto aplicados aos slots vazios de equipamento, preservando texto acessível e regras existentes. |
| 2026-10-16 | PER-004 | Condição estruturada com métricas, perícias, proficiências, inspiração, morte, bônus, deslocamento e opções de dado de vida. |
| 2026-10-16 | PER-003 | Retrato alinhado ao cartão de campos no desktop, sem deformação, com placeholder equivalente e composição horizontal responsiva. |
| 2026-10-16 | PER-002 | Estado protegido de carregamento e erro recuperável; dados essenciais primeiro; Equipamento e Habilidades com streaming próprio. |
| 2026-10-16 | PER-001 | Atualização otimista, fechamento do cartão, aviso de resultado e prefetch da ficha. |
| 2026-10-16 | Tasks de evolução da ficha | Direção de produto registrada; nenhuma implementação realizada. |
| 2026-11-12 | PER-018 | Contrato de vinculação da Identidade validado contra dados reais do Krev Zektra e coberto por teste de schema; nenhuma correção de dado foi necessária. |
### Automatização mecânica do catálogo 2014

A ficha deriva as métricas de Condição e o resumo de conjuração a partir das referências `Character` e dos relacionamentos do catálogo D&D 5e 2014. Valores operacionais persistidos em `overrides` têm precedência e não são reinicializados durante consultas, recargas ou mudanças de catálogo. Características concedidas por raça, opção racial, classe, subclasse e antecedente são apresentadas em uma região distinta das habilidades manuais, sem duplicação persistida. A criação inicializa espaços de magia somente quando a ficha é criada; fichas existentes preservam seus recursos e estados atuais. Escolhas obrigatórias, PV de níveis superiores sem valor persistido, listas de magias e equipamentos dependentes de escolha permanecem pendentes até que os registros correspondentes existam no catálogo e haja autorização do usuário.

O refinamento aplica proficiências estruturais na aba Condição a partir das características de classe/subclasse, mantém a CA derivada como fonte compartilhada entre Condição e Equipamento e coloca características utilizáveis na listagem principal de Habilidades, mantendo a origem apenas como informação secundária. Grupos de escolhas persistidos no catálogo representam os dois idiomas do Acólito e as duas perícias de classe do Clérigo; escolhas continuam pertencendo ao jogador/mestre e não são preenchidas automaticamente.

A listagem classifica características estruturais fora de Habilidades, enquanto características utilizáveis e magias concedidas são filtradas como Habilidades, Truques ou Magias. Entradas automáticas usam o mesmo padrão visual das entradas manuais e abrem um modal com origem, nível, ativação e propriedades mecânicas relevantes. A Arma de Sopro combina o registro da ancestralidade com os atributos e o nível do personagem; magias do Domínio da Vida são identificadas como sempre preparadas quando o catálogo as fornece.

Os cards da listagem permanecem compactos e não exibem descrições longas. O detalhamento converte durações de combate para rodadas na apresentação, traduz componentes e identificadores mecânicos para português, converte distâncias do catálogo sem alterar os valores internos e distingue círculo da magia de nível de aquisição.

Os cabeçalhos dos modais exibem somente a categoria e o nome da entrada. A edição da regra permanece disponível no catálogo e não é apresentada como texto adicional no cabeçalho.

Na aba Habilidades & magia, o cabeçalho mantém apenas a ação `+ Adicionar`. As categorias do controle segmentado são derivadas da coleção completa de registros da ficha, independentemente da pesquisa ou categoria selecionada; a listagem é a única parte filtrada. O controle permanece compacto e alinhado à pesquisa, e os grupos e entradas utilizam chevrons visuais para indicar expansão e abertura dos detalhes.

A automação de regras 2014 mantém atributos base separados dos atributos finais derivados do catálogo. Proficiências fixas são resolvidas por origem e identificador, escolhas persistidas não são preenchidas aleatoriamente e concessões duplicadas são consolidadas. O resumo de conjuração separa truques permitidos, preparadas selecionadas, limite normal, magias sempre preparadas e espaços persistidos.

A aba Identidade não exibe uma seção própria para escolhas de perícias, idiomas, ferramentas, truques ou magias. Essas decisões permanecem manuais nas funcionalidades existentes da ficha; somente concessões obrigatórias são derivadas automaticamente, e estados antigos não podem remover uma proficiência obrigatória.

Proficiências estruturais são derivadas tanto das características da classe quanto das características da subclasse. Elas são incorporadas às listas exibidas na Condição, enquanto características estruturais continuam fora da listagem de Habilidades.

A Condição reaplica a normalização quando a automação estrutural é disponibilizada, sem substituir o estado manual atual. Assim, concessões obrigatórias de subclasse permanecem visíveis mesmo quando a ficha já possuía uma lista persistida anterior.

Adições e remoções manuais realizadas pelos botões de tags também acionam o autosave depois que o estado da ficha foi atualizado, garantindo que as proficiências manuais sobrevivam à recarga sem serem confundidas com concessões automáticas.

### Etapa 3 — Motor de conjuração

A aba Habilidades & magia preserva o resumo aprovado e passa a carregar seu estado de conjuração do servidor. O Mestre pode alternar círculos de espaços, abrir `Conjurar` em truques e magias, selecionar espaço superior, confirmar ritual e encerrar concentração. A ficha renderiza a concentração ativa de forma discreta e mantém os valores após recarga.

O descanso longo é confirmado em um popover da Vitalidade e persiste em uma transação autorizada. Ele recupera espaços de magia e recursos configurados para descanso longo, restaura PV até o máximo quando esse campo existe, recupera metade dos dados de vida disponíveis (mínimo um), reduz uma exaustão, zera testes contra a morte e encerra a concentração ativa. A ausência de PV máximos não bloqueia a recuperação dos demais recursos; a interface informa que esse benefício específico permanece pendente de cadastro. O botão fica desabilitado durante a operação e o sucesso só é exibido após a persistência.

`character_concentrations` é a fonte única do estado ativo de concentração. A aba Condição e a aba Habilidades leem e atualizam essa mesma fonte; o autosave de `overrides` não persiste uma cópia concorrente. Descanso longo, encerramento manual e substituição por conjuração propagam a atualização para as duas abas.

Características automáticas utilizáveis, como Arma de Sopro, recebem um recurso persistido derivado do catálogo na primeira utilização, sem criar um contador duplicado na característica. O recurso é decrementado somente após confirmação autorizada e recuperado pelo `recoveryRule` durante os descansos existentes. Características passivas permanecem sem ação.

Reservas de espaços são únicas por personagem e tipo de espaço: uma reserva convencional de cada círculo não pode ser duplicada, enquanto reservas de Magia de Pacto permanecem independentes. A inicialização de fichas novas e antigas é idempotente, preserva o menor estado consumido ao consolidar duplicatas e nunca restaura usos por recálculo.

Magias automáticas concedidas pelo catálogo, inclusive as marcadas como sempre preparadas, usam o mesmo fluxo de seleção de espaço, ritual, concentração, idempotência e histórico das magias vinculadas manualmente. O círculo original permanece imutável. Quando a entrada fornece escalonamento estruturado, o modal calcula o efeito do espaço selecionado; texto livre não é interpretado como regra e, sem escalonamento cadastrado, a interface informa que não há efeito adicional.
