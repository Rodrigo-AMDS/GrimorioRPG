# Catálogo de habilidades, magias e recursos

> Estado: em validação
> Última atualização: 2026-11-14
> Itens relacionados: [PER-008 — Catálogo de habilidades, magias e recursos](../../tasks/MODULE-PERSONAGEM.md#per-008) e [PER-048 — Cadastro, edição e integridade](../../tasks/MODULE-PERSONAGEM.md#per-048)

## Identificação

- **Rota:** `/campanhas/[id]/mestre/habilidades` e aba Habilidades da ficha `/campanhas/[id]/mestre/personagens/[characterId]`.
- **Papel autorizado:** Mestre com permissão de gerenciamento da campanha.
- **Objetivo:** oferecer, dentro da ficha, uma área pessoal e visualmente organizada para registrar habilidades, truques, magias e recursos de um único aventureiro.
- **Fonte de design:** a tela atual e esta especificação são a referência de produto; não depende de Figma.
- **Requisitos relacionados:** `docs/PRODUCT_SPEC.md`, [Ficha do aventureiro](character-sheet.md) e `spec/system/security-and-data.md`.

## Estrutura e conteúdo

Na rota Mestre `/campanhas/[id]/mestre/habilidades`, a Biblioteca da campanha apresenta um único cabeçalho `Habilidades`, com a descrição `Biblioteca de magias, talentos e habilidades da campanha.`, contagem e criação em duas áreas horizontais, seguido de uma divisória discreta e uma barra única de pesquisa, filtros por tipo/nível, ordenação e alternância entre cards e lista. Pesquisa, selects e alternância compartilham altura e acabamento; em telas menores a pesquisa ocupa a primeira linha e os demais controles se reorganizam sem sobreposição. A grade usa três colunas em telas grandes, linhas uniformes, ações no canto superior e cartões com altura controlada; cada cartão separa descrição e área mecânica inferior, exibindo somente propriedades presentes e limitando a descrição a três linhas sem quebra inadequada. A lista usa CSS Grid com quatro colunas compartilhadas — habilidade, categoria/nível, detalhes e ações —, altura adaptável, separadores discretos, truncamento elegante e ações alinhadas à direita; em telas menores as colunas se reorganizam verticalmente. Cada definição abre detalhe com propriedades, origem, regras mecânicas e contagem de fichas vinculadas; edição é estrutural e exclusão só é permitida quando não há vínculos. Entradas pessoais legadas da mesma campanha continuam visíveis como registros preservados, sem expor essa classificação técnica nos cartões.

O modal de criação e edição organiza o cadastro em Identificação, Propriedades e funcionamento, Descrição e efeitos e Requisitos e limitações. O tipo controla os campos exibidos: habilidades e recursos não mostram campos exclusivos de magia; magias oferecem nível 0–9, escola, tempo, alcance, duração, componentes V/S/M, material, concentração, ritual, classes, teste e escalonamento. Habilidades e recursos oferecem ativação, usos, recuperação, condições e requisitos. O cabeçalho e o rodapé permanecem fixos, enquanto o conteúdo central rola dentro da viewport. Campos estruturados de magia e requisitos são persistidos em `FeatureCatalogEntry.rules` como chaves compatíveis com registros legados; edição carrega esses valores e uma troca de tipo confirma antes de ocultar campos específicos, sem apagá-los silenciosamente.

Na aba Habilidades, a ficha apresenta um cabeçalho pessoal, resumo de registros, busca local e quatro grupos: Habilidades, Truques, Magias e Recursos. `Adicionar` abre um formulário que cria ou reutiliza uma definição global e vincula a ficha; `Biblioteca` abre um seletor de definições globais da campanha. O vínculo da Biblioteca pertence apenas ao personagem aberto; a definição global não é editada nem excluída nesse fluxo.

A taxonomia persistida possui ABILITY, SPELL e RESOURCE; no formulário, `Truque` é uma magia de nível 0, sem seletor de nível, ritual ou preparação. Magias comuns exigem nível de 1 a 9, escola selecionável, tempo de conjuração e podem registrar alcance, duração, teste/salvaguarda, concentração, ritual, preparo e escalonamento. Componentes de conjuração usam V/S/M estruturados; ao selecionar Material, o formulário revela descrição, custo opcional e consumo. Esses valores são persistidos no JSON `rules`, que preserva também a string de componentes para registros legados. Habilidades e recursos aceitam usos atuais/máximos e recuperação; recursos não exigem ativação. A fonte registra a origem. O preparo é estado individual de `CharacterFeatureAssignment`, não atributo da definição compartilhada.

## Estados planejados

- **Inicial/carregando:** aguarda autorização e catálogo da campanha.
- **Conteúdo disponível:** permite buscar registros vinculados, alternar o preparo de cada magia elegível e abrir detalhe. O detalhe oferece edição somente para registros pessoais e remoção com confirmação.
- **Criação e edição:** o formulário do catálogo Mestre mantém os campos inseridos diante de falha e adapta os dados estruturais ao tipo escolhido. O formulário da ficha cria ou reutiliza a definição global e não edita uma definição compartilhada. Truques fixam nível 0; magias comuns liberam nível e preparo. Nomes e descrições são obrigatórios; usos atuais não podem exceder usos máximos.
- **Biblioteca:** carrega somente definições globais autorizadas da campanha, permite vincular uma entrada e confirma antes de desvinculá-la. Desvincular não altera a definição compartilhada.
- **Vazio:** explica como criar o primeiro registro pessoal.
- **Erro e recuperação:** mantém os dados do formulário quando a gravação falhar e informa o erro.
- **Sem autorização:** não envia nem exibe o catálogo a usuários sem acesso à campanha.

## Interações e regras

- Somente o Mestre cria, edita registros pessoais, altera uso/preparo ou remove vínculos estruturais.
- A criação pela ficha procura uma definição global com a mesma campanha, categoria e nome (comparação sem distinção de maiúsculas) e a reutiliza; se não existir, cria a definição global e o vínculo na mesma transação. O estado de preparo/usos permanece no vínculo. Entradas pessoais legadas continuam editáveis somente pelo personagem proprietário.
- Remover uma entrada pessoal exclui a definição e seus vínculos em cascata; remover uma entrada da Biblioteca somente exclui o vínculo da ficha.
- A ficha apresenta cada vínculo no grupo correto, sem transformar automaticamente qualquer registro em “habilidade”.
- A existência de modelos não elimina conteúdo excepcional/homebrew; a fonte informada pelo Mestre documenta a origem, sem concessão automática de bônus mecânico.

## Dados e autorização

- **Dados lidos/escritos:** entradas pessoais e globais vinculadas em `feature_catalog_entries` e `character_feature_assignments`; `ownerCharacterId` impede que uma entrada pessoal seja retornada para outra ficha. O catálogo Mestre e a Biblioteca filtram `ownerCharacterId: null`; a API de vínculo recusa entradas pessoais. `CharacterFeature` legado é preservado, mas não exibido.
- **Escopo de campanha/personagem:** cada leitura, criação, atualização e exclusão filtra simultaneamente campanha, personagem e, para entradas pessoais, `ownerCharacterId`.
- **Checagem no servidor:** sessão e permissão de gerenciamento antes de toda leitura estrutural ou escrita.
- **Arquivos/broadcasts envolvidos:** a definir; nenhum segredo do Mestre pode ser enviado ao jogador.
- **Dados que nunca podem ir ao cliente:** senha, hashes, segredos do Mestre e registros de campanhas diferentes.

## Requisitos de qualidade

- Acessibilidade e teclado: filtros, formulários e vínculos operáveis por teclado, com rótulos e mensagens de erro.
- Responsividade: desktop-first, com fluxo utilizável em telas menores.
- Desempenho percebido/medido: pesquisar e filtrar sem recarregar o catálogo inteiro a cada interação.
- Testes e verificações: validação de truques e limites de usos, autorização cruzada entre campanhas, impedimento de criar/alterar/excluir entrada de outra ficha e build tipado.

## Decisões pendentes e limitações

- Consumo/restauração operacional de usos, editor em lote, limite mecânico de magias preparadas e fluxo de aprovação de homebrew ficam para incrementos posteriores.

## Motor de conjuração — Etapa 3

O resumo de conjuração lê o personagem aberto e exibe atributo, modificador, CD (8 + proficiência + modificador), ataque mágico, limite de preparadas quando calculável e espaços persistidos. Círculos são interativos apenas para o Mestre: cada nível é ajustado individualmente e espaços `SPELL_SLOT_n` permanecem distintos de `SPELL_PACT_SLOT_n`.

Cada truque possui a ação `Conjurar` sem consumo de espaço. Magias de nível 1–9 abrem uma confirmação que só lista espaços disponíveis compatíveis; a confirmação revalida o vínculo, preparo quando aplicável, espaço e autorização no servidor. Rituais válidos exibem a alternativa sem consumo e com `+10 minutos`; a magia mantém seu nível original e o nível do espaço usado é registrado separadamente.

Abrir, cancelar ou fechar o modal não executa validação mutável nem conjuração. Erros de carregamento da aba ficam separados das mensagens transitórias da operação; o modal só mostra erro após uma tentativa de confirmação, com texto específico quando o servidor identifica a causa.

A ficha mantém uma concentração ativa por personagem. Uma magia de concentração pede confirmação explícita para substituir a anterior; cancelar não altera espaços nem concentração. A concentração pode ser encerrada manualmente. Cada operação confirmada recebe uma chave idempotente e um registro persistente de auditoria.

Características automáticas com usos limitados exibem `atuais/máximo` e a ação `Utilizar`; a criação tardia do recurso operacional usa o identificador da característica e permanece isolada por personagem. A recuperação usa a regra catalogada e não altera magias conhecidas, preparadas ou sempre preparadas.

O detalhe de conjuração mostra o efeito resolvido no espaço escolhido quando o catálogo fornece uma regra estruturada de dados, alvos ou quantidade. Truques não apresentam seleção de espaço nem consomem slots; magias sem escalonamento continuam válidas em espaços superiores, com aviso discreto.

O resumo apresenta truques como quantidade selecionada sobre a permitida, por exemplo `0/3`, sem selecionar truques automaticamente. A seleção de espaço usa a mesma reserva persistida exibida na ficha; após confirmação, o estado exibido é recarregado do backend e falhas não deixam consumo ou histórico parcial.

O modelo atual infere classes preparadoras (Mago, Clérigo, Druida e Paladino) e conhecedoras (Bardo, Feiticeiro, Bruxo e Patrulheiro) pelo nome da classe. Progressão completa, multiclasse, descanso, componentes do inventário e testes de concentração por dano permanecem fora desta etapa.

## Histórico

| Data | Task | Mudança entregue |
|---|---|---|
| 2026-10-16 | PER-008 | Direção inicial registrada; implementação pendente. |
| 2026-10-23 | PER-008 | Catálogo e vínculos genéricos implementados em validação. |
| 2026-10-26 | PER-008 | Ficha redesenhada como área pessoal; criação em modal para habilidade, truque, magia e recurso; persistência exclusiva por personagem. |
| 2026-11-14 | PER-048 | Criação, edição e exclusão de registros pessoais; vínculo/desvínculo seguro da Biblioteca; validação de nível, preparo e usos; preparação persistida por vínculo. |
| 2026-11-14 | PER-049 | Formulários corrigidos com espaçamento isolado, seletor temático, tempo de conjuração, escolas, recursos reorganizados e componentes V/S/M persistidos em `rules`. |
| 2026-11-21 | PER-078 | Catálogo Mestre redesenhado, definições globais deduplicadas e Biblioteca da ficha vinculando por associação persistente. |
| 2026-11-21 | PER-079 | Auditoria da Chama Sagrada confirmou definições distintas; seis magias foram preservadas e os controles/cartões receberam refinamento visual. |
