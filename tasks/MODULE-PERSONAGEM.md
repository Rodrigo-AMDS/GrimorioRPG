# Módulo — Personagem

> Ficha do aventureiro, identidade, condição, equipamento, habilidades e persistência. Specs principais: [ficha](../spec/screens/character-sheet.md), [catálogo de habilidades](../spec/screens/character-feature-catalog.md) e [segurança](../spec/system/security-and-data.md).

## Resumo

- Planejadas: 1
- Em andamento: 0
- Em validação: 20
- Concluídas: 34
- Canceladas: 1

<a id="per-083"></a>

## [ ] PER-083 — Refatorar cadastro de habilidades, magias e recursos

- **Status:** Em validação
- **Origem:** refatoração solicitada para o modal de criação e edição do catálogo de Habilidades.
- **Specs afetadas:** [Catálogo de habilidades](../spec/screens/character-feature-catalog.md).
- **Objetivo:** tornar o formulário dinâmico por tipo, estruturar propriedades de magias e recursos e manter persistência compatível com os vínculos existentes.
- **Critérios de aceite:** campos exclusivos aparecem somente no tipo correspondente; componentes, nível, escola, recuperação, classes e requisitos usam controles adequados; modal tem cabeçalho/rodapé fixos e área central rolável; criação e edição carregam e persistem os campos sem apagar dados silenciosamente nem duplicar definições.
- **Revisão lógica:** o modal continua usando as rotas autenticadas existentes, mantendo `campaignId`, `entryId`, deduplicação por campanha/tipo/nome e vínculos no servidor. Os campos estruturados são normalizados no cliente e persistidos no JSON `rules`; edição copia os valores existentes, troca de tipo confirma antes de ocultar dados específicos e falhas mantêm o modal aberto com o erro. Não houve alteração de schema, migração ou relação de personagens.
- **Verificações:** `npx tsc --noEmit` passou; `npm test` passou com 19 arquivos e 66 testes; `npm run build` passou com compilação TypeScript e geração das 15 páginas; `git diff --check` passou. No navegador integrado autenticado, o modal foi conferido com Habilidade, Magia e Recurso: seções dinâmicas, nível 0–9, escolas, componentes V/S/M, material, concentração, ritual, classes, usos/recuperação, requisitos, descrição e rodapé fixo ficaram acessíveis em viewport estreita; a edição carregou a definição existente e os efeitos persistidos. `npm run lint` continua bloqueado pela ausência pré-existente de `eslint.config.js` exigido pelo ESLint 9.
- **Validação do usuário:** pendente.
- **Commit:** a definir após aceite.

<a id="per-082"></a>

## [ ] PER-082 — Refinar grade e lista do catálogo de habilidades

- **Status:** Em validação
- **Origem:** refinamento visual solicitado para as duas visualizações do catálogo.
- **Specs afetadas:** [Catálogo de habilidades](../spec/screens/character-feature-catalog.md).
- **Objetivo:** manter o cabeçalho, filtros e identidade aprovados, compactando a lista e estabilizando a grade.
- **Implementação:** a grade mantém três colunas grandes e recebeu linhas uniformes, espaçamento e ações no canto superior. A lista usa CSS Grid com quatro colunas compartilhadas — habilidade, categoria/nível, detalhes e ações —, separadores discretos, truncamento e adaptação responsiva.
- **Revisão lógica:** apenas CSS foi alterado nesta entrega; dados, consultas, busca, filtros, ordenação, vínculos e ações existentes permanecem inalterados.
- **Verificações:** `npm test` passou com 19 arquivos e 66 testes; `npm run build` passou com compilação TypeScript e geração das 15 páginas; `git diff --check` não apontou erros. A inspeção autenticada no navegador integrado confirmou 7 definições, grade em três colunas no desktop já validado, lista compacta em viewport estreita com as colunas Habilidade/Categoria-Nível/Detalhes/Ações, separadores, truncamento e ações à direita. `npm run lint` permanece bloqueado pela ausência pré-existente de `eslint.config.js` exigido pelo ESLint 9.
- **Validação do usuário:** pendente.
- **Commit:** a definir após aceite.

<a id="per-081"></a>

## [ ] PER-081 — Alinhar cabeçalho e filtros de Habilidades ao Arsenal

- **Status:** Em validação
- **Origem:** ajuste de layout solicitado para a parte superior do catálogo.
- **Specs afetadas:** [Catálogo de habilidades](../spec/screens/character-feature-catalog.md).
- **Objetivo:** manter os cartões e dados aprovados e padronizar cabeçalho, divisória e barra de filtros com o Arsenal.
- **Implementação:** cabeçalho recebeu duas áreas horizontais, divisória discreta, contador dinâmico e ação principal alinhada. A barra passou a ter contêiner único, altura uniforme de 46 px para pesquisa, selects e alternância, prioridade responsiva para a pesquisa e reorganização sem overflow.
- **Revisão lógica:** alteração somente visual; regras de pesquisa, filtros, ordenação, dados, vínculos e componentes dos cartões não foram modificados.
- **Verificações:** registrar comandos e resultados finais após a execução; conferir desktop e viewport estreita no navegador integrado.
- **Validação do usuário:** pendente.
- **Commit:** a definir após aceite.

<a id="per-080"></a>

## [ ] PER-080 — Refinamento final dos cartões do catálogo de habilidades

- **Status:** Em validação
- **Origem:** ajuste visual e auditoria solicitado após a aprovação da base do catálogo.
- **Specs afetadas:** [Catálogo de habilidades](../spec/screens/character-feature-catalog.md).
- **Objetivo:** preservar a base visual aprovada e organizar a área mecânica dos cartões sem alterar registros ou vínculos.
- **Implementação:** a auditoria autenticada confirmou 7 definições existentes e os vínculos preservados; as duas Chamas Sagradas continuam distintas por categoria e regras, sem consolidação. Os cartões mantêm três colunas na grade, recebem altura uniforme por linha, descrição limitada a três linhas com quebra natural, área inferior separada para propriedades disponíveis e ações posicionadas no canto superior da área do cartão.
- **Revisão lógica:** nenhuma escrita de banco, exclusão, mesclagem ou alteração de personagem foi feita. A pesquisa, filtros, contagem, IDs e relações permaneceram inalterados.
- **Verificações:** auditoria autenticada confirmou 7 definições e 7 vínculos, preservando as duas Chamas Sagradas distintas e as seis magias. `npx tsc --noEmit` passou; `npm test -- --run` passou (19 arquivos, 66 testes); `npm run prisma:validate` passou; `git diff --check` passou. No navegador integrado, grade com três colunas, altura/alinhamento dos cartões, descrição limitada, área mecânica inferior, menu de ações, pesquisa e filtros foram conferidos sem alteração de dados.
- **Validação do usuário:** pendente.
- **Commit:** a definir após aceite.

<a id="per-079"></a>

## [ ] PER-079 — Refinar catálogo e auditar duplicidade de habilidades

- **Status:** Em validação
- **Origem:** refinamento final solicitado após a recuperação dos registros legados.
- **Specs afetadas:** [Catálogo de habilidades](../spec/screens/character-feature-catalog.md).
- **Objetivo:** confirmar a origem das duas Chamas Sagradas sem consolidar registros incompatíveis e finalizar a barra de ferramentas e os cartões do catálogo.
- **Implementação:** a auditoria comparou IDs, campanha, categoria, nível, origem, regras, escola, alcance, duração e vínculos. A Chama Sagrada global é `ABILITY`, sem regra mecânica e criada em 21/11; a outra é `SPELL` de nível 0, origem Clérigo, escola Evocação, regras de dano radiante e vínculo legado à ficha Blanca. Não são duplicatas mecânicas; ambas foram preservadas. A pesquisa recebeu altura e alinhamento iguais aos filtros; os cartões deixaram de exibir rótulos técnicos de legado/global e passaram a priorizar propriedades reais; a lista ganhou cabeçalho e colunas visuais, mantendo a grade responsiva.
- **Revisão lógica:** nenhum registro foi excluído ou consolidado; os seis registros de magia continuam com seus IDs e vínculos. A sétima definição é uma habilidade global distinta da magia legada. Não houve alteração de API, banco, relações, outras telas ou mecânicas.
- **Verificações:** auditoria autenticada pela API confirmou 7 definições: 6 magias pessoais com vínculos preservados e 1 habilidade global distinta; comparação de categoria, nível, escola, regras, origem, alcance, duração e IDs não justificou consolidação. `npx tsc --noEmit` passou; `npm test -- --run` passou (19 arquivos, 66 testes); `npm run prisma:validate` passou; `git diff --check` passou. No navegador integrado, a pesquisa ficou alinhada aos filtros, a grade e a lista foram conferidas, os cartões exibiram somente propriedades reais e os rótulos técnicos não apareceram na visualização principal.
- **Validação do usuário:** pendente.
- **Commit:** a definir após aceite.

<a id="per-078"></a>

## [ ] PER-078 — Centralizar catálogo de habilidades e integração com fichas

- **Status:** Em validação
- **Origem:** auditoria solicitada para a biblioteca de habilidades da campanha e sua associação com personagens.
- **Specs afetadas:** [Catálogo de habilidades](../spec/screens/character-feature-catalog.md), [Ficha do aventureiro](../spec/screens/character-sheet.md).
- **Objetivo:** manter definições estruturais em um catálogo global por campanha, separadas do estado individual de cada vínculo, e permitir reutilização segura por várias fichas.
- **Critérios de aceite:** criação feita pela ficha reutiliza ou cria uma única definição global; Biblioteca permite vincular/desvincular sem apagar a definição; edição estrutural fica no catálogo Mestre; catálogo filtra a campanha e impede exclusão enquanto houver vínculos; filtros, cards, detalhe, criação/edição e layout responsivo funcionam sem overflow; estados individuais de preparo/usos permanecem no vínculo.
- **Implementação:** a rota do catálogo opera por definições globais, deduplicadas por campanha/categoria/nome sem distinção de maiúsculas, com PATCH e exclusão protegida por vínculos. A criação pela ficha reutiliza a definição global dentro de uma transação e faz upsert do vínculo; a nova Biblioteca da ficha vincula somente entradas globais autorizadas. O catálogo Mestre recebeu tela de cards/lista, filtros, detalhe, formulário e contagem de fichas vinculadas. A consulta Mestre foi corrigida para incluir também registros pessoais legados da própria campanha, identificados no detalhe como preservados e não editáveis nessa tela.
- **Revisão lógica:** a auditoria autenticada da campanha encontrou 7 definições: 1 global e 6 pessoais legadas, todas com vínculo; nenhum registro havia sido excluído. A causa da regressão era o filtro `ownerCharacterId: null` na consulta da tela, não uma migração ou perda de dados. A tela agora retorna os 7 registros sem converter IDs, duplicar definições ou alterar relações; apenas definições globais podem ser criadas/editadas/excluídas no catálogo. Autorização continua validada por campanha, personagem e catálogo; vínculos não duplicam entradas nem removem o item global; edição estrutural não altera estados individuais. Não houve DDL, migração ou alteração de mecânicas.
- **Verificações:** auditoria pela API autenticada `GET /api/feature-catalog?campaignId=…&scope=all` retornou 7 registros: 1 global e 6 pessoais legados, todos vinculados; a tela Mestre passou a exibir a contagem completa. `npx tsc --noEmit` passou; `npm test -- --run` passou (19 arquivos, 66 testes); `npm run prisma:validate` passou; `git diff --check` passou. No navegador integrado, com `teste`/`teste`, foram conferidos cabeçalho único, busca, filtros, cards/lista, detalhe, vínculo e recarga. Não foram executadas migrações, DDL, `db push`, reset ou banco remoto.
- **Fluxo para validação:** abrir `/campanhas/[id]/mestre/habilidades`; testar busca, filtros, lista, detalhe e formulário; abrir uma ficha, vincular uma entrada da Biblioteca, desvincular e recarregar; repetir em outra ficha; tentar editar a definição no catálogo; confirmar que exclusão vinculada é bloqueada e que outras campanhas não aparecem.
- **Validação do usuário:** pendente.
- **Commit:** a definir após aceite.

<a id="per-077"></a>

## [x] PER-077 — Corrigir gerenciamento de itens empilháveis e consumíveis

- **Status:** Concluída
- **Origem:** correção solicitada para itens empilháveis, incluindo a refatoração visual anterior do modal de consumíveis.
- **Specs afetadas:** [Ficha do aventureiro](../spec/screens/character-sheet.md).
- **Objetivo:** compartilhar o gerenciamento de estoque entre consumíveis e itens empilháveis, preservando a separação entre descartar unidades e remover o registro do inventário.
- **Escopo:** controle segmentado Consumir/Usar/Adicionar/Descartar, seletor de quantidade compartilhado, ação única para a operação ativa, destaque do estoque, confirmação de descarte e remoção completa, layout responsivo com rolagem interna.
- **Critérios de aceite:** somente uma operação aparece ativa; consumíveis exibem `Consumir` e empilháveis não consumíveis exibem `Usar`; a quantidade e o botão mudam conforme a operação; nenhuma ação ultrapassa o modal; o item continua no inventário ao ajustar unidades; remoção completa permanece separada e confirmada; equipamentos comuns não exibem o gerenciamento de estoque.
- **Implementação:** `isQuantityManagedItem` reconhece consumíveis, munições e itens com `STACKABLE`; `assignFromArsenal` incrementa a instância existente e preserva a quantidade enviada. Usar, adicionar, descartar e ajuste validam o mesmo tipo gerenciável. O modal usa a seção `Estoque do personagem` com tabs exclusivas, um único stepper e um único botão contextual. A remoção integral foi deslocada para uma área secundária; o fechamento duplicado foi removido. A quantidade continua pertencendo à instância do inventário.
- **Revisão lógica:** a compatibilidade continua derivada do template, sem alterar o Arsenal. Operações usam ações autorizadas e atualização otimista com rollback; usar/descartar respeitam o saldo, adicionar incrementa a pilha existente e a remoção integral mantém confirmação. O modal limita altura à viewport, usa overflow interno e reorganiza o estoque abaixo de 760 px.
- **Verificações:** `npm test -- --run` (19 arquivos, 66 testes) passou; `npx tsc --noEmit` passou; `npm run prisma:validate` e `npm run build` passaram anteriormente; `git diff --check` passou com apenas avisos preexistentes de conversão LF/CRLF. No navegador integrado autenticado, a Peça de Ouro passou de 1 para 15, usar 5 deixou 10, adicionar 20 totalizou 30 e o peso foi atualizado; o modal exibiu `Usar / Adicionar / Descartar` com um único controle. A Vareta continuou usando `Consumir`; Cota de Malha, Amuleto e Maça permaneceram funcionais.
- **Fluxo para validação:** abrir a Vareta de Incenso com 1, 7 e 100 unidades; alternar as três operações; conferir descrição longa, imagem proporcional, ausência de overflow e um único Fechar; executar uma sequência de quantidade, recarregar e verificar persistência; confirmar que itens não consumíveis e a Maça não exibem regressão.
- **Validação do usuário:** aceita em 21/11/2026.
- **Commit:** será registrado no commit local desta entrega.

<a id="per-074"></a>

## [ ] PER-074 — Corrigir equipamento de armaduras corporais

- **Status:** Em validação
- **Origem:** correção solicitada para a Cota de Malha não aparecer no slot Armadura.
- **Specs afetadas:** [Ficha do aventureiro](../spec/screens/character-sheet.md) e [Segurança e dados](../spec/system/security-and-data.md).
- **Objetivo:** reconhecer armaduras cadastradas pela categoria universal `ARMOR` como equipamento corporal, mantendo a instância no inventário e persistindo equipar, substituir, desequipar e recarregar.
- **Escopo:** compatibilidade compartilhada entre modal, arraste e action do servidor; conflito único do slot `CHEST`; confirmação de substituição; testes de regra; preservação dos conjuntos de armas, escudos e demais slots.
- **Não inclui:** uma fórmula parcial de CA por equipamento. O cálculo automático deve ser implementado em uma dependência própria quando sua especificação e modificadores estiverem definidos.
- **Critérios de aceite:** Cota de Malha oferece ação clara `Equipar`; ocupa `ARMADURA` com imagem/nome, muda para `Equipado`, permanece após recarga, volta à mochila ao desequipar e substitui outra armadura corporal com confirmação; requisito de Força não bloqueia o fluxo; Maça e conjuntos de armas continuam funcionando.
- **Causa raiz:** `itemEquipmentSlots()` considerava apenas `effectsConfig.slot`, enquanto a Cota de Malha persistia a categoria universal `ARMOR` e os dados aninhados de armadura. O modal conseguia exibir CA 16, tipo, Força, furtividade e peso, mas não derivava nenhum destino para `CHEST`; por isso nenhuma ação de equipamento era renderizada.
- **Implementação:** `ARMOR` universal agora deriva `CHEST`, `SHIELD` continua derivando mãos secundárias, a mesma compatibilidade é usada no modal, arraste e action protegida do servidor, e o rótulo passou a ser `Equipar armadura`. A transação existente continua limpando somente conflitos do slot e atualizando a mesma instância; requisito de Força não é bloqueio. A spec registra a dependência pendente do cálculo integral de CA.
- **Revisão lógica:** sessão, acesso `manage`, campanha, personagem, instância e compatibilidade continuam validados no servidor; equipar não remove nem duplica a instância; substituição limpa somente `CHEST` e preserva o item anterior na mochila; desequipar limpa `equipped/equippedSlot`; a atualização otimista fecha a inspeção e restaura snapshot em erro; a recarga lê o estado persistido. A CA atual permanece override/automação-base e não soma 16 improvisadamente.
- **Verificações:** `npm test -- --run` (17 arquivos, 54 testes) passou; `npx tsc --noEmit` passou; `npm run prisma:validate` passou; `npm run build` passou; `git diff --check` passou com avisos preexistentes LF/CRLF. No navegador integrado, login já autenticado da conta de teste reproduziu a Cota de Malha no inventário, exibiu `Equipar armadura`, equipou com confirmação do servidor, mostrou `ARMADURA Cota de Malha` e `Equipado`, recarregou mantendo o slot e desequipou retornando `Disponível`; a Maça permaneceu na mão principal do Conjunto 1. A substituição foi coberta pelo teste de estado/conflito e pela confirmação já existente no fluxo, mas não foi executada com uma segunda instância no banco para evitar criar e depois excluir dado de teste durante a homologação.
- **Fluxo para validação:** na ficha Blanca, abrir Equipamento, selecionar Cota de Malha, equipar, conferir slot/estado/imagem/nome, recarregar, desequipar, adicionar uma segunda armadura apenas para testar a confirmação de substituição e confirmar que a Maça permanece no conjunto ativo; conferir também que a CA não muda para 16 sem o motor de cálculo completo.
- **Commit:** a definir após aceite.

<a id="per-075"></a>

## [ ] PER-075 — Derivar CA pelo equipamento e remover itens do inventário

- **Status:** Em validação
- **Origem:** correção consolidada sobre CA da Cota de Malha e administração do inventário.
- **Specs afetadas:** [Ficha do aventureiro](../spec/screens/character-sheet.md) e [Segurança e dados](../spec/system/security-and-data.md).
- **Objetivo:** calcular a CA a partir dos equipamentos realmente equipados e permitir remoção inteira ou parcial de instâncias do personagem, sem alterar o Arsenal.
- **Escopo:** fórmula D&D 5e 2014 para sem armadura/armadura leve/média/pesada/escudo; atualização imediata e após recarga; confirmação e remoção parcial/total; desequipamento implícito e peso; preservação de autorização e instância.
- **Não inclui:** defesa sem armadura ou bônus mágicos não estruturados sem fonte persistida aprovada; não substituir overrides legítimos por uma fórmula arbitrária.
- **Critérios de aceite:** Cota de Malha exibe CA 16 ao equipar e retorna à fórmula sem armadura ao desequipar; substituição e recarga permanecem consistentes; Mestre remove itens equipados/disponíveis e quantidades parciais; Arsenal permanece intacto; não há duplicação.
- **Verificações:** `npm test -- --run` (18 arquivos, 61 testes) passou; `npx tsc --noEmit` passou; `npm run prisma:validate` passou; `npm run build` passou; `git diff --check` passou. No navegador integrado, Cota de Malha foi equipada/desequipada/reequipada e recarregada; a CA atualizou imediatamente entre 10 e 16, com escudo equipado permaneceu em 18, sem somar a CA-base duas vezes; Maça permaneceu no conjunto ativo. A remoção foi exercitada até a confirmação do registro temporário, mas não confirmada para preservar a regra de confirmação destrutiva da automação.
- **Revisão lógica:** a action de remoção valida sessão, acesso `manage`, campanha, personagem e instância; remoção total deleta apenas `ItemInstance`, remoção parcial decrementa a mesma instância e, se equipada, limpa `equipped/equippedSlot` antes de atualizar o peso; ItemTemplate/Arsenal não é tocado. Equipamento e CA usam atualização otimista com rollback em erro e a recarga lê o estado persistido. A confirmação destrutiva do registro temporário continua pendente de aceite explícito.
- **Fluxo para validação:** testar no navegador com a conta de teste: equipar/desequipar/recarregar Cota de Malha, remover arma, item equipado, pilha parcial e pilha inteira, conferir Arsenal, peso e ausência de duplicatas.
- **Commit:** a definir após aceite.

<a id="per-076"></a>

## [ ] PER-076 — Associar equipamentos equipáveis aos slots da ficha

- **Status:** Em validação
- **Origem:** Amuleto Sagrado de Ilmater equipável no Arsenal sem destino compatível para o slot Amuleto.
- **Specs afetadas:** [Ficha do aventureiro](../spec/screens/character-sheet.md) e [Segurança e dados](../spec/system/security-and-data.md).
- **Objetivo:** tornar a compatibilidade entre itens equipáveis e slots explícita, genérica e persistida, sem usar nome ou descrição como regra mecânica.
- **Escopo:** campo estruturado `compatibleSlots` no cadastro do Arsenal; normalização segura de legados; uso compartilhado no modal, drag-and-drop e action autorizada; conflito e substituição preservando a instância; validação do amuleto e preservação de armas, escudos e armaduras.
- **Não inclui:** bônus automático de CA, atributos, dano, resistência ou foco de conjuração; `compatibleSlots` apenas determina destino de equipamento.
- **Critérios de aceite:** marcar `Equipável` revela `Slots compatíveis`; Amuleto Sagrado de Ilmater persiste `NECK`, oferece `Equipar em amuleto`, aparece com imagem/nome em `AMULETO`, muda para `Equipado`, pode ser desequipado, permanece após recarga e substitui outro amuleto mediante confirmação; Arsenal e inventário continuam sendo modelos/instâncias distintos.
- **Causa raiz:** `itemEquipmentSlots()` só lia `effectsConfig.slot` e regras de categoria de armadura/escudo; o item de categoria `EQUIPMENT` armazenava tipo e propriedade mecânica, mas não havia destino estruturado para `NECK`, então o modal não renderizava uma ação de equipar.
- **Implementação:** o schema JSON versionado aceita `compatibleSlots`; o cadastro persiste apenas slots enum válidos quando `EQUIPPABLE` está marcado; a regra compartilhada prioriza a lista explícita e mantém fallbacks legados estruturados (incluindo subtipo de amuleto/símbolo sagrado, sem consultar nome/descrição). Rótulos e localização agora traduzem `NECK`, anéis e demais slots; nenhum efeito mecânico é inferido da compatibilidade.
- **Revisão lógica:** a action do servidor continua exigindo sessão, acesso `manage`, campanha, personagem, instância pertencente e slot compatível antes da transação; conflitos são limpos no mesmo conjunto sem apagar instâncias. A atualização otimista e rollback do quadro continuam compartilhando a mesma regra; desequipar limpa somente `equipped/equippedSlot`; recarga lê o valor persistido no template e a instância permanece no inventário. Maça, escudo, Cota de Malha e conjuntos de armas mantêm suas regras existentes.
- **Verificações:** `npm test -- --run tests/equipment-rules.test.ts` (8 testes passou); `npx tsc --noEmit` passou. No navegador integrado, com `teste`/`teste`, o Arsenal exibiu o campo `Slots compatíveis`; `NECK` foi salvo no Amuleto Sagrado de Ilmater, a instância foi adicionada ao inventário, equipou imediatamente no slot `AMULETO`, permaneceu após recarga, foi desequipada e reequipada; imagem/nome, Maça, escudo, Cota de Malha, CA 18 (16 + escudo +2) e carga permaneceram coerentes.
- **Fluxo para validação:** editar um item equipável e selecionar um ou mais slots; conferir o amuleto na ficha, testar equipar/desequipar/reequipar e recarregar; testar substituição com outro amuleto criado para validação; conferir que nenhuma propriedade mecânica foi criada e que Maça, escudo e armadura continuam nos slots atuais.
- **Commit:** a definir após aceite.

<a id="per-073"></a>

## [ ] PER-073 — Correções e refinamento da ficha de personagem

- **Status:** Em validação
- **Origem:** solicitação de correções de perícias, identidade e vitalidade recebida em 18/11/2026.
- **Specs afetadas:** [Ficha do aventureiro](../spec/screens/character-sheet.md) e [Segurança e dados](../spec/system/security-and-data.md).
- **Objetivo:** alinhar os modificadores e a identidade ao estado persistido, substituir ações expansíveis de vitalidade por modais compactos e preservar as regras de dano, cura, PV temporários e descansos de D&D 5e 2014.
- **Escopo:** fonte única para modificadores, hidratação resiliente de classe/subclasse, modais de dano/cura/PV temporários/descansos, persistência via autosave ou operação autorizada, mensagens de erro contextualizadas e testes de regras.
- **Não inclui:** seleção automática de perícias ou decisões do jogador, migração/DDL, alteração de regras de combate não implementadas ou conteúdo proprietário de D&D.
- **Critérios de aceite:** as 18 perícias usam atributo efetivo e proficiência sem duplicidade; classe/subclasse persistidas sobrevivem à recarga; confirmação/cancelamento dos modais respeita limites e não duplica operações; descanso curto aceita zero dados e rolagens por dado; descanso longo mantém confirmação simples e recuperação transacional.
- **Implementação:** a normalização de perícias agora usa somente `bonusAdjustment` explicitamente persistido como ajuste manual; o campo legado `bonus` deixa de reaplicar valores derivados/raciais. O nível foi incluído no contrato interno da normalização. O seletor de classe/subclasse reconcilia IDs legados e nomes persistidos após o catálogo assíncrono carregar, sem limpar escolhas válidas durante a hidratação. As ações de Vitalidade passaram a usar camada modal compacta, com prévia de dano/cura, escolha manter/substituir PV temporários, controles de dados e resultados individuais no descanso curto, confirmação mínima no descanso longo e bloqueio contra clique duplicado. Operações locais disparam o autosave existente; o descanso longo continua usando a rota autorizada e transacional.
- **Correção desta validação:** a persistência das ações de dano, cura e PV temporários foi retirada do autosave geral e movida para `/api/character-vitality`, com autorização de campanha, cálculo no servidor e transação por operação. O descanso curto mantém cada rolagem física em estado provisório, limpa o campo após `Gastar dado` e só persiste cura, dados consumidos e recursos elegíveis em uma transação ao `Concluir descanso`; também permite concluir sem dados. Os modais reutilizam `personal-feature-modal-backdrop` e `personal-feature-detail-modal`, incluindo cabeçalho, fechamento, rodapé, stepper próprio e remoção das setas nativas.
- **Causa raiz adicional identificada:** a ficha real da Blanca persistia `classRuleId: "cleric"`, enquanto o catálogo 2014 usa `2014-cleric`. O cabeçalho lia `className: "Clérigo"`, mas o autosave reenviava o identificador legado e `validateCharacterRuleRefs` rejeitava toda a transação como regra inválida; por isso uma simples alteração em salvaguarda/perícia mostrava erro genérico. O formulário também enviava dois `sheetJson` distintos (Condição e Equipamento); `Object.fromEntries` mantinha apenas o último, criando payload incompleto ou sobrescrito. O servidor agora canonicaliza IDs legados antes de validar/persistir, preserva IDs canônicos no banco e o shell separa os JSONs duplicados antes do autosave, que também mescla o estado existente e registra o motivo real nos logs.
- **Novo ajuste de persistência:** a evidência do banco confirmou que a operação de Blanca era gravada, mas uma requisição de autosave iniciada antes podia responder depois com snapshot/referências antigas e reativar o erro visual. Operações de vitalidade e descanso agora invalidam respostas de autosave concorrentes; o autosave é pausado durante a operação, preserva os campos operacionais e retoma somente gravações posteriores. O descanso curto mantém rolagens e recuperação em estado provisório até `Concluir descanso`; a rota grava PV, dados de vida e recursos elegíveis em uma única transação.
- **Correção da proficiência de salvaguarda:** o checkbox alterava o estado React, mas o listener do formulário serializava o `sheetJson` antes da nova renderização; por isso o bônus mudava na tela e o banco recebia o payload anterior. `set`/`setSkill` agora notificam o shell após a atualização, preservando também ajustes manuais. O seletor de classe/subclasse envia os IDs canônicos das opções selecionadas, mesmo quando a ficha legada mantém `cleric` no banco; a validação do servidor continua ativa e canonicaliza as referências antes de persistir.
- **Causa raiz comprovada em reprodução:** o banco do catálogo tinha somente `barbarian` e `bard`; Blanca mantinha `classRuleId: "cleric"` e `subclassRuleId: "2014-cleric-life"`. Como a classe não estava no catálogo carregado, o efeito do seletor considerava a lista de subclasses vazia e limpava `subclassRuleId` no payload. O autosave então detectava mudança estrutural e chamava `updateCharacter`; `validateCharacterRuleRefs` não encontrava `cleric` e lançava `INVALID_CLASS_RULE`, convertido na mensagem de sincronização. A alteração visual não era persistida. A hidratação agora preserva referências quando a origem correspondente não está disponível, e mudanças de estado/base/overrides sem alteração estrutural usam `updateCharacterState`, sem deixar de validar mudanças estruturais reais.
- **Causa raiz comprovada do cálculo duplicado:** `Character.baseStats` da Blanca já persistia os valores efetivos (Força 15 e Carisma 13), mas `lib/rule-automation.ts` somava novamente `speciesOption.mechanics.abilityBonuses`. Isso produzia Força 17/Carisma 14 nos derivados e explicava Atletismo +3 e as perícias de Carisma +2. A criação agora aplica bônus de origem uma única vez aos valores brutos; a automação, vitalidade, descanso e conjuração usam somente os atributos efetivos persistidos.
- **Evidência funcional:** na ficha existente da Blanca, Inteligência foi marcada (`-1 → +1`), persistiu no banco e permaneceu após recarga; depois foi desmarcada, persistiu como `proficient: false` e permaneceu `-1` após nova recarga. O seletor passou a exibir `Clérigo` como referência legada, sem criar registro ou alterar a ficha.
- **Revisão lógica:** dano é aplicado primeiro aos PV temporários e limita PV atuais a zero; cura limita ao máximo; PV temporários não são somados e a decisão de substituir/manter só aparece quando já existe reserva; descanso curto aceita zero dados, mantém rolagens provisórias, aplica `max(0, rolagem + Constituição)` por dado e persiste cura, dados e recursos elegíveis em uma transação; descanso longo não expõe detalhes técnicos e conserva sua recuperação no servidor. Cancelar o descanso curto descarta as rolagens sem escrita. O autosave preserva PV/dados operacionais para impedir reversão por snapshot antigo. O botão de confirmação fica bloqueado durante a execução. Nenhuma DDL, migration, `db push`, reset, DROP, TRUNCATE ou escrita remota foi executada.
- **Verificações:** `npm test -- --run` passou (12 arquivos, 38 testes); `npx tsc --noEmit` passou; `npm run prisma:validate` passou; `git diff --check` passou, com avisos preexistentes de conversão LF/CRLF. Não foi executada homologação autenticada no navegador nem foram alterados dados do banco remoto.
- **Limitações:** a validação visual/autenticada ainda depende de login manual no navegador; multiclasse continua limitada ao dado de vida único persistido na ficha. Regras especiais de morte instantânea, resistência/vulnerabilidade e recuperação excepcional continuam fora do fluxo já implementado.
- **Verificações desta correção:** adicionados testes unitários para atributos efetivos, aplicação única de bônus de origem, perícias e testes de resistência; a validação autenticada da Blanca deve confirmar as 18 perícias, seis salvaguardas e a permanência dos valores após recarga.
- **Evidência funcional desta correção:** com login de teste na ficha existente da Blanca, a aba Condição exibiu Atletismo `+2`, Atuação/Enganação/Intimidação/Persuasão `+1`, os seis testes de resistência coerentes com Força 15, Destreza 10, Constituição 14, Inteligência 8, Sabedoria 15 e Carisma 13, além de CA 10, iniciativa `+0`, percepção passiva 12 e PV 5/10. A página foi recarregada e os valores permaneceram iguais; nenhuma ficha foi criada, excluída ou migrada.
- **Resultado das verificações:** `npm test -- --run` passou (13 arquivos, 41 testes); `npx tsc --noEmit` passou; `npm run prisma:validate` passou; `git diff --check` passou com avisos preexistentes de conversão LF/CRLF. O teste autenticado cobriu a ficha existente da Blanca; não havia outra ficha persistida disponível no banco para uma segunda raça/classe/nível, então os casos de modificadores ímpares/pares, negativos, proficiência e especialização foram cobertos pelos testes unitários.
- **Correção da contagem de magias preparadas:** a alteração de preparação atualizava a atribuição e a listagem, mas não recalculava o estado `summary` em memória; por isso o contador podia permanecer em `0/3` até uma nova carga. A contagem agora é centralizada em `lib/spell-preparation.ts`, deduplica atribuições por entrada, separa truques de magias de círculo e mantém magias automáticas `alwaysPrepared` fora do limite selecionado. Preparar, despreparar, adicionar e remover uma magia atualizam o resumo imediatamente e reconciliam com o backend.
- **Evidência funcional desta correção:** na ficha real da Blanca, Palavra Curativa apareceu como preparada e o resumo mostrou `Preparadas 1/3`, com `Sempre preparadas 2`. Uma magia temporária preparada elevou o contador para `2/3`; ao desprepará-la, voltou para `1/3`; após recarregar, `1/3` permaneceu. A magia temporária foi removida ao final, preservando os dados originais da ficha.
- **Verificações desta correção:** `npm test -- --run` passou (14 arquivos, 44 testes); `npx tsc --noEmit` passou; `npm run prisma:validate` passou; `git diff --check` passou com os avisos preexistentes de LF/CRLF. Classes com modo conhecido continuam sem limite de preparadas, enquanto o limite de clérigo continua vindo do perfil de conjuração e do modificador de Sabedoria, sem fórmula fixa específica da Blanca.
- **Fluxo para validação:** conferir a ficha da Blanca e outra ficha com proficiência/especialização; recarregar Identidade; testar cada ação da Vitalidade confirmando e cancelando; validar descanso curto com zero/um dado e descanso longo; recarregar após cada operação.
- **Commit:** a definir após aceite.

<a id="per-072"></a>

## [x] PER-072 — Uso operacional de magias e características 2014

- **Status:** Concluída
- **Origem:** solicitação consolidada de gerenciamento de habilidades, conjuração e recursos recebida em 17/11/2026.
- **Specs afetadas:** [Ficha do aventureiro](../spec/screens/character-sheet.md), [Catálogo de habilidades](../spec/screens/character-feature-catalog.md) e [Segurança e dados](../spec/system/security-and-data.md).
- **Objetivo:** transformar o resumo de conjuração e as características utilizáveis em recursos operacionais durante a sessão, preservando estados persistidos, autorização por campanha/personagem e regras D&D 5e 2014.
- **Escopo desta entrega:** expor uso persistido de características automáticas limitadas, integrar o contador ao descanso já existente, exibir fórmula/efeito escalonado quando o catálogo fornecer dados estruturados, manter truques sem consumo, selecionar apenas espaços compatíveis e atualizar o modal sem consumo antecipado.
- **Não inclui:** motor de combate completo, rolagem automática de dano/cura, escolha automática de magias/perícias, multiclasse completa, recuperação especial não catalogada ou migração/DDL remota.
- **Critérios de aceite:** Arma de Sopro pode ser utilizada uma vez e fica indisponível até descanso aplicável; o estado permanece após recarga; descanso curto/longo recupera conforme `recoveryRule`; magias automáticas sempre preparadas podem ser conjuradas; espaço superior exibe o efeito estruturado sem alterar o círculo original; truques não consomem slots; cancelamento e consulta não alteram recursos; autorização e idempotência permanecem no servidor.
- **Revisão lógica:** conferir autorização cruzada, vínculo automático derivado, concorrência/idempotência, limites zero/máximo, persistência de recursos, recuperação por descanso, concentração e regressão de slots/rituais/preparo.
- **Implementação:** o endpoint de conjuração passou a aceitar magias automáticas derivadas do catálogo e características automáticas limitadas. Para características como Arma de Sopro, o recurso `FEATURE_<id>` é criado de forma autorizada e transacional na primeira utilização, decrementado com atualização condicional e incluído no mesmo histórico idempotente; o GET expõe o contador e o descanso já existente recupera o recurso pela regra catalogada. O modal recebe fórmula estruturada de dados, alvos ou quantidade por círculo, mantém truques sem slot e informa quando não há escalonamento cadastrado. O seed 2014 adiciona escalonamento estruturado para Bênção e Curar Ferimentos.
- **Revisão lógica:** a rota revalida sessão, campanha, Mestre, personagem e origem automática antes de qualquer escrita. A criação tardia do recurso é por personagem; a atualização exige `current > 0`, e a chave única/idempotência impede aplicação dupla. Magias automáticas não ganham preparo fictício permanente no banco; somente a concessão catalogada é aceita. Cancelar/abrir/fechar o modal não chama a API. Descanso curto/longo usa a regra de recuperação persistida e não altera listas de magias. Não houve DDL, migration, `db push`, reset, DROP, TRUNCATE ou escrita remota nesta etapa.
- **Verificações:** `npm test -- --run` passou (12 arquivos, 35 testes); `npx prisma validate --schema ./schema.prisma` passou; `node --check prisma/rules-catalog-2014.mjs` passou; `git diff --check` passou com avisos preexistentes de LF/CRLF. `npx tsc --noEmit` continua bloqueado por erros preexistentes fora do escopo em `components/condition-editor.tsx`, `lib/campaign-service.ts` e `lib/rule-automation.ts`; nenhum erro foi reportado nos arquivos desta task. Não foi executada homologação autenticada no navegador nem seed/banco remoto.
- **Limitações:** usos de registros manuais ABILITY ainda seguem o fluxo legado de edição e não recebem automaticamente o mesmo modal de utilização; ações automáticas cujo recurso não está estruturado no catálogo continuam passivas. Dano/cura reais, testes, componentes, aprovação de combate, multiclasse e regras especiais como Recuperação Arcana permanecem fora deste incremento.
- **Correção desta validação:** a causa da duplicação era a inicialização tardia sem deduplicação, somada ao fato de personagens antigos não possuírem `CharacterResource`; Blanca tinha dois `SPELL_SLOT_1` (`2/2` e `1/2`). A inicialização agora agrupa recursos por reserva, preserva o menor estado consumido, mantém pacto separado, remove somente duplicatas e cria apenas reservas ausentes. A criação de personagens também deixou de consultar `level` fora do escopo, corrigindo a geração inicial. O resumo agora expõe `selectedCantrips/cantripsKnown`, e toda a nomenclatura visual usa `círculo`.
- **Revisão lógica desta correção:** a deduplicação ocorre no servidor dentro de transação e é repetível; o consumo de slot e histórico continuam na mesma transação, enquanto descanso usa a mesma tabela de recursos. Falhas de slot, recurso esgotado ou concentração não inserem histórico nem consomem recurso. O frontend só confirma o estado após o GET do backend; a atualização otimista dos ajustes manuais reverte em erro. O autosave de `overrides` não grava `character_resources` e não pode sobrescrever slots.
- **Verificações funcionais reais:** Blanca (`f849660c-9a33-4d85-99e1-a8e91805c31c`) foi consultada pela API autorizada do Mestre. O estado inicial corrigido tinha um único `SPELL_SLOT_1` em `1/2`, Arma de Sopro `0/1` e `Truques 0/3`; Curar Ferimentos foi confirmado em `2/2 → 1/2`, persistiu após GET, Bênção levou a `0/2`, nova conjuração retornou HTTP 400 sem alterar o estado, Arma de Sopro levou a `0/1`, nova utilização retornou HTTP 400, descanso curto recuperou somente Arma de Sopro e descanso longo recuperou o slot para `2/2`. Leitura final do banco confirmou exatamente um `SPELL_SLOT_1`, um recurso de Arma de Sopro e histórico sem registros parciais.
- **Verificações automatizadas:** `npm test -- --run` passou (12 arquivos, 36 testes); `npx prisma validate --schema ./schema.prisma` passou; `node --check prisma/rules-catalog-2014.mjs` passou; `git diff --check` passou com avisos preexistentes de LF/CRLF. `npx tsc --noEmit` permanece bloqueado somente por quatro erros preexistentes em `components/condition-editor.tsx`, fora deste escopo. O seed idempotente foi tentado, mas interrompido após bloqueio de conexão remota; a compatibilidade com o catálogo já existente foi coberta no runtime e validada pela API.
- **Fluxo para validação:** conferir uma ficha de Clérigo/Draconato, usar Arma de Sopro, recarregar, aplicar descanso curto e longo, abrir Curar Ferimentos/Bênção/Mísseis Mágicos, selecionar espaço original/superior, cancelar e confirmar que o contador correto foi alterado.
- **Validação do usuário:** aceita pelo usuário em 18/11/2026 após testes reais na ficha de Blanca e confirmação para commit.
- **Commit:** `feat(personagem): corrige consumo e persistência de recursos`.

<a id="per-071"></a>

## [ ] PER-071 — Persistência de alterações manuais da Condição

- **Status:** Em validação
- **Implementação:** alterações de tags feitas por botões na Condição agora notificam o autosave após a atualização do estado React; adições e remoções manuais de proficiências passam a ser incluídas no `sheetJson` persistido, sem substituir concessões derivadas.
- **Evidência de investigação:** a rota de autosave persiste `sheetJson`, mas o shell só escutava `input` e `change`; o botão de adicionar/remover tag não disparava nenhum desses eventos.
- **Verificação:** não executada, conforme solicitado; sem navegador, testes ou homologação.
- **Commit:** a definir após aceite.

<a id="per-070"></a>

## [ ] PER-070 — Aplicação das proficiências estruturais na Condição

- **Status:** Em validação
- **Implementação:** a Condição agora reprocessa a automação estrutural quando as referências derivadas ficam disponíveis, preservando o estado manual atual; isso incorpora as proficiências da subclasse às listas existentes sem transformar a característica em entrada de Habilidades.
- **Causa raiz:** a normalização já recebia `automation.proficiencies.armor`, mas não o incluía na composição final de `data.proficiencies.armor`; por isso a concessão da subclasse era descartada antes da renderização.
- **Evidência de investigação:** o banco contém Blanca vinculada a `2014-cleric-life` e o catálogo contém `2014-cleric-life-heavy-armor` com `armor: ["Pesadas"]`, nível 1 e vínculo com a subclasse.
- **Verificação:** não executada, conforme solicitado; sem navegador, testes ou homologação.
- **Commit:** a definir após aceite.

<a id="per-069"></a>

## [ ] PER-069 — Correção da derivação de proficiências de armaduras

- **Status:** Em validação
- **Implementação:** mantida a concessão mecânica separada da listagem de habilidades e reforçada a leitura genérica de proficiências estruturais da classe e da subclasse, aceitando os formatos catalogados direto e aninhado; a normalização da Condição continua unindo as concessões derivadas às proficiências manuais sem duplicação.
- **Verificação:** não executada, conforme solicitado; sem navegador, testes ou homologação.
- **Commit:** a definir após aceite.

<a id="per-068"></a>

## [ ] PER-068 — Correção das concessões obrigatórias da ficha 2014

- **Status:** Em validação
- **Implementação:** removida a seção visual “Escolhas do personagem”; escolhas permanecem manuais pelas funcionalidades da aba Condição. A normalização agora dá precedência às proficiências obrigatórias do catálogo sobre estados antigos `none`, incorporando proficiências de antecedente e subclasse sem apagar preenchimentos manuais.
- **Verificação:** não executada, conforme solicitado; sem navegador, testes ou homologação.
- **Commit:** a definir após aceite.

<a id="per-067"></a>

## [ ] PER-067 — Correção das automatizações da ficha 2014

- **Status:** Em validação
- **Implementação:** removido o campo Família de origem da interface sem apagar o dado histórico; automatização passou a distinguir atributos base e finais, aplicar bônus raciais catalogados sem duplicação, resolver proficiências por identificador/nome e deduplicar concessões; arma de sopro usa progressão de dano e descrição completa; resumo de conjuração diferencia truques, preparadas selecionadas, limite e magias sempre preparadas; Abrigo dos Fiéis recebeu descrição estruturada.
- **Verificação:** não executada, conforme solicitado; sem navegador, testes ou homologação.
- **Pendências:** recursos consumíveis de características automáticas, incluindo uso persistido da Arma de Sopro, ainda precisam de integração própria com a interface de recursos; o cálculo de cura do Discípulo da Vida depende do fluxo de resolução de cura, que não existe nesta tela.
- **Commit:** a definir após aceite.

<a id="per-066"></a>

## [ ] PER-066 — Refinamento da interface de Habilidades e Magia

- **Status:** Em validação
- **Implementação:** removido o botão Biblioteca e sua busca/vinculação exclusiva; filtros agora usam a coleção completa antes de pesquisa e modo; controle segmentado compactado; cabeçalhos e linhas passaram a usar chevrons CSS, mantendo toda a linha clicável.
- **Verificação:** não executada, conforme solicitado; sem navegador e sem testes.
- **Commit:** a definir após aceite.

<a id="per-065"></a>

## [ ] PER-065 — Ajuste final dos cabeçalhos e alcance dos modais

- **Status:** Em validação
- **Implementação:** removida a referência visual à edição nos cabeçalhos dos modais, preservando-a nos dados internos; cabeçalhos mantêm categoria e nome, com espaçamento compacto; o registro persistido de Bênção foi corrigido de `30 metros` para `30 pés`, apresentado como `9 metros` pela conversão da interface.
- **Verificação:** consulta somente leitura confirmou `range: "30 pés"` no catálogo de Discípulo da Vida. Não foram executados testes.
- **Commit:** a definir após aceite.

<a id="per-064"></a>

## [ ] PER-064 — Refinar apresentação e detalhamento mecânico

- **Status:** Em validação
- **Origem:** refinamento recebido em 17/11/2026.
- **Implementação:** descrições foram removidas dos cards da listagem; cards mantêm apenas resumo mecânico e indicador de abertura; modais agora distinguem círculo e nível de aquisição, convertem durações relevantes para rodadas, apresentam componentes em português, convertem distâncias do catálogo e traduzem tipos de dano; o seed de Bênção foi corrigido para 30 pés e recebeu material e progressão em círculos superiores.
- **Verificação:** `npm run db:seed`, `node --check prisma/rules-catalog-2014.mjs` e `git diff --check`; sem testes automatizados, manuais ou navegador.
- **Pendências:** descrições completas de todo o catálogo ainda dependem da cobertura dos registros; o nível de aquisição de entradas manuais sem vínculo de regra permanece indisponível.
- **Commit:** a definir após aceite.

<a id="per-063"></a>

## [ ] PER-063 — Correção da listagem e detalhamento das habilidades

- **Status:** Em validação
- **Origem:** especificação recebida em 17/11/2026.
- **Implementação:** características estruturais passaram a ser classificadas pelo catálogo e não aparecem como habilidades; características utilizáveis e magias concedidas são categorizadas na listagem principal; registros automáticos possuem modal de detalhamento com origem, nível e dados mecânicos relevantes; Arma de Sopro e Discípulo da Vida receberam mecânicas específicas de 2014; idiomas selecionáveis não são mais exibidos como `Idioma adicional` automático.
- **Seed:** descrições mecânicas, progressão da Arma de Sopro, grupos de escolha e magias do Domínio da Vida atualizados no seed 2014.
- **Verificação:** `npm run db:seed`, `node --check prisma/rules-catalog-2014.mjs` e `git diff --check`; sem testes automatizados, manuais ou navegador.
- **Limitações:** usos persistidos da Arma de Sopro, aplicação contextual do Discípulo da Vida na cura, vínculo com a biblioteca de magias existente e equipamentos iniciais ainda dependem das integrações específicas desses módulos.
- **Commit:** a definir após aceite.

<a id="per-062"></a>

## [ ] PER-062 — Refinar automatização e organização das habilidades 2014

- **Status:** Em validação
- **Origem:** refinamento recebido em 17/11/2026.
- **Implementação:** proficiências estruturais passam a ser lidas dos vínculos de características do catálogo e aplicadas em Condição; Acólito recebe grupo real de dois idiomas e Clérigo recebe grupo real de duas perícias; CA usa a mesma derivação na Condição e no Equipamento; características estruturais deixam de gerar cards; características utilizáveis entram na listagem principal com origem secundária; Arma de Sopro recebe dano, área, CD, usos e recuperação derivados da ancestralidade e do nível.
- **Seed:** atualizado idempotentemente no catálogo 2014, sem alterar fichas existentes.
- **Verificação:** `npm run db:seed`, `node --check prisma/rules-catalog-2014.mjs` e `git diff --check`; não foram executados testes automatizados, testes manuais ou navegador.
- **Pendências:** magias de domínio, quantidade/preparo efetivo de magias, controle persistido de usos da Arma de Sopro e equipamento inicial ainda dependem de registros e integrações adicionais do catálogo.
- **Commit:** a definir após aceite.

<a id="per-061"></a>

## [ ] PER-061 — Automatização das regras 2014 na ficha

- **Status:** Em validação
- **Origem:** especificação de automatização da ficha recebida em 17/11/2026.
- **Objetivo:** derivar Condição, conjuração e características a partir dos vínculos do catálogo D&D 5e 2014, sem reinicializar estados operacionais ou duplicar habilidades manuais.
- **Escopo:** cálculos derivados de atributos/nível/raça/classe/subclasse/antecedente; progressões e espaços de magia do catálogo; características automáticas somente leitura; criação idempotente dos espaços iniciais; retrato vazio/alteração discreta.
- **Não inclui:** rolagens de PV em níveis superiores, escolha automática de perícias/magias/equipamentos, aplicação de bônus raciais sobre valores finais, combate completo ou conteúdo não presente no catálogo.
- **Implementação:** `lib/rule-automation.ts` consulta os relacionamentos persistidos da ficha e compõe os valores derivados; `ConditionEditor` preserva overrides e estados operacionais, usando o catálogo como fallback; a aba Habilidades exibe características automáticas separadas das atribuições manuais; a criação inicializa espaços de magia somente uma vez; o seed 2014 adiciona progressões, espaços, perfil de conjuração e vínculos de características disponíveis.
- **Verificação:** `npm run db:seed` executado com sucesso no banco configurado; `node --check prisma/rules-catalog-2014.mjs` passou; `git diff --check` passou, com apenas avisos preexistentes de conversão LF/CRLF. Não foram executados testes automatizados, navegador, homologação manual ou criação de personagens.
- **Revisão lógica:** leituras permanecem limitadas à campanha/personagem autorizado; valores presentes em `overrides` vencem os derivados, inclusive zero; mudanças de classe não recriam recursos de fichas existentes; características automáticas são calculadas por IDs/relacionamentos e não são gravadas repetidamente; recursos de conjuração só são criados durante a criação da ficha.
- **Pendências:** escolhas obrigatórias, listas de magias, equipamentos iniciais e características ainda não cadastradas no catálogo continuam aguardando registros estruturados; níveis superiores sem PV persistido continuam sem valor inventado.
- **Commit:** a definir após aceite.

<a id="per-059"></a>

## [ ] PER-059 — Cadastro inteligente de identidade com catálogo 2014 — Etapa 2

- **Status:** Em validação
- **Origem:** correção solicitada pelo usuário em 16/11/2026, com confirmação posterior para usar o catálogo D&D 5e 2014.
- **Objetivo:** substituir os campos estruturais livres da criação e edição por seletores baseados no catálogo persistido, mantendo compatibilidade com fichas legadas.
- **Escopo:** catálogo de espécies, opções disponíveis, classes, subclasses disponíveis, antecedentes e tendências; referências opcionais em `Character`; validação servidor; escolhas estruturais em `overrides`; componentes compartilhados entre criação e edição; estados de carregamento, erro, foco e responsividade.
- **Não inclui:** inventar conteúdo ausente do SRD, aplicar bônus/benefícios mecânicos, cálculo de progressão, multiclasse ou migração destrutiva de textos legados.
- **Specs afetadas:** `spec/screens/character-sheet.md`, `spec/screens/adventurer-management.md`, `spec/system/database.md`, `spec/system/security-and-data.md`.
- **Critérios de aceite:** criar e editar usando dados do banco; IDs incompatíveis são rejeitados no servidor; campos legados permanecem preservados quando não há correspondência; recarga mantém os valores; alterações de espécie/classe limpam referências dependentes; sem vazamento de segredos ou dados de outra campanha.
- **Implementação:** `CharacterRuleSelectors` permanece compartilhado pela criação e edição; a API e a validação usam somente fontes `DND_2014`. A migration adiciona a edição 2014 e o rótulo de especialização por classe. O seed cria 9 espécies, 19 opções raciais, 12 classes, 40 subclasses, 13 antecedentes principais e 5 variantes oficiais; antecedentes possuem proficiências tipadas, ferramentas, idiomas, equipamentos, características em `RuleFeature.mechanics` e grupos de escolha. O campo de arquétipo narrativo/futuro foi removido da criação, edição e autosave sem apagar o valor legado já presente em `overrides`. A API captura falhas de infraestrutura, registra diagnóstico seguro e devolve 503; a UI mostra aviso discreto com `Tentar novamente`, preservando o formulário.
- **Verificações:** seed idempotente executado no banco configurado, sem alteração de fichas existentes. Não foram executados testes automatizados ou manuais, conforme solicitado nesta complementação.
- **Revisão lógica:** a API do catálogo exige sessão; o serviço revalida cada referência no servidor, confere opção→espécie, subclasse→classe/nível e grupos→origem, sem confiar nos selects. A edição mantém textos legados quando a referência é nula; mudanças de seleção enviam referências atuais e limpam dependências no componente. Benefícios mecânicos não são aplicados. A causa da mensagem original é a divergência entre o Prisma/código e o banco em execução: a consulta falha porque a migration `20261116_rules_catalog_2024` não foi aplicada. A correção de código torna essa indisponibilidade explícita e recuperável, mas não pode habilitar o catálogo antes da migration.
- **Validação do usuário:** em validação após a revisão lógica. A migration e o seed 2014 foram aplicados no banco; homologação funcional manual permanece pendente.
- **Refinamento:** os seletores foram agrupados em Origem racial, Classe e especialização e História e personalidade, com nível junto à identificação e família de origem junto ao histórico. O catálogo completo 2014 agora é carregado em consultas paralelas, cacheado no servidor por uma hora com tag `rules-catalog` e reutilizado para todas as escolhas dependentes; a troca de raça/classe não dispara novas requisições. A invalidação fica disponível por `invalidateRuleCatalogCache()`.
- **Verificações do refinamento:** `npx tsc --noEmit` passou; `npm test -- --run` passou (12 arquivos, 33 testes); `git diff --check` passou. Não houve navegador, fluxo funcional, escrita de personagem ou alteração de registro.
- **Correção de persistência/layout:** a limpeza de opções dependentes passou a aguardar o catálogo ser carregado, preservando IDs iniciais válidos durante a hidratação da ficha; mudanças explícitas de raça/classe e nível continuam revalidando incompatibilidades. A edição recebeu a mesma composição de grupos da criação e a coluna de atributos voltou a usar altura natural, sem esticar os cards para preencher a ficha.
- **Verificações desta correção:** não executadas, conforme solicitação do usuário; nenhuma ficha ou registro foi alterado.
- **Commit:** a definir após aceite.

<a id="per-060"></a>

## [ ] PER-060 — Excluir ficha com dependências e modal do design system

- **Status:** Em validação
- **Origem:** Etapa 2 solicitada pelo usuário em 16/11/2026.
- **Objetivo:** tornar a exclusão transacional, efetiva e recuperável, preservando conta e vínculo do jogador.
- **Escopo:** limpeza das dependências exclusivas da ficha, autorização existente, resposta de erro, atualização da listagem, bloqueio de duplicidade, modal destrutivo acessível e estados de foco/loading/erro.
- **Não inclui:** exclusão de conta, catálogo global, vínculo de campanha ou histórico compartilhado.
- **Specs afetadas:** `spec/screens/adventurer-management.md`, `spec/screens/character-sheet.md`, `spec/system/security-and-data.md`.
- **Critérios de aceite:** confirmação executa exclusão no backend; falha mantém modal aberto; sucesso fecha modal e mostra a conta sem ficha; conta/vínculo permanecem; dependências da ficha não bloqueiam a transação; autorização entre campanhas é negada.
- **Implementação:** a causa identificada foi o timeout padrão de 5 segundos do Prisma em uma transação que remove dependências da ficha; a operação excedia esse limite e sofria rollback. A transação agora usa `maxWait` e `timeout` de 20 segundos, mantendo a remoção explícita de attachments/instâncias e o desacoplamento de tokens. A rota registra `characterId`, `campaignId`, usuário, código Prisma, constraint, mensagem e stack sem retornar detalhes internos ao cliente. Nenhuma alteração visual foi feita nesta correção.
- **Verificações:** `npx tsc --noEmit` passou; `npm test -- --run` passou (12 arquivos, 32 testes); `git diff --check` passou com os avisos de conversão LF/CRLF existentes. A reprodução visual foi interrompida a pedido do usuário; não foi executada exclusão destrutiva no banco remoto nesta rodada. A consulta anterior de `prisma migrate status` não concluiu por erro do schema engine.
- **Revisão lógica:** a rota exige sessão, campanha e permissão `manage`; o personagem é buscado por `characterId + campaignId`, impedindo exclusão cruzada. A transação amplia somente o tempo permitido, não desabilita FKs nem usa cascade indiscriminado. Conta, membership, catálogo e histórico de auditoria são preservados; falhas continuam em rollback e agora ficam diagnosticáveis nos logs. O cliente permanece responsável por bloquear duplicidade, fechar somente após sucesso e manter erro no modal.
- **Validação do usuário:** pronta para executar os testes reais com personagem descartável quando o banco estiver disponível: ficha simples, ficha completa, preservação/recriação do jogador, recarga, autorização cruzada e ficha legada. Não marcar como concluída nem criar commit antes do aceite.
- **Commit:** a definir após aceite.

<a id="per-057"></a>

## [x] PER-057 — Fundação do catálogo estruturado de regras 2024 — Etapa 1A

- **Status:** Concluída
- **Origem:** Etapa 1 do catálogo de regras solicitada pelo usuário; edição ajustada para D&D 5e revisão 2024 em 16/11/2026.
- **Objetivo:** criar a infraestrutura versionada para espécies, opções, classes, subclasses, antecedentes, tendências, proficiências, características, progressões, escolhas e conjuração, sem aplicar regras automaticamente às fichas existentes.
- **Escopo:** modelos Prisma globais, referências opcionais em `Character`, migration versionada não aplicada ao banco remoto, seed idempotente de conteúdo aberto/licenciado 2024, serviços de consulta e testes de integridade/compatibilidade.
- **Não inclui:** reformulação visual, selects, assistente de criação, aplicação automática de bônus/recursos, migração dos textos existentes, multiclasse completa ou execução automática de regras.
- **Specs afetadas:** `spec/system/database.md`, `spec/system/security-and-data.md`, `spec/screens/character-sheet.md`.
- **Critérios de aceite:** registros oficiais têm IDs estáveis, edição e fonte; relações impedem duplicação e preservam integridade; personagens legados continuam intactos; consultas não expõem dados de campanha; seeds podem ser repetidos sem duplicar; conjuração diferencia perfis sem substituir o motor atual.
- **Verificações previstas:** `npx prisma validate`, `npx prisma generate`, `npx tsc --noEmit`, `npm test -- --run`, testes de seed/contagens/integridade e `git diff --check`; migration remota permanece pendente de backup e aprovação explícita.
- **Implementação atual:** adicionados `RuleSource`, espécies/opções, classes, subclasses, antecedentes, tendências, proficiências, características, progressões, espaços, perfis de conjuração e grupos de escolhas. `Character` recebeu apenas referências opcionais; `species`, `className`, `background`, `overrides`, atributos, habilidades, recursos e itens legados não são convertidos nem alterados. Criados endpoint autenticado `/api/rules-catalog`, seed idempotente e migration `20261116_rules_catalog_2024`.
- **Verificações:** `npx prisma validate --schema ./schema.prisma` passou; `npx prisma generate --schema ./schema.prisma` passou após encerrar o servidor Next.js local que mantinha o engine bloqueado; `npx tsc --noEmit` passou; `npm test -- --run` passou (12 arquivos, 32 testes); `git diff --check` passou. Não foram executados `prisma db push`, `migrate reset`, DROP, TRUNCATE ou migration contra banco remoto.
- **Revisão lógica:** o catálogo não contém campanha, personagem, senha ou segredo e a rota exige sessão; referências em `Character` são opcionais e usam `SET NULL`; seeds usam `upsert` e IDs estáveis; progressões registram bônus de proficiência sem aplicar cálculo a personagens; perfis distinguem conjuração plena, metade, pacto e não conjurador; o motor atual de conjuração não foi substituído. A migration foi escrita para o schema atual, mas ainda precisa de inspeção/backup/aprovação antes de aplicação remota.
- **Limitações:** a seed inicial cobre somente conteúdo aberto/licenciado do SRD 5.2.1: 9 espécies, 12 classes, 4 antecedentes, 9 tendências e 18 perícias. Subclasses, características detalhadas, equipamento inicial e listas completas de magia do Livro do Jogador 2024 não foram inventados nem copiados; permanecem pendentes de fonte licenciada/autorizada. A consulta de persistência real ainda depende da aplicação da migration em ambiente seguro.
- **Validação do usuário:** aceita pelo usuário em 16/11/2026 como fundação da Etapa 1.
- **Commit:** `feat(rules): add 2024 catalog foundation`.

<a id="per-058"></a>

## [ ] PER-058 — Expandir conteúdo autorizado do catálogo 2024 — Etapa 1B

- **Status:** Planejada
- **Origem:** continuação da Etapa 1 após a fundação do catálogo.
- **Objetivo:** adicionar subclasses, características, escolhas, equipamento inicial e listas de magia somente quando houver fonte aberta/licenciada/autorizada.
- **Não inclui:** migração automática dos personagens legados ou aplicação de benefícios na ficha.
- **Dependência:** fonte de conteúdo autorizada além do SRD 5.2.1.
- **Commit:** a definir após aceite.

<a id="per-056"></a>

## [x] PER-056 — Refinar visual da criação de personagem

- **Status:** Concluída
- **Origem:** Refinamento visual solicitado pelo usuário em 16/11/2026.
- **Spec afetada:** [Ficha do aventureiro](../spec/screens/character-sheet.md) e [Gerenciamento de aventureiros](../spec/screens/adventurer-management.md).
- **Objetivo:** remover avisos redundantes e alinhar grade, rodapé e botões da criação ao design system dos modais existentes.
- **Escopo:** remoção de mensagens auxiliares visíveis, botões Cancelar/Criar ficha, espaçamento da grade de identidade, largura uniforme dos campos e rodapé responsivo.
- **Não inclui:** persistência, vínculo, cálculos, validações, rotas, banco ou abas operacionais.
- **Critérios de aceite:** criação permanece funcional; nenhum aviso interno aparece; botão primário dourado sem ícone, secundário escuro, ambos compactos e alinhados à direita; campos e atributos preservam a grade responsiva.
- **Verificações:** `npx tsc --noEmit` passou; `npm test -- --run` passou com 11 arquivos e 31 testes; `npm run build` passou; `git diff --check` passou com os avisos de conversão LF/CRLF já existentes. A comparação estrutural reutilizou as dimensões, tipografia, cores e estados dos botões dos modais aprovados. Não houve alteração de banco, rota, action, persistência, validação ou regra de cálculo.
- **Revisão lógica:** o formulário mantém os mesmos campos, nomes, handlers controlados, `useActionState`, estado de carregamento, erro e ação de criação; foram removidos somente os dois textos auxiliares e o ícone decorativo do botão. O botão Cancelar continua sendo navegação sem escrita e agora, por ser um link, recebe `inline-flex` com centralização e `line-height` explícitos. O seletor de último `label` que afetava a largura de Família de origem foi neutralizado somente dentro da grade de criação. As regras de vínculo, atributos, abas, redirecionamento e persistência permanecem fora da alteração.
- **Validação do usuário:** aceita pelo usuário em 16/11/2026 após a correção pontual do alinhamento do link `Cancelar` e da largura de `Família de origem`.
- **Commit:** `35d2199` — `fix(personagem): refina criação de ficha`.

<a id="per-055"></a>

## [ ] PER-055 — Corrigir persistência, reatividade e cálculos na criação de ficha

- **Status:** Em validação
- **Origem:** Correção de homologação solicitada pelo usuário em 16/11/2026.
- **Spec afetada:** [Ficha do aventureiro](../spec/screens/character-sheet.md), [Gerenciamento de aventureiros](../spec/screens/adventurer-management.md) e [segurança e dados](../spec/system/security-and-data.md).
- **Objetivo:** fazer o modo de criação funcionar com o mesmo editor da ficha, feedback de salvamento, atributos reativos, cabeçalho atualizado e persistência atômica.
- **Escopo:** estado controlado da criação, `useActionState`/pending/erro, criação versus edição, modificadores centrais, atualização do cabeçalho, alinhamento da identidade e sincronização dos derivados já existentes.
- **Não inclui:** novo fluxo visual, dados reais de Blanca, alterações destrutivas, nova migration ou duplicação do motor de regras.
- **Critérios de aceite:** preencher, calcular e salvar uma ficha cria exatamente um personagem com o jogador/campanha corretos; recarregar preserva dados; edição atualiza o mesmo ID; cancelar/falha não cria registros incompletos; modificadores e cabeçalho reagem imediatamente.
- **Verificações:** `npx tsc --noEmit` passou; `npm test -- --run` passou com 11 arquivos e 31 testes; `npm run build` passou; `git diff --check` passou com os avisos de conversão LF/CRLF já existentes. A função central `abilityModifier` existente foi reutilizada e a grade foi validada pelos testes de regras já existentes (`15→+2`, `8→-1`). Nenhum dado de Blanca foi cadastrado e nenhuma alteração destrutiva ou migration foi executada.
- **Revisão lógica:** a criação usa `useActionState` e mantém os valores controlados no cliente; falha retorna mensagem sem limpar os campos e `pending` bloqueia novos submits. O Server Action valida o payload, injeta alinhamento/arquétipo/origem no `overrides`, cria User/Character já vinculados ao `campaignId`/`ownerUserId` em transação e só chama `redirect` depois de obter o ID real; redirect não é capturado como erro. O modo de edição continua usando `updateCharacter` e o autosave existente pelo `characterId`; `SheetTabShell autosave={false}` só é aplicado no modo novo. A grade atualiza modificadores e a aba Condição recebe os atributos atuais para recalcular seus derivados; o cabeçalho acompanha nome, espécie, classe e nível sem persistência. A identidade usa duas colunas e a ação de salvar está visível; em mobile colapsa para uma coluna. A conta/jogador/campanha continuam protegidos pelo acesso do servidor.
- **Alterações realizadas:** criado `components/new-character-form.tsx`; `CharacterAbilityGrid` agora aceita valores controlados e reutiliza `abilityModifier`; a rota `personagens/novo` passou a usar o formulário controlado e `useActionState`; `SheetTabShell` preserva o modo de criação sem autosave; `createCharacter` grava dados estruturais iniciais; CSS da aba Identidade, alerta e salvamento foi ajustado; a documentação da tela foi atualizada.
- **Limitações de teste efetivo:** não foi criado personagem de teste nem enviada a ficha Blanca ao banco, conforme restrição. Portanto, a persistência ponta a ponta com dados reais, acesso pela conta do jogador e falha de rede ainda precisam de conferência manual autorizada na homologação.
- **Validação do usuário:** pronta para conferência. Usar o card sem ficha e os dados de referência de Blanca sem confirmar o salvamento até revisar: alinhamento, cabeçalho reativo, modificadores `+2/+0/+2/-1/+2/+1`, condição derivada, botão `Criar ficha`, erro preservando campos, salvamento, recarga, card atualizado e reabertura das abas. Não marcar como concluída nem criar commit até aceite.
- **Commit:** não criar antes do aceite do usuário.

<a id="per-054"></a>

## [ ] PER-054 — Consolidar criação de ficha no editor completo

- **Status:** Em validação
- **Origem:** Correção de fluxo solicitada pelo usuário em 16/11/2026.
- **Spec afetada:** [Gerenciamento de aventureiros](../spec/screens/adventurer-management.md), [Ficha do aventureiro](../spec/screens/character-sheet.md) e [navegação do Mestre](../spec/system/master-navigation.md).
- **Objetivo:** substituir o direcionamento da tela legada “Forjar ficha” pelo editor completo já utilizado pela ficha, preservando o jogador e a campanha iniciadores.
- **Escopo:** consolidar a rota `/mestre/personagens/novo` no shell da ficha, pré-selecionar e proteger o jogador do card, persistir somente no envio final e redirecionar para a ficha completa criada.
- **Não inclui:** nova identidade visual, remoção prematura de componentes, mudança de banco/migration ou alteração de módulos operacionais existentes.
- **Critérios de aceite:** criar a partir de conta existente ou nova conta abre o editor correto; cancelar não cria registros; salvar cria uma única ficha na campanha e para o jogador corretos; o card passa a abrir “Ver ficha”; fichas existentes continuam abrindo no editor completo.
- **Verificações:** `npx tsc --noEmit` passou; `npm test -- --run` passou com 11 arquivos e 31 testes; `npm run build` passou; `git diff --check` passou com os avisos de conversão LF/CRLF já existentes. A investigação confirmou que o card apontava para `/campanhas/[id]/mestre/personagens/novo`, cuja implementação era a tela legada “Forjar ficha”; a ficha completa existente está em `/campanhas/[id]/mestre/personagens/[characterId]` e usa `SheetTabShell`, `CharacterAbilityGrid`, `SheetDetailsEditor` e `CharacterFeatureCatalog`. Nenhum banco, endpoint ou dado existente foi alterado.
- **Revisão lógica:** `/novo` valida sessão, campanha, permissão `manage` e membro PLAYER ativo antes de renderizar. O `ownerUserId` é capturado do contexto do card, exibido como somente leitura e usado pelo Server Action fechado na rota; o valor enviado pelo cliente não substitui esse contexto. `SheetTabShell autosave={false}` impede chamadas de autosave com o identificador fictício `novo`; a criação só chama `createCharacter` no submit final e então redireciona para a ficha real. Cancelar navega sem escrita. `createCharacter` preserva a transação, exige vínculo ativo, grava atributos/overrides/features iniciais e mantém User, CampaignMember e Character distintos. O editor existente por ID não foi removido nem alterado nos módulos operacionais.
- **Alterações realizadas:** a rota legada foi substituída pelo shell da ficha em `app/campanhas/[id]/mestre/personagens/novo/page.tsx`; `SheetTabShell` ganhou a opção explícita `autosave`; `createCharacter` passou a aceitar os dados estruturais iniciais; estilos contextuais foram adicionados em `app/globals.css`; a spec de gerenciamento de aventureiros foi atualizada.
- **Limitação:** equipamento, habilidades e magias operacionais dependem de um `characterId` persistido; a criação mostra as mesmas abas e orienta salvar a identidade antes de abrir os editores completos na ficha criada. Não há criação antecipada ou registro temporário.
- **Validação do usuário:** pronta para conferência. A partir de um card sem ficha, clicar `Criar ficha`, verificar o shell completo, o jogador pré-selecionado e bloqueado, preencher identidade/atributos/condição, testar cancelar e confirmar que nada foi criado; depois salvar, conferir o redirecionamento à ficha completa, recarregar e testar as abas operacionais. Repetir com conta existente e nova conta. Não marcar como concluída nem criar commit até o aceite.
- **Commit:** não criar antes do aceite do usuário.

<a id="per-053"></a>

## [ ] PER-053 — Refinar visual do modal de vinculação de aventureiros

- **Status:** Em validação
- **Origem:** Refinamento visual solicitado pelo usuário em 16/11/2026.
- **Spec afetada:** [Gerenciamento de aventureiros](../spec/screens/adventurer-management.md).
- **Objetivo:** alinhar o modal de vinculação ao design system dos modais de habilidades e conjuração, preservando integralmente seu funcionamento.
- **Escopo:** container, overlay, cabeçalho, abas de modalidade, campos, estados de foco/hover/desabilitado, mensagens e rodapé responsivo.
- **Não inclui:** regras de negócio, banco, autenticação, permissões, endpoints ou alteração do fluxo funcional.
- **Critérios de aceite:** as duas modalidades têm acabamento consistente com os modais aprovados; botão primário dourado, cancelar secundário escuro e vermelho reservado para exclusão; textos sem caixa alta forçada; modal compacto, acessível e sem cortes em telas menores.
- **Verificações:** `npm run prisma:validate` passou; `npx tsc --noEmit` passou; `npm test -- --run` passou com 11 arquivos e 31 testes; `npm run build` passou; `git diff --check` passou com os avisos de conversão LF/CRLF já existentes. Nenhuma alteração de banco, endpoint, autenticação, permissão ou regra de negócio foi feita. A inspeção estrutural comparou o modal com `personal-feature-modal`, `personal-feature-types`, `personal-feature-modal-actions`, `personal-feature-close`, `personal-feature-cancel` e `personal-feature-save`. A inspeção visual no navegador ficou limitada porque a janela disponível não expôs uma árvore/aba controlável do app local; o build confirmou a composição e os estados CSS compilados.
- **Revisão lógica:** o componente continua usando os mesmos estados `open`, `mode`, `busy`, `feedback` e `removeTarget`, os mesmos handlers `submit`/`remove`, endpoints, payloads e `router.refresh()`. As mudanças são somente classes, texto, atributos ARIA e CSS. O modal continua bloqueando ações durante requisição, mostra erros/sucesso, alterna modalidades sem perder autorização e mantém o modal destrutivo separado com botão vermelho.
- **Validação do usuário:** pronta para conferência visual. Abrir Personagens → Vincular aventureiro e conferir ambas as modalidades em desktop e largura móvel; observar título, abas, foco dos campos, rodapé, botão primário dourado, Cancelar escuro e alternância sem alteração do fluxo. Não marcar como concluída nem criar commit até aceite.
- **Commit:** não criar antes do aceite do usuário.

<a id="per-052"></a>

## [ ] PER-052 — Corrigir cadastro, vinculação e exclusão de aventureiros

- **Status:** Em validação
- **Origem:** Correção solicitada para a homologação de cadastro de aventureiros em 16/11/2026.
- **Spec afetada:** [Gerenciamento de aventureiros](../spec/screens/adventurer-management.md), [navegação do Mestre](../spec/system/master-navigation.md) e [segurança e dados](../spec/system/security-and-data.md).
- **Objetivo:** tornar o vínculo de contas e o cadastro de personagens operacionais, transacionais, autorizados e observáveis, incluindo exclusão segura de personagens sem remover a conta do jogador.
- **Escopo:** investigar e corrigir ações de conta existente/nova; feedback de validação, carregamento, sucesso e erro; prevenção de submissão duplicada; criação contextual de ficha; exclusão confirmada; remoção controlada dos dois personagens de homologação identificados; testes de autorização, persistência e integridade.
- **Não inclui:** cadastro automático de Blanca, exclusão global da conta Gustavo, alteração de regras de ficha ou reformulação completa da página.
- **Critérios de aceite:** operações existentes e novas retornam mensagens específicas; criação de conta e vínculo são atômicos; personagem só é criado para membro da campanha; exclusão remove dependências do personagem e preserva o usuário; mestre gerencia e jogador não gerencia; após recarga a listagem permanece correta.
- **Verificações:** `npm run prisma:validate` passou; `npx tsc --noEmit` passou; `npm test -- --run` passou com 11 arquivos e 31 testes; `npm run build` passou; `git diff --check` passou com avisos já existentes de conversão LF/CRLF. A inspeção pré-exclusão confirmou a campanha `A Primeira Fissura`, a conta única Gustavo (`759cc735-bbef-4a1c-8365-829dad0338e7`) e os personagens `530c0acd-4247-4d88-b4cf-4b99aeed603a`/`00d2e11b-7f32-4b2f-a884-338a1a3eb387`. Foram removidos em uma transação: 2 personagens, 5 instâncias de item, 2 recursos, 18 atribuições, 18 entradas pessoais, 8 históricos de conjuração, 2 assets de imagem e 1 vínculo de campanha; não havia features, tokens, attachments ou concentrações. A primeira tentativa excedeu o timeout padrão de 5s e sofreu rollback completo; a repetição com timeout transacional de 20s concluiu. A verificação posterior confirmou que os dois nomes não restam na campanha, Gustavo continua `ACTIVE` e a conta não possui mais vínculo/personagem nessa campanha. Não foi executado DDL, `prisma db push`, reset, DROP, TRUNCATE ou migration.
- **Revisão lógica:** as rotas de vínculo, criação e exclusão revalidam sessão e campanha no servidor; somente proprietário/GM ativo recebe `manage`. Conta existente valida usuário ativo e rejeita vínculo ativo duplicado; conta nova usa `User.create` e `CampaignMember.create` na mesma transação, com hash de senha e tratamento de username duplicado. Criação/edição de ficha não recria nem reativa membro silenciosamente: exige vínculo ativo, mantendo User e Character distintos. A exclusão valida `characterId + campaignId`, registra auditoria antes da remoção, desvincula imagens, remove dependências explícitas e a ficha em transação; o usuário não é excluído. No cliente, modal, estado busy, mensagens específicas e `router.refresh()` cobrem sucesso, erro, recarga e bloqueio de submissão duplicada. Jogador comum não recebe os componentes de gestão e também é negado no servidor. Nenhum segredo ou `passwordHash` é retornado.
- **Causa raiz:** os formulários anteriores eram Server Actions com retorno silencioso em falha de validação; exceções de backend não eram apresentadas; o vínculo existente usava `upsert`, então uma duplicidade podia parecer sucesso sem mudança observável; a tela não tinha ação de exclusão nem feedback de operação.
- **Alterações realizadas:** criada a rota `POST /api/campaign-members`; criada a rota `DELETE /api/characters/[characterId]`; adicionados `deleteCharacter` e validações de vínculo em `lib/campaign-service.ts`; criada a UI `components/adventurer-management.tsx`; a página da campanha passou a renderizar cartões e modal; estilos foram adicionados em `app/globals.css`; adicionada a spec `spec/screens/adventurer-management.md`.
- **Banco/migrations:** nenhuma migration necessária. Alteração de dados de homologação feita diretamente por transação Prisma controlada após inspeção dos IDs e relacionamentos; não houve alteração de schema.
- **Validação do usuário:** pronta para conferência. Na campanha `A Primeira Fissura`, abrir Personagens e testar: (1) vincular conta existente, (2) usuário inexistente, (3) usuário já vinculado, (4) novo usuário com senha de 12+ caracteres, (5) username duplicado, (6) criar ficha pelo cartão sem ficha, (7) abrir/editar/recarregar a ficha, (8) excluir com confirmação e conferir que a conta permanece. Confirmar também que Mago de Homologação e Krev Zektra não aparecem. Não marcar como concluída nem criar commit até o aceite.
- **Commit:** não criar antes do aceite do usuário.

<a id="per-051"></a>

## [ ] PER-051 — Descanso longo integrado ao motor de conjuração

- **Status:** Em validação
- **Origem:** Correção funcional solicitada pelo usuário em 14/11/2026.
- **Spec afetada:** [Ficha do aventureiro](../spec/screens/character-sheet.md), [Catálogo de habilidades](../spec/screens/character-feature-catalog.md) e [Segurança e dados](../spec/system/security-and-data.md).
- **Objetivo:** persistir descanso longo, recuperar recursos aplicáveis e unificar a concentração entre Condição e Habilidades sem alterar a identidade visual da ficha.
- **Causa raiz:** `ConditionEditor.longRest()` apenas alterava estado local; o autosave genérico não atualizava `character_resources`, não encerrava `character_concentrations` e dependia de campos de PV que estavam ausentes. A aba Condição também lia `overrides.concentration`, enquanto Habilidades lia a tabela persistida do motor. Na homologação posterior, a ficha deixou de abrir porque a página tentou selecionar `character.concentration` com um Prisma Client gerado antes do modelo persistido da Etapa 3; o servidor registrou `PrismaClientValidationError: Unknown field concentration`. A página passou a consultar `character_concentrations` via SQL parametrizado, igual ao endpoint do motor.
- **Implementação:** criada a rota autorizada `POST /api/character-rest`, com transação para `overrides`, recursos, atribuições recuperáveis e concentração; adicionada a operação `PUT` de concentração na rota do motor, mantendo `character_concentrations` como fonte única; o autosave deixou de serializar uma cópia de concentração; a confirmação exibe benefícios dinâmicos, estado `Descansando…`, erro compreensível e bloqueio contra duplicidade; eventos sincronizam as abas após descanso, início, substituição e encerramento.
- **Verificações:** `npm test -- --run` passou com 11 arquivos e 31 testes; `npx tsc --noEmit` e `git diff --check` passaram. O build otimizado havia passado antes da correção da página; a nova tentativa foi bloqueada por `EPERM` no artefato gerado `.next/server/app/api/character-rest`, mantido aberto por processo/OneDrive, não por erro de TypeScript. A instância `next dev` foi reiniciada e a rota autenticada do Mago respondeu HTTP 200 contendo `Mago de Homologação`, sem a tela de falha. No banco real, Mago de Homologação: espaços esgotados `0/4, 0/2` recuperados para `4/4, 2/2`; estado parcial `2/4, 1/2` recuperado para máximo; estado já completo permaneceu máximo. Concentração `Detectar Magia` foi iniciada pela rota, encerrada pelo descanso e permaneceu nula após leitura de recarga. Personagem sem `hpMax` não bloqueou o descanso e retornou `hpConfigured=false`; cenário com HP configurado recuperou `4/12` para `12/12`, PV temporários para `0`, dados de vida `0/3` para `1/3` e exaustão `1` para `0`. A leitura do motor após recarga respondeu HTTP 200 com `4/4` e `2/2`.
- **Revisão lógica:** autorização repete sessão, campanha, personagem e permissão de gerenciamento no servidor. A transação só confirma o sucesso após atualizar todos os grupos; falhas não devem deixar recuperação parcial. Recursos são restaurados até `maximum`, atribuições usam `maxUsesOverride` ou `maxUses`, espaços de magia são identificados pelos registros reais e a concentração é removida da mesma transação. PV máximos ausentes são tratados como impedimento específico desse benefício, não como falha da operação inteira. Descanso curto e conjuração existentes mantiveram seus testes aprovados; nenhuma migration foi necessária.
- **Limitações:** recursos pessoais com recuperação configurada não existem atualmente no Mago de Homologação, portanto a recuperação de `CharacterFeatureAssignment` foi coberta por regra unitária e pela consulta de configuração real dos espaços. A rolagem de dados de vida no descanso curto continua sendo a quantidade declarada pelo fluxo já existente; não foram introduzidos dados aleatórios ou regras de combate.
- **Validação do usuário:** pronta para conferência na ficha do Mago de Homologação: abrir Condição, verificar o resumo do descanso longo, confirmar com espaços esgotados, conferir `4/4` e `2/2` em Habilidades, recarregar, e alternar a concentração entre as abas. Não marcar como concluída nem criar commit até o aceite.
- **Commit:** não criar antes do aceite do usuário.

<a id="per-050"></a>

## [ ] PER-050 — Motor de conjuração da ficha

- **Status:** Em validação
- **Origem:** Etapa 3 — Motor de Conjuração, solicitada pelo usuário em 14/11/2026.
- **Spec afetada:** [Ficha do aventureiro](../spec/screens/character-sheet.md), [Catálogo de habilidades](../spec/screens/character-feature-catalog.md) e [Segurança e dados](../spec/system/security-and-data.md).
- **Objetivo:** integrar à aba Habilidades & magia um motor independente de conjuração 5e 2014, com validação no servidor, consumo idempotente de espaços, rituais, concentração, persistência e histórico técnico.
- **Escopo:** resumo calculado, espaços convencionais e de Magia de Pacto, ajustes manuais do Mestre, confirmação de conjuração, truques, níveis superiores, preparação/conhecimento conforme dados disponíveis, rituais, concentração manual e histórico.
- **Não inclui:** combate completo, rolagens, dano/cura/condições automáticos, descanso automático, consumo de inventário, progressão/multiclasse completa ou reformulação visual.
- **Critérios de aceite:** operações autorizadas apenas para a ficha/campanha correta; confirmação sem consumo antecipado; concorrência não produz valores negativos nem duplicidade; truques e rituais válidos não consomem espaços; magia normal consome exatamente um espaço compatível; concentração e histórico persistem após recarga; valores do Mago de Homologação resultam em CD 13, ataque +5, preparo 6, espaços 4/2.
- **Verificações:** a reprodução inicial no Aiven com Mago de Homologação/Detectar Magia confirmou HTTP 400 genérico; a exceção original foi Prisma `P2010`, PostgreSQL `42P01`, relação `character_concentrations` inexistente. O banco legado não possui `_prisma_migrations`, portanto `prisma migrate status` informa que ele não é gerenciado por Prisma Migrate; foi criado snapshot lógico local dos dados afetados e aplicada `prisma/migrations/20261114_spellcasting_engine/migration.sql` com `npx prisma db execute --schema ./schema.prisma --file ./prisma/migrations/20261114_spellcasting_engine/migration.sql`. A validação direta confirmou as duas tabelas, colunas, índices, FKs, `gen_random_uuid()` e privilégios de SELECT/INSERT/UPDATE. A homologação real A–D passou: Ilusão Menor sem consumo, Armadura Arcana consumiu 1 espaço e não iniciou concentração, Detectar Magia consumiu 1 espaço e ativou concentração, e a falha com slot indisponível não criou histórico nem alterou concentração. Estado final persistido: slot de 1º nível `2/4`, concentração `Detectar Magia`, histórico com exatamente 3 registros. Reenvio da mesma `idempotencyKey` retornou `200 duplicate=true`, mantendo 3 registros; leitura após recarga retornou `200` com a concentração e o histórico. `npm test -- --run` passou (10 arquivos, 28 testes); `npx tsc --noEmit`, `npm run build` e `git diff --check` passaram. `npm run lint` continua bloqueado pela ausência de `eslint.config.js/.mjs/.cjs` para ESLint 9. Não foram executados `prisma db push`, reset, DROP ou TRUNCATE.
- **Revisão lógica:** a causa inicial foi o compartilhamento do estado `error`: falhas do carregamento inicial (`GET`), ajuste de espaços e concentração podiam ser renderizadas no `CastModal` antes de qualquer confirmação. O modal agora recebe exclusivamente `operationError`; abertura, cancelamento, fechamento e Escape limpam esse estado. Na execução, também foram corrigidos o `RETURNING` do histórico (`"createdAt"` sem aspa final) e os casts explícitos de UUID/JSONB usados pelo banco legado; sem esses casts o PostgreSQL retornava `42883`/`42804` por comparar ou inserir texto em colunas UUID/JSONB. O endpoint registra código técnico sanitizado no servidor, mapeia ausência de estrutura para mensagem específica e valida sessão, campanha, personagem, assignment, elegibilidade e slot. A transação atualiza slot, concentração e histórico atomicamente; a chave única e a checagem antecipada de idempotência impedem duplicidade. A abertura não altera banco nem cria histórico.
- **Limitações:** o ambiente remoto é um banco legado/manual, não gerenciado por Prisma Migrate; por isso a aplicação controlada da migration foi feita com `prisma db execute`, após snapshot lógico local, preservando os dados existentes. O snapshot está em `C:\Users\RODRIG~1\AppData\Local\Temp\grimorio-spellcasting-backup-1794706004465.json` e não contém credenciais. O escalonamento continua descritivo quando salvo como texto; não há consumo de componentes, descanso, combate, dano ou multiclasse completa.
- **Validação do usuário:** pronta para conferência. No Mago de Homologação, conferir a execução real de Ilusão Menor, Armadura Arcana e Detectar Magia, o estado persistido `2/4`, a concentração ativa de Detectar Magia, os 3 registros de histórico e o reenvio idempotente sem duplicação. Não marcar como concluída nem criar commit até o aceite.
- **Commit:** não criar antes do aceite do usuário.

<a id="per-049"></a>

## [x] PER-049 — Correções de homologação de Habilidades & Magia

- **Status:** Concluída
- **Origem:** Etapa 2.1 solicitada pelo usuário em 14/11/2026.
- **Spec afetada:** [Ficha do aventureiro](../spec/screens/character-sheet.md) e [Catálogo de habilidades](../spec/screens/character-feature-catalog.md).
- **Objetivo:** corrigir densidade, controles e coerência dos formulários da Etapa 2 sem redesenhar a listagem aprovada.
- **Escopo:** isolamento de margens/gaps; checkboxes; seletores; tempo de conjuração; componentes V/S/M; escolas; recurso; comprovação funcional e visual.
- **Não inclui:** DDL/migração, motor de conjuração, consumo automático de espaços, descanso automatizado ou novos módulos.
- **Verificações:** `npm test -- --run` passou (24 testes), `npx tsc --noEmit` e `npm run prisma:validate` passaram. A abertura da ficha e a listagem foram conferidas no navegador; nenhuma DDL ou migração foi executada.
- **Revisão lógica:** margens globais de `label` foram isoladas do grid do formulário; o conteúdo central do modal rola sem sobrepor cabeçalho/rodapé. Componentes V/S/M, material, custo opcional, consumo e gatilho de reação persistem no JSON `rules`, preservando a string legado `components` para entradas antigas. Recurso mantém nome/origem/uso/recuperação/descrição no fluxo estrutural e a validação de usos segue no servidor.
- **Validação do usuário:** aprovada pelo usuário em 14/11/2026.
- **Commit:** pendente neste item.

<a id="per-048"></a>

## [ ] PER-048 — Cadastro, edição e integridade de Habilidades & Magia

- **Status:** Em validação
- **Origem:** Etapa 2 solicitada pelo usuário em 14/11/2026.
- **Spec afetada:** [Ficha do aventureiro](../spec/screens/character-sheet.md) e [Catálogo de habilidades](../spec/screens/character-feature-catalog.md).
- **Objetivo:** finalizar o fluxo autorizado de adicionar da biblioteca, criar, editar e remover registros pessoais, preservando a separação entre definições globais e estado individual da ficha.
- **Escopo:** validações de backend e frontend por tipo; edição de registros pessoais; vínculo/desvínculo de entradas da biblioteca; formulários contextuais; correção de checkbox/densidade; limites e integridade de usos; homologação de persistência e isolamento.
- **Não inclui:** migração/DDL, motor de conjuração, consumo automático de espaços, regras completas de aquisição/progressão ou alteração de módulos fora de Personagem/Habilidades.
- **Critérios de aceite:** registros pessoais podem ser criados/editados/removidos; entradas globais são vinculadas/desvinculadas sem alterar a definição; truques persistem em nível 0 sem ritual/preparação; magias validam nível/usos; ações de outra campanha/personagem são negadas no servidor.
- **Verificações:** `npm test -- --run` passou (9 arquivos, 24 testes, incluindo validação de truque e limites de usos); `npx tsc --noEmit`, `npm run prisma:validate`, `npm run build` e `git diff --check` passaram. `npm run lint` continua bloqueado pela ausência de `eslint.config.js/.mjs/.cjs` exigido por ESLint 9. A inspeção visual local confirmou formulário de Truque sem nível/ritual/preparo, checkbox de usos com 18 px, preparo de magia como estado individual, modal de edição e estado vazio da Biblioteca; não foram criados, vinculados nem removidos dados de homologação. Não foram executados DDL, `prisma db push`, reset, DROP ou TRUNCATE.
- **Revisão lógica:** POST cria definição pessoal e vínculo na mesma transação após conferir sessão, permissão de gerenciamento, campanha e personagem. PATCH estrutural filtra campanha, personagem e `ownerCharacterId`, portanto não edita definição global nem registro de outra ficha; PATCH de preparo/usos é filtrado pelo vínculo, campanha e personagem. DELETE de pessoal só alcança a definição do próprio personagem e o cascade remove seu vínculo; o desvínculo da Biblioteca usa a rota de assignment e preserva a definição global. A Biblioteca consulta apenas `ownerCharacterId: null`; o estado de preparo é mantido em `CharacterFeatureAssignment`. Falhas restauram o preparo otimista e mostram mensagem; formulários conservam valores após erro. Truques são normalizados para nível 0 sem ritual/preparo; magias exigem nível 1–9; usos atuais não superam o máximo. Recursos não recebem ativação. Não há transmissão de segredo ou acesso a conteúdo de outra campanha.
- **Limitações:** não há entrada global de Biblioteca na campanha de homologação atual, por isso o vínculo real foi coberto pela rota e pela inspeção do estado vazio, sem criar dados de teste. Consumo/restauração operacional de usos, limite mecânico de magias preparadas e motor de conjuração permanecem fora do escopo.
- **Validação do usuário:** pronta para conferência; na ficha do Mago de Homologação, abra Habilidades, confira os checkboxes de preparo e o resumo de espaços. Em `Adicionar`, selecione Truque e confirme que não há nível, ritual ou preparação; selecione Magia e valide nível 1–9, ritual e preparação; selecione Recurso e confirme ausência de ativação. Edite um registro pessoal pelo detalhe e teste a confirmação de remoção. Quando houver entradas globais na Biblioteca, vincule e desvincule uma para confirmar que a definição global permanece intacta.
- **Commit:** não criar antes do aceite do usuário.

<a id="per-047"></a>

## [ ] PER-047 — Redesign da aba Habilidades & Magia

- **Status:** Em validação
- **Origem:** solicitação do usuário em 14/11/2026.
- **Spec afetada:** [Ficha do aventureiro](../spec/screens/character-sheet.md).
- **Objetivo:** substituir a composição fixa em quadrantes por uma consulta compacta, contextual e escalável para habilidades, truques, magias e recursos, preservando dados e operações atuais.
- **Escopo:** Etapa 1.1: corrigir espaçamento global, distribuir o resumo em estatísticas/slots, liberar a largura real das linhas, exibir indicadores mecânicos existentes, compactar filtros e cadastro, e manter seções, detalhes, persistência e acessibilidade da entrega anterior.
- **Não inclui:** nova arquitetura de conjuração, DDL/migração, recuperação automática de recursos, regras novas de D&D 2024, artes externas ou alterações nos módulos de Arsenal/Equipamento.
- **Critérios de aceite:** Krev não mostra grandes áreas vazias; o mago tem repertório agrupado por nível e com efeitos visíveis; preparação e usos continuam persistindo; detalhes são acessíveis sem expandir toda a listagem; filtros irrelevantes ficam ocultos; nenhum dado ou autorização existente é alterado.
- **Implementação:** o refinamento final dividiu o resumo em estatísticas e espaços, manteve círculos de tamanho fixo, removeu o `max-width` efetivo que limitava as descrições, adicionou indicadores discretos de concentração/ritual, retirou repetição de reação/ação bônus, compactou gaps do toolbar/formulário e adicionou `Possui usos limitados` para habilidades. O escalonamento agora diferencia nível do personagem e espaço superior. O tempo de conjuração de Encontrar Familiar permanece corrigido para 1 hora.
- **Verificações:** `npx tsc --noEmit`, `npm test -- --run` (8 arquivos, 21 testes), `npm run prisma:validate`, `npm run build` e `git diff --check` passaram. `npm run lint` permanece bloqueado porque o repositório não possui `eslint.config.js/.mjs/.cjs` compatível com ESLint 9. A inspeção no navegador confirmou resumo horizontal, espaços reais `3/4` e `1/2`, descrições usando a largura disponível, flags de concentração/ritual, seções recolhíveis, detalhe sem duplicação e formulário contextual de habilidade sem usos até ativar o controle. Krev confirmou somente Habilidades, sem resumo/painéis vazios e sem X de exclusão direto. Não foram executados DDL, `prisma db push`, reset, DROP ou TRUNCATE.
- **Revisão lógica:** leituras continuam escopadas por `campaignId`, `characterId` e `ownerCharacterId`; `CharacterResource` é lido pelo personagem da rota e apenas slots persistidos são exibidos. As rotas existentes de criação, preparação/usos e remoção não foram ampliadas para outro personagem. O checkbox de usos só altera o payload da criação; registros existentes com usos continuam compatíveis. Filtros seguem derivados dos registros presentes, grupos vazios não renderizam e Escape fecha modais sem alterar dados. Nenhuma informação de outra campanha ou segredo é enviado ao cliente.
- **Limitações:** edição estrutural de registros existentes ainda não existe no contrato atual e não foi criado botão fictício; recuperação/consumo automático, limite persistente de magias preparadas e regras completas de conjuração continuam fora do escopo. A validação automatizada disponível não permitiu alternar viewport do navegador para exatamente 1366×768, 1440×900 e 1920×1080; foi validado o layout estreito disponível e a regra CSS desktop por inspeção.
- **Validação do usuário:** pronta para conferência; abrir Krev Zektra e Mago de Homologação, selecionar Habilidades, conferir resumo dividido, círculos `3/4` e `1/2`, descrições largas, flags discretas, seções recolhíveis, ausência de X direto, filtros, detalhes e `Encontrar Familiar` em `1 hora`. Abrir `Adicionar`, selecionar Habilidade e conferir que usos só aparecem após `Possui usos limitados`; testar Truque, Magia e Recurso e confirmar o rodapé durante a rolagem.
- **Commit:** não criar antes do aceite do usuário.

<a id="per-046"></a>

## [ ] PER-046 — Preparação de dados para auditoria de Habilidades & Magia

- **Status:** Em validação
- **Origem:** solicitação do usuário em 14/11/2026.
- **Spec afetada:** [Ficha do aventureiro](../spec/screens/character-sheet.md).
- **Objetivo:** disponibilizar dados representativos de habilidades, truques, magias e recursos para avaliar a aba atual, sem alterar layout, arquitetura ou regras.
- **Escopo:** Krev Zektra com cinco habilidades de D&D 5e 2014; personagem temporário “Mago de Homologação”, nível 3, com truques, magias de 1º/2º nível, seis magias preparadas e espaços de magia quando suportados; operações idempotentes e sem exclusão de dados existentes.
- **Não inclui:** redesign, novos componentes, mudança de schema/DDL, alteração de regras, exclusão de dados existentes ou commit antes do aceite.
- **Critérios de aceite:** os dois personagens exibem os registros solicitados na aba Habilidades & magia; o mago é identificável como temporário; não há duplicação ao repetir a preparação; limitações de representação ficam registradas.
- **Implementação:** a página da campanha agora expande todas as fichas de cada jogador em cartões independentes; antes, usava apenas `member.user.characters[0]`, ocultando fichas adicionais do mesmo jogador. O contador e os rótulos continuam no mesmo layout, mas passam a refletir os cartões de personagem efetivamente exibidos.
- **Verificações:** consulta inicial confirmou Krev Zektra como único personagem existente, sem habilidades, atribuições ou recursos. Após a preparação, Krev possui 5 habilidades e Arma de Sopro com 1/1 uso; Mago de Homologação possui 3 truques, 10 magias (8 de 1º nível e 2 de 2º nível), 6 preparadas, INT 16, CON 14 e bônus de proficiência +2; recursos `SPELL_SLOT_1` 3/4 e `SPELL_SLOT_2` 1/2. A preparação foi repetida e as contagens permaneceram 5 e 13, sem duplicação. O diagnóstico confirmou que ambos pertencem ao mesmo jogador e que a lista antiga renderizava somente o primeiro. `npx tsc --noEmit` passou; `git diff --check` passou, apenas com avisos de conversão LF/CRLF já existentes; não foram executados comandos de DDL, `prisma db push`, reset, DROP ou TRUNCATE.
- **Revisão lógica:** os registros foram gravados como entradas pessoais vinculadas à campanha e ao personagem, com atribuição única por personagem/entrada; a repetição usa atualização/upsert e preserva a cardinalidade. Krev recebeu somente as cinco habilidades solicitadas, sem inventar escolhas de Especialização. O mago foi marcado no nome, antecedente e override como temporário/não oficial; seus atributos e bônus foram registrados sem alterar regras globais. Os seis preparados misturam níveis 1 e 2. A tabela de recursos foi preenchida sem alterar o schema, mas não é consultada pela aba atual. A correção da lista lê todos os personagens já escopados pela campanha e não altera autorização, persistência ou vínculo de usuário.
- **Limitações:** a implementação atual não possui um campo separado para ativação “Condicional” além de texto livre, não expõe uma visualização de detalhes/editável dedicada para os registros e não renderiza `CharacterResource` na aba Habilidades & magia. O modelo de atribuição diferencia preparada/não preparada para magias, mas não cria uma distinção adicional de “conhecida” versus “preparada”; todos os registros cadastrados são atribuições da ficha. Os efeitos, componentes, salvaguardas e escalonamentos foram preservados em `rules` como dados descritivos; não foram criados cálculos ou automações de regras.
- **Validação do usuário:** recarregar `A Primeira Fissura` e conferir dois cartões em Personagens — Krev Zektra e Mago de Homologação — e abrir o segundo. Depois observar na aba Habilidades & magia os grupos Habilidades/Truques/Magias, os níveis 1 e 2, as seis caixas Preparada, o contador 1/1 de Arma de Sopro, exclusão/uso e a ausência visual dos espaços de magia. Não iniciar redesign nesta etapa.
- **Commit:** não criar antes do aceite do usuário.

<a id="per-045"></a>

## [x] PER-045 — Correção definitiva do layout dos slots de equipamento

- **Status:** Concluída
- **Origem:** task solicitada pelo usuário em 14/11/2026.
- **Spec afetada:** [Ficha do aventureiro](../spec/screens/character-sheet.md).
- **Objetivo:** eliminar sobreposição e transbordamento de títulos, nomes e textos auxiliares nos slots, sem alterar regras ou interações de equipamento.
- **Escopo:** investigação do DOM e estilos computados; fluxo interno de slots corporais, iluminação e mãos; estado reservado de arma de duas mãos; validação visual dos cinco cenários solicitados.
- **Não inclui:** modais, catálogo, drag-and-drop, regras de equipamento, dados cadastrados, outros módulos, Habilidades, commit ou push.
- **Critérios de aceite:** cada slot mantém título, arte/ícone, nome/estado e auxiliar dentro das bordas; slots de um conjunto têm dimensões consistentes; o estado reservado não repete a imagem da arma nem ultrapassa a borda.
- **Implementação:** a causa era a combinação de alturas fixas (`66–70px`), padding em `border-box`, grid interno com altura mínima incompatível e `overflow: visible`; o conteúdo reservado exigia uma quarta linha visual além do espaço disponível. Os slots agora usam fluxo grid interno explícito, `min-width: 0`, `overflow: hidden`, áreas de arte com dimensões controladas e alturas próprias para slots corporais/iluminação e conjuntos de mãos. A mão secundária reservada exibe ícone de bloqueio, `Reservada` e `Arma de duas mãos`.
- **Revisão lógica:** somente a marcação visual do slot e CSS foram alterados. Não houve alteração nos handlers de clique, drag-and-drop, compatibilidade, canonicalização, persistência, peso ou dados. A inspeção computada confirmou que todos os descendentes dos 13 slots terminam dentro do retângulo do botão; os quatro slots de mãos do mesmo conjunto compartilham `94px` no desktop, e os estados vazio, iluminação e reservado permanecem no fluxo sem overflow.
- **Verificações:** navegador local com Krev Zektra: conferidos visualmente slot corporal vazio, iluminação vazia, mão principal equipada, mão secundária vazia e mão secundária reservada; screenshot dos slots e conjuntos capturado. A inspeção computada confirmou `overflow: hidden` nos slots e todos os descendentes terminando dentro do retângulo do respectivo botão. `npx tsc --noEmit` (passou); `npm test -- --run` (8 arquivos, 21 testes passaram); `npm run prisma:validate` (passou); `npm run build` (passou com Next.js 16.4.6); `git diff --check` (passou, somente avisos LF/CRLF). `npm run lint` permanece bloqueado pela ausência de `eslint.config.js/.mjs/.cjs` compatível com ESLint 9. O servidor local foi reiniciado e `http://localhost:3000` respondeu HTTP 200.
- **Validação do usuário:** aprovada pelo usuário em 14/11/2026.
- **Commit:** será registrado nesta etapa após o aceite.

<a id="per-044"></a>

## [ ] PER-044 — Finalização da aba Equipamento

- **Status:** Em validação
- **Origem:** task solicitada pelo usuário em 14/11/2026.
- **Spec afetada:** [Ficha do aventureiro](../spec/screens/character-sheet.md).
- **Objetivo:** corrigir a estrutura interna dos slots e reutilizar o modal de inspeção nos detalhes do catálogo, preservando os ajustes visuais aprovados.
- **Escopo:** três regiões internas dos slots; detalhe de catálogo em modal somente leitura; retorno ao catálogo preservando contexto; investigação do dano da Rapieira; homologação dos fluxos de inventário e equipamento.
- **Não inclui:** novos recursos, reconstrução da aba, alteração de regras de compatibilidade, outros módulos, Habilidades, alteração de dados, commit ou push.
- **Critérios de aceite:** slots sem sobreposição; catálogo sem painel de detalhes abaixo da lista; modal de catálogo sem localização/ações operacionais; conjuntos e peso persistentes após recarga.
- **Implementação:** os slots corporais e de conjuntos passaram a compartilhar três regiões internas estáveis — título, área de arte/ícone e nome ou `Vazio` — com altura, espaçamento e alinhamento uniformes. O catálogo deixou de renderizar um painel de detalhes abaixo da lista: a lupa reutiliza o modal de inspeção existente em modo somente leitura, sem localização, estado ou ações operacionais, e `Voltar ao catálogo` fecha apenas a inspeção, preservando pesquisa, filtro, quantidades e lista.
- **Revisão lógica:** a mudança de inspeção é somente de apresentação e estado local; não cria instâncias, não altera quantidades, peso, equipamento ou compatibilidade. Fechar pelo `X` e retornar pelo botão limpam o item consultado sem fechar indevidamente o catálogo. A estrutura dos slots não altera os destinos nem a canonicalização de drag-and-drop. Consulta somente leitura ao banco confirmou que `Rapieira.effectsConfig.damage` contém literalmente `"1d8 + 2"`, enquanto o Arco Curto contém `"1d6"`; portanto o `+2` é um bônus intrínseco/manual cadastrado no modelo do Arsenal, não um modificador de Krev Zektra. Nenhum dado foi sobrescrito.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (8 arquivos, 21 testes passaram); `npm run prisma:validate` (passou); `npm run build` (passou com Next.js 16.4.6); `git diff --check` (passou, somente avisos LF/CRLF). `npm run lint` continua bloqueado pela ausência de `eslint.config.js/.mjs/.cjs` compatível com ESLint 9. No navegador local, a ficha de Krev Zektra foi recarregada e confirmou CA 13, Arco Curto no Conjunto 1 ocupando as duas mãos, Rapieira no Conjunto 2, 14 Flechas e carga 4,7/150 lb. O catálogo foi aberto, a lupa exibiu o modal somente leitura com imagem, propriedades, dano e botão `Voltar ao catálogo`, sem localização/estado/ações; o retorno preservou a listagem e os controles. Screenshots foram capturados dos estados equipados e do modal.
- **Validação do usuário:** pendente; conferir visualmente os slots ocupados/vazios e o fluxo lupa → modal somente leitura → `Voltar ao catálogo`.
- **Commit:** não criar nesta etapa, conforme solicitação.

<a id="per-043"></a>

## [ ] PER-043 — Correções pontuais de CSS e encerramento da aba Equipamento

- **Status:** Em validação
- **Origem:** task solicitada pelo usuário em 14/11/2026.
- **Spec afetada:** [Ficha do aventureiro](../spec/screens/character-sheet.md).
- **Objetivo:** corrigir exclusivamente a centralização dos ícones do catálogo, o alinhamento do modal de consumíveis e a estrutura interna dos slots.
- **Escopo:** seletores específicos de botões de ícone; label separado da linha de quantidade; alinhamento vertical de controles; área de arte comum em slots ocupados/vazios; investigação somente leitura do dano da Rapieira.
- **Não inclui:** reconstrução da ficha, alteração de drag-and-drop, novos recursos, Habilidades, outros módulos, alteração de dados, commit ou push.
- **Critérios de aceite:** ícones centralizados visualmente; controles de consumo em uma única linha; slots ocupados e vazios com a mesma estrutura vertical; Arco Curto e Rapieira persistem nos conjuntos corretos após recarga.
- **Implementação:** a regra global que forçava `display: grid`, colunas e alinhamento à esquerda foi neutralizada por seletores específicos dos botões de catálogo; os ícones agora usam uma área `inline-flex` de 40×40 px com símbolo único centralizado e nomes acessíveis. O label `Quantidade` foi separado da linha de consumo, que contém apenas stepper, espaçamento flexível, Consumir e Descartar; ajuste de estoque e Fechar permanecem na linha secundária. Slots ocupados e vazios passaram a compartilhar uma área de arte de 38 px antes do nome/estado.
- **Revisão lógica:** não houve alteração de drag-and-drop, conjuntos, compatibilidade, actions ou dados. O overlay e os ajustes são apenas visuais. Consulta somente leitura confirmou `Rapieira.effectsConfig.damage = "1d8 + 2"` e `Arco Curto.effectsConfig.damage = "1d6"`; o `+2` é parte do dano base personalizado cadastrado no modelo, não modificador derivado de Krev Zektra. Nenhuma atualização no Arsenal foi feita.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (8 arquivos, 21 testes passaram); `npm run prisma:validate` (passou); `npm run build` (passou com Next.js 16.4.6); `git diff --check` (passou, apenas avisos LF/CRLF). `npm run lint` permanece bloqueado pela ausência de `eslint.config.js/.mjs/.cjs` para ESLint 9. No navegador, screenshots confirmaram ícones únicos centralizados, modal alinhado, slots com Arco Curto/Rapieira e reserva da mão secundária; após recarregar, o estado persistiu.
- **Validação do usuário:** pendente; conferir os screenshots/estado final e, se desejado, repetir a substituição com confirmação nativa interativa.
- **Commit:** não criar nesta etapa, conforme solicitação.

<a id="per-041"></a>

## [ ] PER-041 — Refinamento final de UX e consistência do Equipamento

- **Status:** Em validação
- **Origem:** task solicitada pelo usuário em 14/11/2026.
- **Spec afetada:** [Ficha do aventureiro](../spec/screens/character-sheet.md).
- **Objetivo:** corrigir o feedback visual de armas de duas mãos, padronizar o arraste e concluir o refinamento visual do modal de consumíveis, mochila e catálogo.
- **Escopo:** destaque por conjunto durante drag-and-drop; DragOverlay compacto único; ações horizontais de consumíveis; ajuste de estoque progressivo; barra horizontal da mochila; catálogo vertical compacto; conversão visual de alcance para metros; documentação da origem do dano cadastrado da Rapieira.
- **Não inclui:** aba Habilidades, reconstrução da ficha, combate, alteração de schema/DDL, outros módulos, commit ou push.
- **Critérios de aceite:** conjuntos de duas mãos são destacados como unidade; drag visual consistente para mochila e slots; controles de consumível alinhados; mochila e catálogo compactos; alcance exibido em português; dados mecânicos preservados.
- **Implementação:** o feedback de drag de arma de duas mãos passou a ser calculado por conjunto: verde quando livre, âmbar quando exige substituição e atenuado quando incompatível; qualquer área válida canonicaliza para o slot de duas mãos do conjunto. Mochila e slots equipados usam um DragOverlay compacto comum com imagem, nome e quantidade. O modal de consumíveis mantém uma única linha de consumo com controles de 38 px e revela `Ajustar estoque` somente sob demanda, com campo de nova quantidade e `Salvar`. A barra da mochila mantém título/contagem, busca e filtro na mesma linha em desktop. O catálogo foi convertido em lista vertical horizontal com imagem de 52 px, dados, quantidade e ações por ícone com tooltip. Alcances em pés são exibidos em metros (`24 m / 96 m`), sem alterar o cadastro mecânico.
- **Revisão lógica:** a canonicalização e a validação do servidor continuam compartilhadas; conflito de substituição não é contornado pelo destaque visual. O DragOverlay não cria instância nem altera peso. O ajuste manual usa estado distinto do consumo e preserva validações/persistência existentes. As mudanças CSS são limitadas às classes da aba Equipamento e preservam o breakpoint responsivo; nenhuma ação do catálogo ou do modal foi removida. O `1d8 + 2` da Rapieira permanece leitura direta do `effectsConfig.damage` cadastrado, sem cálculo automático de modificador do personagem.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (8 arquivos, 21 testes passaram); `npm run prisma:validate` (passou); `npm run build` (passou com Next.js 16.4.6); `git diff --check` (passou, apenas avisos LF/CRLF). `npm run lint` permanece bloqueado pela ausência de `eslint.config.js/.mjs/.cjs` para ESLint 9. No navegador local, screenshots confirmaram o modal de Flecha alinhado, ajuste progressivo, catálogo horizontal e alcance `24 m / 96 m`; estado original de 14 Flechas e 4,7 lb foi preservado. A API de navegador disponível não expõe `dragTo`/drag-and-drop HTML5 automatizável; o gesto de arraste fica para conferência manual.
- **Validação do usuário:** pendente; conferir destaque verde/âmbar por conjunto durante o arraste, DragOverlay de mochila e slots, barra horizontal da mochila, ações do catálogo e alinhamento final do modal de consumíveis.
- **Commit:** não criar nesta etapa, conforme solicitação.

<a id="per-042"></a>

## [ ] PER-042 — Polimento e homologação final da aba Equipamento

- **Status:** Em validação
- **Origem:** task solicitada pelo usuário em 14/11/2026.
- **Spec afetada:** [Ficha do aventureiro](../spec/screens/character-sheet.md).
- **Objetivo:** aplicar somente o polimento final de arraste, modal de consumíveis e catálogo, preservando a estrutura aprovada.
- **Escopo:** DragOverlay de 180 px; alinhamento de controles; ações secundárias de estoque; centralização dos ícones do catálogo; investigação do dano cadastrado; homologação funcional com Krev Zektra.
- **Não inclui:** Habilidades, novos componentes estruturais, outros módulos, alteração de dados personalizados, commit ou push.
- **Implementação:** o DragOverlay foi reduzido para 180 px e mantém conteúdo centralizado; o modal separa linha principal de consumo e linha secundária de estoque/fechamento; os ícones do catálogo têm tamanho, alinhamento, tooltip e nomes acessíveis uniformes; o feedback de duas mãos continua aplicado ao conjunto inteiro. A consulta somente leitura confirmou que `Rapieira.effectsConfig.damage = "1d8 + 2"` e `Arco Curto.effectsConfig.damage = "1d6"`; ambos são danos base cadastrados nos modelos, sem cálculo automático de atributo do personagem. O valor personalizado da Rapieira foi preservado.
- **Revisão lógica:** nenhuma alteração foi feita no schema, nas actions de autorização, na regra de peso, na canonicalização ou na persistência. As operações inválidas continuam protegidas pelo servidor; o overlay é apenas visual. A homologação confirmou Arco Curto no Conjunto 1, mão secundária reservada, Rapieira no Conjunto 2, 16 unidades na mochila e carga 4,7/150 lb. A confirmação nativa de substituição bloqueou a automação antes de confirmar/cancelar o diálogo, sem evidência segura do resultado.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (8 arquivos, 21 testes passaram); `npm run prisma:validate` (passou); `npm run build` (passou com Next.js 16.4.6); `git diff --check` (passou, somente avisos LF/CRLF). `npm run lint` continua bloqueado pela ausência de `eslint.config.js/.mjs/.cjs` para ESLint 9. Screenshots do navegador confirmaram equipamento efetivamente aplicado, reserva da mão secundária, modal alinhado e catálogo horizontal.
- **Validação do usuário:** pendente; conferir confirmação/cancelamento da substituição em navegador interativo e recarregamento final.
- **Commit:** não criar nesta etapa, conforme solicitação.

<a id="per-040"></a>

## [ ] PER-040 — Correções finais de interação da aba Equipamento

- **Status:** Em validação
- **Origem:** task solicitada pelo usuário em 14/11/2026.
- **Spec afetada:** [Ficha do aventureiro](../spec/screens/character-sheet.md).
- **Objetivo:** corrigir o mapeamento entre áreas visuais de drop e slots persistidos, concluir a integridade de munições e compactar os controles sem redesenhar a ficha.
- **Escopo:** destinos visuais de armas de duas mãos e canonicalização; rapieira em mão secundária; confirmação de substituição; peso fracionário de flechas; modal de consumíveis; ausência centralizada de `null`/`undefined`; contagem compreensível da mochila; catálogo horizontal e detalhes com retorno.
- **Não inclui:** sistema completo de combate, aba Habilidades, schema/DDL, redesenho da estrutura principal, commit ou push.
- **Critérios de aceite:** Arco Curto arrasta para a área de qualquer conjunto vazio/ocupado e persiste como duas mãos; mão secundária fica reservada; 14 flechas pesam 0,7 lb e o total esperado é 4,7 lb; consumo, descarte, reposição e recarga preservam quantidades; nenhum `null`/`undefined` aparece; catálogo e mochila permanecem compactos.
- **Implementação:** os destinos visuais de mão agora aceitam armas de duas mãos e a ação canonicaliza o alvo para `PRIMARY_TWO_HANDS`/`SECONDARY_TWO_HANDS`; a validação persistida continua rejeitando incompatibilidades e a substituição pede confirmação. O modal de consumíveis separa quantidade a consumir/descartar da nova quantidade total, atualiza carga de forma otimista e permite restaurar uma pilha esgotada. O catálogo mantém cards horizontais compactos, quantidade por item e detalhes com retorno; a mochila oculta esgotados e exibe tipos/unidades reais. Pesos e textos de feedback foram corrigidos, incluindo Flecha 0,05 lb e estado sem enum/null.
- **Revisão lógica:** a regra de drop é compartilhada entre destaque, ação do modal e action do servidor; uma arma de duas mãos continua uma única instância e reserva visualmente a mão secundária. Consumo, descarte e ajuste validam inteiros e saldo no servidor; a atualização otimista tem rollback e a reposição reaproveita a instância esgotada. A carga é recalculada por peso unitário × quantidade, sem duplicação. O ajuste explícito de total não é confundido com o valor consumido/descartado. Não houve DDL, alteração de autorização, combate ou aba Habilidades.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (8 arquivos, 21 testes passaram); `npm run prisma:validate` (passou); `npm run build` (passou com Next.js 16.4.6 após encerrar o servidor local que mantinha lock em `.next`); `git diff --check` (passou, apenas avisos LF/CRLF). `npm run lint` permanece bloqueado porque não há `eslint.config.js/.mjs/.cjs` compatível com ESLint 9. No navegador, foram confirmados CA 13, carga 4,7/150 lb, Arco Curto 2 lb e Flecha 0,05 lb; modal sem alcance nulo; cenário de consumo/reposição até 14 unidades; catálogo com detalhes e retorno; e restauração do estado original. O arraste por coordenadas do navegador interno não produziu evento HTML5 conclusivo, portanto esse gesto permanece limitação da validação automatizada manual.
- **Fluxo para validação:** arrastar arco para ambos os conjuntos, mover rapieira, confirmar substituição, executar 14→13→10→0→5 flechas, verificar peso 4,7 lb, abrir detalhes do catálogo e recarregar.
- **Validação do usuário:** pendente; conferir especialmente arraste do Arco Curto para ambos os conjuntos, confirmação de substituição, fluxo 14→13→10→0→5, ajuste explícito de quantidade, detalhes do catálogo e persistência após recarga.
- **Commit:** não criar nesta etapa, conforme solicitação.

<a id="per-039"></a>

## [ ] PER-039 — Integridade do inventário, empunhadura e interações

- **Status:** Em validação
- **Origem:** tarefa solicitada pelo usuário em 14/11/2026.
- **Spec afetada:** [Ficha do aventureiro](../spec/screens/character-sheet.md).
- **Objetivo:** garantir que quantidades, consumo, descarte, reposição e empunhadura sejam consistentes no backend e na interface, sem redesenhar a aba Equipamento.
- **Escopo:** consumíveis/munições empilháveis; consumo e descarte parcial/total; ajuste de quantidade; reposição sem duplicar instâncias; confirmação de substituição; reserva visual de duas mãos; alcance estruturado; detalhes do Arsenal com retorno ao catálogo; localização/estado/peso/dano sem enums ou `undefined`.
- **Não inclui:** sistema completo de combate, aba Habilidades, mudança de schema/DDL, redesenho da estrutura principal, commit ou push.
- **Critérios de aceite:** cenário de 14→13→10→0→5 flechas; zero desaparece da mochila; peso atualiza; operações inválidas não persistem; duas mãos arrasta para ambos os conjuntos e reserva a mão secundária; detalhes retornam ao catálogo preservando contexto; Rapieira usa peso 2 lb sem sobrescrever customização.
- **Implementação:** consumíveis e munições agora são repostos na mesma instância empilhável, consumo/descarte aceitam quantidade, operações acima do saldo são rejeitadas e zero remove a instância da mochila. O peso é atualizado de forma otimista ao consumir/descartar. Descarte exige confirmação e permanece separado de consumo; ajuste de quantidade é uma ação independente e não aplica efeitos mecânicos. A substituição de equipamento pede confirmação, a arma de duas mãos arrasta para os slots de duas mãos e a mão secundária passa a exibir `Reservada por arma de duas mãos`. O catálogo mantém pesquisa/filtro, quantidade por registro, detalhes com retorno e contexto; a mochila não exibe registros esgotados. O Arco Curto recebeu alcance estruturado 80/320 ft; a Rapieira recebeu peso 2 lb somente porque estava sem peso, sem substituir valor personalizado existente.
- **Revisão lógica:** as actions de consumo, descarte, ajuste e adição revalidam sessão, campanha, personagem, instância/modelo e quantidade no servidor. Consumo e descarte excluem a instância apenas quando o saldo chega a zero; adição de consumível soma à pilha existente, inclusive reaproveitando registro esgotado, sem criar duplicata visível. A validação de equipar continua compartilhada com drag-and-drop/modal; conflitos pedem confirmação antes da alteração otimista. A localização usa o `equippedSlot` persistido; dano da Rapieira continua sendo exibido como dado cadastrado (`1d8 + 2`), sem afirmar cálculo de personagem. Não foi implementado combate, proficiência com penalidades ou efeitos automáticos.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (8 arquivos, 21 testes passaram); `npm run prisma:validate` (passou); `npm run build` (passou com Next.js 16.4.6); `git diff --check` (passou). `npm run lint` continua bloqueado porque o repositório não possui `eslint.config.js/.mjs/.cjs` compatível com ESLint 9. Consulta de dados confirmou Arco Curto 2 lb/80–320 ft, Rapieira 2 lb, CA manual 13 e capacidade 150 lb. A validação manual do cenário 14→13→10→0→5 ainda precisa ser feita no navegador.
- **Fluxo para validação:** executar o cenário de flechas, consumir/descartar quantidades, ajustar quantidade, arrastar Arco Curto e Rapieira, substituir equipamentos, abrir/fechar Detalhes do Arsenal e recarregar.
- **Validação do usuário:** pendente.
- **Commit:** não criar nesta etapa, conforme solicitação.

<a id="per-038"></a>

## [ ] PER-038 — Refinar Arsenal e consistência dos equipamentos

- **Status:** Em validação
- **Origem:** tarefa de refinamento solicitada pelo usuário em 14/11/2026.
- **Spec afetada:** [Ficha do aventureiro](../spec/screens/character-sheet.md).
- **Objetivo:** corrigir dados de peso, preservar CA manual legítima e tornar os modais de equipamento e Arsenal consistentes, compactos e escaláveis.
- **Escopo:** investigação e correção segura do peso do Arco Curto e dos registros sem peso; auditoria da CA de Krev Zektra; nomenclatura em português no modal; catálogo de adição com quantidade individual; mochila com esgotados ocultos por padrão e filtro explícito; regressão das interações da PER-037.
- **Não inclui:** redesenho do quadro, mudança de posicionamento/organização dos slots, aba Habilidades, schema/DDL, módulos não relacionados, commit ou push.
- **Critérios de aceite:** peso unitário e carga total coerentes; CA preserva o ajuste manual 13 e permanece igual à Condição; nenhum enum interno aparece no modal; catálogo mantém contexto e suporta listas longas; itens esgotados ficam ocultos por padrão sem perder registros; interações anteriores continuam funcionando.
- **Implementação:** o registro persistido do Arco Curto foi corrigido de 30 lb para 2 lb, preservando os demais campos e adicionando `grip: TWO_HANDS`; a carga continua calculando peso unitário × quantidade uma única vez. A CA de Krev Zektra permanece o ajuste manual `overrides.armorClass = 13`, consistente com a Condição; Destreza 15 (+2) não é usada para sobrescrever esse ajuste, e não havia armadura, escudo ou efeito equipado. O modal traduz empunhaduras/slots, mostra alcance e pesos quando cadastrados, e evita enums internos. O modal de adição virou catálogo rolável com quantidade e ação por registro, detalhes sem perder contexto e cards compactos. A mochila oculta esgotados por padrão, oferece filtro explícito, mantém registros históricos e inclui peso nas chaves de agrupamento para não misturar variantes.
- **Revisão lógica:** a correção de dados foi limitada ao template identificado por ID e protegida por verificação de nome/peso anterior; não houve DDL, migração ou alteração de instâncias. O cálculo atual confirmado é 2 lb para o Arco Curto, capacidade 150 lb e um único item positivo sem peso: Rapieira; as Flechas sem peso estão com quantidade zero. A origem da CA é única e compartilhada: `overrides.armorClass`, lida pela aba Condição e pela faixa de Equipamento. A compatibilidade, substituição, duas mãos e alternância continuam usando as regras compartilhadas da PER-037; nenhuma ação inválida altera o estado persistido.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (8 arquivos, 21 testes passaram); `npm run prisma:validate` (passou); `npm run build` (passou com Next.js 16.4.6 após o ajuste final); `git diff --check` (passou). `npm run lint` continua bloqueado pela ausência de `eslint.config.js/.mjs/.cjs` compatível com ESLint 9. Consulta somente leitura pós-correção confirmou CA 13, Destreza 15/+2, carga atual 2 lb/150 lb e Rapieira como único peso positivo ausente.
- **Fluxo para validação:** conferir Arco Curto, Rapieira e Flechas; modal de arma e catálogo com várias categorias; mochila com esgotados ocultos/visíveis; CA em Equipamento e Condição; arraste, substituição, alternância e recarga.
- **Validação do usuário:** pendente.
- **Commit:** não criar nesta etapa, conforme solicitação.

<a id="per-037"></a>

## [ ] PER-037 — Refinar interações de equipamento

- **Status:** Em validação
- **Origem:** tarefa de refinamento funcional e visual solicitada pelo usuário em 14/11/2026.
- **Spec afetada:** [Ficha do aventureiro](../spec/screens/character-sheet.md).
- **Objetivo:** permitir inspeção consistente de itens equipados, validar destinos de arraste e ações do modal por propriedades estruturadas, com regras únicas para cliente e servidor.
- **Escopo:** modal a partir de todos os slots ocupados; drag-and-drop com destaque de compatibilidade; ocupação visual de duas mãos; armas de uma mão/duas mãos/versáteis; localização, estado e metadados reais no modal; `grip` estruturado no Arsenal; feedback e proteção contra cliques repetidos ao adicionar.
- **Não inclui:** aba Habilidades, alterações de schema/DDL, commit ou push.
- **Critérios de aceite:** clique em item equipado abre o mesmo modal da mochila; destinos inválidos não persistem; duas mãos não libera a mão secundária; ações do modal exibem somente opções válidas; substituição preserva o item anterior; recarga mantém o estado; modal de Arsenal valida quantidade positiva e informa o resultado.
- **Implementação:** regras de compatibilidade foram centralizadas em `lib/equipment-rules.ts` e reutilizadas no drag-and-drop, nas ações do modal e na action protegida do servidor. Slots ocupados abrem a mesma inspeção da mochila; a inspeção exibe localização, estado, quantidade, peso e campos estruturados disponíveis. O Arsenal persiste `grip` para armas, incluindo `TWO_HANDS` e `VERSATILE`; duas mãos continua sendo uma instância representada nas duas mãos do conjunto. O arraste destaca destinos válidos, reduz destinos inválidos e limpa o estado ao finalizar; adição ao inventário tem quantidade inteira positiva no cliente, feedback e trava contra clique repetido.
- **Revisão lógica:** a action continua exigindo sessão, acesso `manage`, campanha, personagem e instância pertencente ao personagem antes de persistir. A validação compartilhada rejeita slots incompatíveis antes da transação; a transação limpa apenas conflitos do mesmo conjunto e preserva o item substituído na mochila. A atualização otimista usa os mesmos conflitos, com rollback em erro. Consumíveis sem `slot`/finalidade explícita não recebem destino de equipamento. O item de duas mãos não é duplicado nem pesado duas vezes; ao renderizar, a mesma instância ocupa visualmente mão principal e secundária. Nenhuma alteração de schema, DDL, upload público ou aba Habilidades foi feita.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (8 arquivos, 21 testes passaram, incluindo `tests/equipment-rules.test.ts`); `npm run prisma:validate` (passou); `npm run build` (passou com Next.js 16.4.6); `git diff --check` (passou, somente avisos LF/CRLF). `npm run lint` continua bloqueado porque o repositório não possui `eslint.config.js/.mjs/.cjs` compatível com ESLint 9. A busca no código/seed não encontrou cadastro de `Arco Curto` para correção direta; por isso não foi inventada exceção por nome nem alterado dado persistido sem identificação segura.
- **Fluxo para validação:** conferir itens equipados nos oito slots e dois conjuntos; arrastar arma, armadura, escudo e consumível para destinos válidos/inválidos; testar uma mão, duas mãos e versátil; adicionar quantidade inválida e clicar repetidamente; recarregar e conferir peso/CA.
- **Validação do usuário:** pendente.
- **Commit:** não criar nesta etapa, conforme solicitação.

<a id="per-036"></a>

## [ ] PER-036 — Refinar a aba Equipamento

- **Status:** Em validação
- **Origem:** refinamento solicitado pelo usuário em 14/11/2026.
- **Spec afetada:** [Ficha do aventureiro](../spec/screens/character-sheet.md).
- **Objetivo:** compactar e reorganizar o quadro de equipamento, mantendo a identidade visual, os dados persistidos e as ações existentes.
- **Escopo:** indicadores de CA/carga/sintonização sem valores inventados; nomenclatura dos slots; conjuntos 1 e 2 com mão principal/secundária e ativo visual local; itens ocupados com imagem/nome/quantidade; mochila mais legível; responsividade e upload de corpo inteiro sem sobreposição.
- **Não inclui:** alterações de schema, novas regras de sintonização, ações de combate, slots persistidos novos ou mudanças no menu/abas externas.
- **Critérios de aceite:** painel compacto; personagem centralizado; slots legíveis sem sobreposição; mochila com busca/filtros/estados preservados; percentual e aviso de peso desconhecido; CA sincronizada com Condição; dois itens não são duplicados no peso.
- **Diagnóstico da regressão:** regras históricas acumuladas em `app/globals.css` mantinham `.doll-figure`, `.character-body-art`, `.doll-hand-sets` e `.doll-slot` com `position:absolute`, `top/left/right/bottom`, `transform` e alturas fixas incompatíveis entre si. A imagem ainda usava `inset:0` absoluto, e os conjuntos dependiam de `bottom`/`translateX`, permitindo vazamento para fora do painel e invasão visual da sidebar quando a largura mudava.
- **Implementação:** a faixa de resumo passou para o topo do painel; a carga usa o `WeightSummary` calculado no servidor e sinaliza capacidade indisponível/pesos ausentes; o quadro foi reconstruído em três colunas reais com slots laterais, personagem central, iluminação complementar e conjuntos em uma linha própria; imagem, colunas, conjuntos, mochila e ação de importação participam do fluxo normal; a seleção de conjunto é apenas visual e não aciona combate; itens ocupados agora mostram imagem, nome e quantidade quando aplicável; mochila selecionada e mochila equipada usam estados visuais distintos. O acabamento aproximou moderadamente as colunas, estabilizou a altura/títulos dos conjuntos e diferenciou conjunto ativo de alternativo sem deslocar os slots. Registros esgotados equivalentes são agrupados somente para exibição, preservando IDs e quantidades; itens positivos continuam individualizados e não arrastáveis quando o grupo contém múltiplos registros. A correção final removeu a moldura interna dos ícones, restaurou o tamanho visual dos glifos e reservou uma linha fixa para `ATIVO`. A mochila agora diferencia `Equipado`, `Conjunto alternativo`, `Disponível` e `Esgotado`; a classificação de arma considera somente o conjunto ativo local.
- **Revisão lógica:** a consulta autorizada, as actions de Arsenal/equipamento, `equippedSlot`, quantidade e o cálculo quantidade × peso permanecem os mesmos. Armas de duas mãos continuam uma única instância visual/lógica e os slots apenas resolvem a representação existente. Sintonização permanece explicitamente não modelada; iluminação continua bloqueada sem enum persistido. Não houve DDL, alteração de autorização, upload público, alteração de menu ou mudança nas outras abas.
- **Revisão lógica:** a leitura continua filtrada por campanha/personagem no servidor; as actions existentes continuam responsáveis por validar sessão, permissão, item e slot. Equipar/desequipar mantém atualização otimista e rollback em erro; a mochila mantém busca, filtro, inspeção, drag-and-drop e estados vazio/sem resultado; o autosave não foi alterado. O resumo usa somente `WeightSummary` real, distingue capacidade indisponível e peso ausente, e não cria contagem fictícia de sintonização. Nenhuma migração ou operação de banco foi executada.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (7 arquivos, 18 testes passaram); `npm run prisma:validate` (passou); `npm run build` (passou com Next.js 16.4.6); `git diff --check` (passou, somente avisos LF/CRLF). No navegador interno, login local com `teste`/`teste` abriu Krev Zektra; a conferência visual confirmou imagem contida, slots simétricos, iluminação, conjuntos abaixo, ícones sem moldura interna e ausência de invasão com sidebar recolhida. Com Conjunto 1 ativo, o Arco Curto foi exibido como `Conjunto alternativo`; ao alternar para Conjunto 2, passou a `Equipado`, sem deslocar títulos ou slots; ao retornar ao Conjunto 1, voltou a `Conjunto alternativo`. A busca por `Flecha` retornou um único grupo `Esgotado · 3 registros`; o filtro `Consumíveis` manteve esse resultado, preservando a contagem real dos três registros de quantidade zero. A validação anterior de `Secundário · duas mãos` confirmou ocupação das duas mãos e o estado original foi restaurado. CA 13, carga 30.0/150.0 lb, 20% e aviso de 1 item sem peso foram exibidos com os dados reais. O botão de adicionar do Arsenal e a ação de importar corpo permaneceram presentes; não foi criado item nem substituída imagem durante a validação. As resoluções exatas 1920×1080, 1440×900, 1366×768 e 1024×768 não puderam ser alternadas pelo navegador interno disponível nesta sessão.
- **Fluxo para validação:** abrir Equipamento em desktop e 390 px; conferir faixa de CA/carga, percentual e alerta de peso; verificar nove slots, conjuntos 1/2, alternância visual, imagem/nome/quantidade e ausência de sobreposição; pesquisar/filtrar mochila, inspecionar item, equipar/desequipar e recarregar para confirmar persistência.
- **Validação do usuário:** pendente.
- **Validação funcional definitiva:** a regra de conflito `PRIMARY_TWO_HANDS`/`SECONDARY_TWO_HANDS` libera as duas mãos do mesmo conjunto e impede coexistência com mão principal/secundária; a alternância visual foi confirmada e o arco aparece como alternativo no Conjunto 1 e equipado no Conjunto 2; a persistência do `SECONDARY_MAIN` foi confirmada após recarga; o peso atual considera instâncias e quantidade uma única vez. O personagem de teste possui somente arco, rapieira e três registros de flechas esgotadas, sem armadura/escudo; por isso não foi possível executar o fluxo de CA por equipamento sem criar dados persistentes. A CA observada permanece o valor manual 13 da Condição, não um cálculo derivado de armadura/escudo. A consulta somente leitura confirmou 5 registros, flechas `[0, 0, 0]` e arco em `SECONDARY_MAIN`. O consumo/reposição de munição não pôde ser exercitado com quantidade positiva disponível; a action existente decrementa e remove a instância quando chega a 1, portanto esse comportamento fica pendente de validação específica com dados de munição apropriados. `npm run lint` não executa porque o repositório não possui `eslint.config.js/.mjs/.cjs` compatível com ESLint 9; não foi criado arquivo de configuração nesta validação.
- **Commit:** a definir após aceite.

<a id="per-001"></a>

## [x] PER-001 — Feedback imediato de equipamento

- **Status:** Concluída
- **Objetivo:** atualizar equipar/desequipar de forma otimista, fechar a inspeção, informar pendência/sucesso/erro e restaurar o estado em falha.
- **Critérios atendidos:** autorização e escopo preservados; posição reaparece após recarga; ações não revalidam a ficha inteira.
- **Verificações:** `npx tsc --noEmit`; 6 testes; navegador; falha remota restaurou o estado local.
- **Commit:** `docs: record character equipment task` (`48093a9`) — registro retroativo; código já fazia parte do baseline importado.

<a id="per-002"></a>

## [x] PER-002 — Abertura progressiva da ficha

- **Status:** Concluída
- **Objetivo:** dar resposta visual imediata e retirar catálogo, inventário e habilidades do caminho crítico da Identidade.
- **Critérios atendidos:** loading protegido; erro recuperável; queries privadas após autorização; Equipamento e Habilidades com streaming; medições de desenvolvimento e produção registradas.
- **Verificações:** TypeScript, 6 testes, Prisma, build, desktop, 390 px e navegação real.
- **Limitação:** a latência do banco remoto continua variável.
- **Commit:** `perf(personagem): agiliza abertura da ficha` (`144a8f3`).

<a id="per-003"></a>

## [x] PER-003 — Alinhar o retrato da Identidade

- **Status:** Concluída
- **Spec afetada:** [Ficha do aventureiro](../spec/screens/character-sheet.md).
- **Objetivo:** alinhar a altura do retrato ao cartão adjacente sem deformar a imagem.
- **Inclui:** desktop, imagem ausente, proporção/recorte e comportamento responsivo.
- **Não inclui:** trocar upload ou autorização.
- **Critérios de aceite:** alturas equilibradas; controles livres; imagem não deforma; larguras menores continuam legíveis.
- **Implementação:** o cartão de campos determina a altura do conjunto no desktop; o retrato ocupa o espaço restante sem participar do cálculo intrínseco da grade e usa `object-fit: contain`. Em até 760 px, os blocos são empilhados, os atributos usam grade 3×2 e o retrato assume 16:9 sem largura mínima que provoque overflow.
- **Figma:** o frame `19:2` foi consultado via MCP. Ele representa a gestão antiga de personagens e não contém a aba Identidade atual; conforme `docs/FIGMA.md`, a plataforma e a spec atual foram mantidas como referência, sem importar decisões visuais desatualizadas.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test` (6 testes passaram); `git diff --check` (passou); navegador em desktop com imagem e sem imagem (bases idênticas); navegador em 390 px (3×2, retrato 297 × 167 px, `object-fit: contain`, sem overflow horizontal). `npm run lint` não executa porque o projeto ainda não possui `eslint.config.*` compatível com ESLint 9. `npm run build` foi tentado três vezes e permanece bloqueado por `EPERM` do OneDrive ao remover um diretório gerado em `.next`; a compilação de desenvolvimento da prévia passou.
- **Revisão lógica:** a mudança é somente estrutural/visual e não altera queries, autorização, isolamento de campanha, persistência ou validação do upload. O controle de importação continua acima da imagem e utilizável; o placeholder preserva o mesmo quadro; imagens verticais ou horizontais não distorcem nem expandem o cartão; a aba continua compatível com os demais campos e com o breakpoint existente.
- **Validação do usuário:** aceita pelo usuário em 16/10/2026.
- **Fluxo validado:** alinhamento inferior dos cartões com retrato e sem retrato; imagem contida; layout em 390 px sem rolagem lateral.
- **Commit:** `fix(personagem): alinha retrato da identidade` (a criar).

<a id="per-004"></a>

## [x] PER-004 — Estruturar a aba Condição

- **Status:** Concluída
- **Spec afetada:** [Ficha do aventureiro](../spec/screens/character-sheet.md).
- **Objetivo:** organizar perícias, proficiências, inspiração, salvaguardas contra morte, bônus, deslocamento e Dados de Vida.
- **Inclui:** tabela de perícias; proficiências separadas; bloco de inspiração/morte; sinal `+`; unidade `m`; opções válidas de Dados de Vida.
- **Decisões pendentes:** multiclasse, categorias estruturadas e texto licenciado/aberto para ajuda contextual.
- **Critérios de aceite:** valores armazenados sem decoração; operação acessível por teclado; regras pendentes aprovadas antes do código final.
- **Implementação:** a aba agora usa um editor dedicado para métricas, com deslocamento numérico e unidade visual `m`, bônus de proficiência com `+` apenas na apresentação, PVs separados, seletor de dado de vida, inspiração heroica e contadores de morte. As 18 perícias ficam em tabela com atributo, proficiência e bônus editável; idiomas, ferramentas, armas e armaduras ficam em campos separados. O payload continua sendo enviado pelo mesmo `sheetJson`, sem mudança de contrato de persistência.
- **Revisão lógica:** não houve DDL, query, mudança de autorização ou alteração de isolamento. A anotação textual legada de perícias é descartada deliberadamente, conforme solicitado, para que a ficha seja reescrita nos campos estruturados; o salvamento existente e os demais dados permanecem intactos. Os controles são nativos, com rótulos/legendas acessíveis. O layout foi verificado sem overflow no desktop e em 390 px; multiclasse e categorias estruturadas permanecem explicitamente fora desta entrega.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test` (6 testes passaram); `npm run prisma:validate` (passou); `git diff --check` (passou); navegador em desktop (métricas, tabela com 18 perícias, quatro proficiências e bloco de inspiração/morte); navegador em 390 px (colunas empilhadas, sem overflow horizontal). `npm run lint` continua bloqueado pela ausência de `eslint.config.*` compatível com ESLint 9; `npm run build` continua limitado pelo `EPERM` do OneDrive ao limpar `.next`.
- **Validação do usuário:** aceita pelo usuário em 16/10/2026; anotação legada removida conforme solicitado.
- **Commit:** `feat(personagem): estrutura aba condição` (a criar).

<a id="per-005"></a>

## [x] PER-005 — Organizar conjuntos de mãos

- **Status:** Concluída
- **Objetivo:** criar conjuntos compactos `Mão principal` e `Mão secundária`, cada um com dois slots lado a lado.
- **Inclui:** vazio, item, duas mãos, dois anéis, iluminação, rótulos acessíveis, símbolos contextuais e prevenção de overflow.
- **Não inclui:** renomear slots persistidos ou alterar regras mecânicas sem decisão específica.
- **Critérios de aceite:** ordem esquerda/direita consistente; nomes/imagens contidos; conflitos de duas mãos preservados.
- **Implementação:** os slots de armas agora são apresentados em dois conjuntos nomeados, `Mão principal` e `Mão secundária`, com `Mão 1` e `Mão 2` lado a lado. O quadro também exibe `Anel 1`, `Anel 2` e `Iluminação`, com ícones vetoriais específicos por categoria e vazios discretos. A composição vertical mantém o personagem no eixo central, posiciona a CA diretamente abaixo dele e os conjuntos de mãos no nível seguinte. A ação continua usando os mesmos identificadores persistidos (`PRIMARY_*`, `SECONDARY_*` e anéis), incluindo a resolução visual de itens de duas mãos.
- **Revisão lógica:** a alteração é de composição e rótulos; não muda autorização, persistência, regras de conflito, atualização otimista ou ações do servidor. O slot de iluminação fica bloqueado até que o enum `EquipmentSlot` tenha um valor persistido aprovado; nenhuma tentativa inválida é enviada ao servidor. Os slots de armadura, mochila, inspeção, arrastar e equipar permanecem separados. Os controles continuam sendo botões nativos e os conjuntos têm títulos associados por `aria-labelledby`.
- **Verificações:** `npx tsc --noEmit`; `npm test`; `git diff --check`; navegador desktop e 390 px, conferindo dois conjuntos, dois slots por conjunto, ordem esquerda/direita, item vazio, item equipado e ausência de overflow. `npm run lint` continua bloqueado pela ausência de `eslint.config.*` compatível com ESLint 9; `npm run build` permanece limitado pelo `EPERM` do OneDrive ao limpar `.next`.
- **Validação do usuário:** aceita pelo usuário em 16/10/2026 após ajustes visuais iterativos; títulos, separação dos conjuntos, posição da CA, importação do corpo e painel separado da mochila conferidos.
- **Commit:** `feat(personagem): organiza conjuntos de mãos` (a criar).

<a id="per-006"></a>

## [x] PER-006 — Buscar e filtrar a mochila

- **Status:** Concluída
- **Objetivo:** localizar itens do inventário por texto e categoria sem alterar persistência.
- **Inclui:** busca por nome, filtro por tipo, limpeza, contagem e estados distintos de mochila vazia/nenhum resultado.
- **Critérios de aceite:** filtros combináveis; equipar, arrastar e inspecionar continuam funcionando; nenhum filtro altera autorização.
- **Implementação:** a mochila agora possui busca textual por nome, filtro por tipo, contagem filtrada e estado explícito para nenhum resultado. Os filtros são locais ao cliente, combináveis e não alteram o inventário recebido nem as ações de equipar, arrastar ou inspecionar.
- **Revisão lógica:** a consulta autorizada e o inventário persistido permanecem inalterados; a filtragem só reduz a lista renderizada. Ao limpar os filtros, todos os itens disponíveis retornam. Mochila realmente vazia e busca sem correspondência exibem mensagens diferentes. Os controles têm rótulos acessíveis e funcionam por teclado.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test` (6 testes passaram); `git diff --check` (passou). `npm run lint` continua bloqueado pela ausência de `eslint.config.*` compatível com ESLint 9; `npm run build` permanece limitado pelo `EPERM` do OneDrive ao limpar `.next`.
- **Validação do usuário:** abrir **Equipamento**, pesquisar por nome, combinar com tipo, limpar os filtros, confirmar a contagem e verificar os estados de mochila vazia e nenhum resultado.
- **Validação do usuário:** aceita pelo usuário em 23/10/2026.
- **Commit:** `feat(personagem): busca e filtra mochila` (a criar).

<a id="per-007"></a>

## [x] PER-007 — Salvamento automático da ficha

- **Status:** Concluída
- **Objetivo:** remover o botão somente quando todos os campos tiverem autosave confiável e autorizado.
- **Inclui:** debounce; estados pendente/salvando/salvo/erro; retry; proteção contra respostas fora de ordem; comportamento ao sair.
- **Não inclui:** edição colaborativa em tempo real.
- **Critérios de aceite:** nenhum campo atual fica sem persistência; digitação não salva por tecla; atraso não sobrescreve edição nova; servidor valida usuário, campanha, personagem e permissão.
- **Dependência:** permite futuramente separar `overrides` do payload inicial sem risco de perda.
- **Implementação:** a ficha agora observa alterações de inputs, selects e áreas de texto; aguarda 800 ms sem nova edição; envia o payload completo em JSON para a rota privada `/api/character-autosave`; serializa gravações em voo; exibe `Alterações pendentes`, `Salvando…`, `Ficha salva` e erro com retry; o botão manual foi removido visualmente. A rota estática evita a colisão do Next com metadados de Server Action da página.
- **Revisão lógica:** cada gravação refaz sessão, campanha, personagem, proprietário e permissão no servidor por meio de `updateCharacter`; a rota não expõe dados privados em falhas; alterações novas ficam enfileiradas enquanto uma gravação termina, impedindo que respostas fora de ordem atualizem a interface; falhas preservam o snapshot e oferecem nova tentativa; equipamento e uploads continuam usando suas próprias ações e não entram no autosave como arquivo.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test` (6 testes passaram); `git diff --check` (passou); navegador em ficha autenticada (status inicial `Ficha salva`, botão manual ausente); edição sem alteração final disparou `POST /api/character-autosave` com resposta `200` e concluiu em `Ficha salva`. `npm run build` foi tentado e permanece bloqueado pelo `EPERM` do OneDrive ao limpar `.next`. O Figma permanece desatualizado conforme `docs/FIGMA.md`; a mudança visual foi limitada ao indicador textual documentado na spec atual.
- **Validação do usuário:** aceita pelo usuário em 23/10/2026; autosave confirmado na ficha autenticada.
- **Fluxo para conferência:** na ficha aberta, altere um campo simples da Identidade ou Condição; confirme `Alterações pendentes`, depois `Salvando…` e `Ficha salva`; recarregue e confirme o valor persistido; faça duas alterações rápidas e confirme que o valor final permanece; simule uma falha de rede apenas se desejar conferir o alerta e `Tentar novamente`.
- **Commit:** `feat(personagem): salva ficha automaticamente` (a criar).

<a id="per-008"></a>

## [x] PER-008 — Habilidades, magias e recursos pessoais

- **Status:** Concluída
- **Objetivo:** tornar a aba Habilidades uma área pessoal, bonita e direta da ficha, separando habilidade, truque, magia e recurso sem compartilhar criação com outros personagens.
- **Inclui:** novo painel pessoal, busca, grupos por tipo, modal de criação responsivo, campos adaptados ao tipo, truques de nível 0, magias de nível 1–9, preparo, concentração, ritual, componentes, escalonamento, usos, recuperação e remoção.
- **Decisões aprovadas pelo usuário:** cada criação deve pertencer exclusivamente ao jogador/personagem selecionado; usar a estrutura de D&D sem reproduzir textos proprietários; não exibir registros legados; seguir a linguagem visual nova da ficha.
- **Critérios de aceite:** suporte a múltiplos registros pessoais; nenhuma entrada de uma ficha aparece em outra; modal abre na aba Habilidades; campos de truque/magia/recurso são adequados; busca, usos e preparo persistem.
- **Banco:** a migração inicial está em `prisma/migrations/20261023_feature_catalog/migration.sql`. A migração complementar `prisma/migrations/20261026_personal_character_features/migration.sql` adiciona `ownerCharacterId`, índice e FK para escopo pessoal; validada e aplicada sem `db push`, após autorização explícita do usuário.
- **Revisão lógica:** a rota privada valida sessão, Mestre com `manage`, campanha e personagem antes de cada escrita. Criação grava entrada e vínculo na mesma transação, sempre com `ownerCharacterId` igual ao personagem da rota. Atualização de preparo/usos e remoção filtram campanha, personagem e proprietário da entrada, impedindo alteração cruzada. Usos negativos ou acima do máximo são rejeitados. A FK em cascata limpa o vínculo ao remover a entrada. A UI preserva dados digitados em erro, exibe mensagem recuperável e não envia textos de regras proprietários.
- **Verificações:** `npx prisma generate --schema ./schema.prisma` (passou); `npx tsc --noEmit` (passou); `npm test` (3 arquivos, 6 testes passaram); `npx prisma validate --schema ./schema.prisma` (passou); `git diff --check` (passou). A rota nova respondeu `401` sem sessão, confirmando que não aceita escrita anônima. Prévia autenticada confirmou a aba vazia, botão, modal e os campos específicos de Truque (nível 0 bloqueado, escola, alcance, duração, componentes, teste, concentração, ritual e escalonamento). O servidor local está em `http://localhost:3000`.
- **Ajuste desta validação:** botões de adicionar, salvar e cancelar receberam hierarquia visual, estados de foco/pressionamento e contraste reforçado. Preparo de magia e os controles `+`/`−` de usos agora atualizam otimisticamente: a ficha responde imediatamente, persiste em segundo plano e reverte apenas se o servidor retornar erro; versões por registro impedem respostas lentas de sobrescrever um clique mais recente.
- **Ajuste desta validação (2):** o botão de cabeçalho `Adicionar à ficha` foi reduzido para uma ação compacta. A remoção deixa de usar a confirmação nativa do navegador e passa a abrir um modal próprio, com identificação do registro, explicação da consequência e ações claras de manter ou remover.
- **Ajuste desta validação (3):** as ações do modal de remoção foram refinadas para um par compacto e equilibrado: `Voltar` é discreto e `Remover registro` recebe tratamento destrutivo sóbrio, com ícone, contraste e estados pressionados consistentes com a ficha.
- **Para validação do usuário:** abra a ficha do Gustavo, entre em **04 Habilidades**, confirme o painel e o botão `Adicionar à ficha`. Crie um truque e confirme nível 0; crie uma magia e marque preparada; crie um recurso com usos e diminua/aumente o contador. Recarregue a página e confirme persistência. Abra outra ficha, se houver, e confirme que os registros não aparecem nela.
- **Validação do usuário:** aceita em 26/10/2026 após os ajustes visuais dos botões e do modal de remoção.
- **Commit:** `feat(personagem): cria habilidades pessoais` (a criar).

<a id="per-009"></a>

## [x] PER-009 — Investigar e acelerar a imagem da Identidade

- **Status:** Concluída
- **Origem:** relato de demora perceptível no carregamento da imagem da aba Identidade.
- **Objetivo:** medir separadamente autorização, leitura do asset, transferência, decodificação e pintura para decidir se a imagem pode aparecer mais rápido sem reduzir o sigilo.
- **Inclui:** baseline com e sem cache; tamanho/formato reais; rota `/api/assets/[id]`; headers; possibilidade de variante otimizada, dimensões adequadas, compressão e carregamento prioritário controlado.
- **Não inclui:** tornar assets públicos, compartilhar cache entre campanhas ou modificar originais sem estratégia de recuperação.
- **Critérios de aceite:** gargalo comprovado; comparação antes/depois; autorização da campanha antes dos bytes; fallback não desloca layout; decisão documentada mesmo se a otimização não for viável.
- **Verificações previstas:** navegador, tempos da rota privada, formatos suportados e testes de sigilo entre campanhas.
- **Verificações realizadas:** medições antes/depois registradas em `docs/PERFORMANCE.md`; rota privada mantém autorização antes dos bytes e `Cache-Control: private`; fallback protegido e viewport móvel conferidos; nenhuma migração ou mudança de banco executada.
- **Validação do usuário:** aprovada em 10/11/2026.
- **Decisão:** a latência dominante permanece no banco remoto e na transferência privada; o carregamento progressivo reduz o bloqueio da Identidade sem tornar assets públicos.
- **Commit:** `ec94ff7 perf(personagem): conclude identity image investigation`.

<a id="per-010"></a>

## [x] PER-010 — Substituir símbolos desenhados por ícones reais no equipamento

- **Status:** Concluída
- **Origem:** feedback do usuário após a conferência visual do equipamento.
- **Objetivo:** usar uma biblioteca ou conjunto de ícones consistente para representar armas, armaduras, anéis, iluminação, documentos e demais categorias, removendo os símbolos improvisados que prejudicam o acabamento visual.
- **Inclui:** inventário, slots equipados/vazios, inspeção, Arsenal e estados sem imagem; tamanhos, contraste, acessibilidade e responsividade.
- **Implementação iniciada:** ícones fornecidos pelo usuário foram adicionados aos slots vazios de capacete, amuleto, luva, anel, iluminação, capa, peitoral, bota e mãos; os arquivos originais permanecem em `public/equipment-icons/`.
- **Não inclui:** imagens dos itens cadastrados, alteração de regras de equipamento ou mudança dos identificadores persistidos.
- **Critérios de aceite:** ícones visualmente coerentes entre estados; nenhum símbolo textual usado como ícone principal; `aria-label`/texto auxiliar preservado; sem dependência de asset externo não autorizado; desktop e 390 px sem overflow.
- **Dependência:** decidir se será adotada uma biblioteca existente, SVGs licenciados ou assets aprovados no inventário de Figma.
- **Verificações:** `npx tsc --noEmit` passou; `npm test -- --run` passou (3 arquivos, 6 testes); os nove arquivos de ícone foram copiados para `public/equipment-icons/`; cada ícone fica em um quadro ampliado sem corte visível e a linha “Vazio” permanece dentro da borda abaixo da imagem.
- **Revisão lógica:** os ícones aparecem apenas nos slots vazios; itens equipados continuam usando a imagem privada do item; regras de equipar/desequipar, autorização e persistência não foram alteradas; textos dos slots permanecem como nome acessível; a iluminação continua bloqueada para gravação.
- **Fluxo para conferência:** abrir uma ficha, acessar Equipamento e conferir os slots vazios de capacete, amuleto, luva, anel, iluminação, capa, peitoral, bota e mãos; confirmar que o texto “Vazio” fica separado abaixo da imagem e que a tela não cria overflow em 390 px.
- **Validação do usuário:** aprovada em 10/11/2026 após ajuste de espaçamento dos slots.
- **Commit:** `7a92a97 feat(personagem): replace equipment slot symbols with icons`.

<a id="per-011"></a>

## [x] PER-011 — Carga e capacidade de peso do inventário

- **Status:** Concluída
- **Origem:** pedido para acompanhar automaticamente o peso que o personagem transporta e o limite permitido por suas estatísticas.
- **Specs afetadas:** `spec/screens/character-sheet.md`, `spec/system/security-and-data.md` e a futura spec do Arsenal/inventário.
- **Objetivo:** exibir na aba Equipamento uma leitura clara de carga atual, capacidade máxima e estado de sobrecarga, calculada segundo as regras aprovadas de D&D 5e revisão 2024, usando os atributos/status persistidos do personagem — especialmente Força e seus modificadores aplicáveis — e os itens que pertencem a ele.
- **Inclui:** peso unitário editável nos modelos do Arsenal; totalização por quantidade das instâncias na mochila e dos itens equipados; capacidade calculada a partir dos atributos/status da ficha e da regra configurada da campanha, com padrão documentado e fonte de regra aberta/licenciada; unidade consistente; barra e texto acessíveis; avisos graduais próximo/acima do limite; atualização imediata ao distribuir, consumir, equipar, desequipar ou alterar quantidade.
- **Não inclui:** copiar textos de livros proprietários, aplicar automaticamente penalidades mecânicas, supor o peso de item sem valor definido ou alterar inventário de outra campanha.
- **Critérios de aceite:** cada personagem vê somente sua própria carga; capacidade acompanha alterações persistidas nos atributos/status relevantes da ficha; a fórmula usada é documentada e testada contra a regra D&D aprovada; itens sem peso são explicitamente identificados e não viram peso silenciosamente; total considera `peso × quantidade`; valores inválidos, negativos ou de outra campanha são rejeitados no servidor; o estado excedido é compreensível sem depender apenas de cor.
- **Banco:** a necessidade de campo de peso nos modelos e de configuração de regra deve ser avaliada antes de qualquer DDL. Se houver migração, inspecionar schema, registrar impacto, obter backup e solicitar aprovação explícita antes de aplicá-la no banco remoto.
- **Implementação:** cálculo puro no servidor usa `customData.weight` da instância ou `effectsConfig.weight` do modelo; capacidade padrão segue a tabela D&D 2024 para tamanho e Força; a UI exibe carga atual, capacidade e estados normal/próximo/excedido, sem aplicar penalidades automaticamente.
- **Verificações:** `npx tsc --noEmit` passou; `npm test -- --run` passou (4 arquivos, 9 testes), incluindo capacidade por tamanho/Força, quantidade, peso ausente e estados próximo/excedido; nenhum DDL ou comando Prisma de alteração foi executado.
- **Revisão lógica:** a leitura ocorre dentro da consulta já escopada ao personagem/campanha; pesos ausentes são explicitados; valores negativos/ inválidos não entram no total; alterar Força na ficha reflete no próximo carregamento; equipar, desequipar, consumir e alterar quantidade refletem após a atualização da rota; nenhuma penalidade mecânica é aplicada automaticamente.
- **Fluxo para conferência:** abrir Equipamento e conferir o resumo de carga; testar inventário vazio, item com quantidade, item sem peso e alteração de Força; confirmar estados normal/próximo/excedido e layout em 390 px.
- **Validação do usuário:** aprovada em 10/11/2026.
- **Commit:** `2ccb88a feat(personagem): add inventory carrying capacity`.

<a id="per-012"></a>

## [x] PER-012 — Acelerar carregamento do retrato da Identidade

- **Status:** Concluída
- **Origem:** novo relato de demora ao abrir a imagem de perfil ao entrar no personagem.
- **Specs afetadas:** `spec/screens/character-sheet.md`, `spec/system/security-and-data.md`.
- **Objetivo:** reduzir o tempo percebido até o retrato privado aparecer sem enfraquecer a autorização do asset.
- **Inclui:** medir rota privada, tamanho/formato, cache, prioridade e fallback; preservar layout durante a espera.
- **Não inclui:** tornar a imagem pública, compartilhar cache entre campanhas ou alterar o original sem estratégia de recuperação.
- **Critérios de aceite:** baseline e comparação antes/depois; autorização antes dos bytes; fallback sem deslocamento; erro recuperável; desktop e 390 px.
- **Implementação:** retrato prioritário/eager com decodificação assíncrona, sem texto intermediário sobre a arte e fallback no mesmo espaço; novos uploads são reduzidos no navegador para até 768 px/WebP quando grandes; rota privada de asset consulta metadados antes da autorização, usa `ETag`/`304` e cache privado revalidável. A autorização por campanha continua ocorrendo antes da comparação de cache e dos bytes.
- **Revisão lógica:** autorização permanece antes de qualquer resposta 304 ou conteúdo; o layout reserva o cartão durante carregamento/erro; upload continua usando preview local, otimização tem fallback para o arquivo original e pode ser repetido após falha; nenhum dado ou asset se torna público.
- **Verificações:** `npx tsc --noEmit`; `npm test -- --run` (9 testes); `npm run prisma:validate`; `git diff --check`. Medição de navegador da rota privada fica pendente para validação do usuário, pois a latência do banco remoto varia.
- **Validação do usuário:** aprovada em 10/11/2026 após reimportação do retrato e nova abertura da ficha.
- **Commit:** a definir após staging da entrega.

<a id="per-013"></a>

## [x] PER-013 — Remover contagem fracionada da mochila

- **Status:** Concluída
- **Origem:** novo relato de que “2 de 5 itens” não representa a mochila e confunde a leitura.
- **Specs afetadas:** `spec/screens/character-sheet.md`.
- **Objetivo:** remover o texto fracionado do cabeçalho da mochila, mantendo busca, filtro e estados vazio/sem resultado.
- **Critérios de aceite:** nenhum texto “X de Y itens” aparece; a quantidade visual da mochila continua clara sem alterar os dados; desktop e 390 px sem regressão.
- **Implementação:** a contagem fracionada foi removida visualmente do cabeçalho da mochila; busca, filtro, estados vazio/sem resultado e dados da mochila permanecem inalterados.
- **Revisão lógica:** nenhuma consulta ou mutação foi alterada; o cabeçalho continua exibindo o título e as ferramentas; o estado vazio continua orientando a adição pelo Arsenal; o texto oculto não participa da acessibilidade visual.
- **Verificações:** `npx tsc --noEmit`; `npm test -- --run`; `git diff --check`. Conferir desktop e 390 px na validação manual.
- **Validação do usuário:** aprovada em 10/11/2026.
- **Commit:** a definir após staging da entrega.

<a id="per-014"></a>

## [x] PER-014 — Definir peso dos itens na tela de Equipamento

- **Status:** Concluída
- **Origem:** complemento da PER-011 para permitir cadastrar e editar o peso unitário dos itens.
- **Specs afetadas:** `spec/screens/character-sheet.md` e futura spec do Arsenal/inventário.
- **Objetivo:** oferecer ao Mestre um campo explícito de peso nos modelos do Arsenal e, quando necessário, na instância manual.
- **Inclui:** unidade consistente, validação de valores não negativos, persistência escopada à campanha e reflexo imediato no resumo de carga da PER-011.
- **Não inclui:** alterar regras de capacidade, aplicar penalidades automáticas ou aceitar peso indefinido como zero silencioso.
- **Banco:** avaliar primeiro o uso de JSON existente; qualquer DDL exige inspeção do schema, backup e aprovação explícita.
- **Implementação:** o Arsenal agora aceita peso unitário em libras com validação não negativa; a inspeção de cada instância na tela de Equipamento permite definir, atualizar ou limpar o peso manual, persistido em `customData.weight`; o resumo de carga continua calculando quantidade × peso.
- **Revisão lógica:** ações de peso exigem sessão, permissão de gerenciamento, campanha e personagem corretos; valores inválidos são rejeitados; limpar o campo remove apenas o override da instância e permite voltar ao peso do modelo; nenhuma migração ou DDL foi executada.
- **Verificações:** `npx tsc --noEmit`; `npm test -- --run`; `npm run prisma:validate`; `git diff --check`. Conferir Arsenal, inspeção de item, resumo de carga e 390 px na validação manual.
- **Validação do usuário:** aprovada em 10/11/2026.
- **Commit:** a definir após staging da entrega.

<a id="per-015"></a>

## [x] PER-015 — Ampliar quadrados dos slots de mãos

- **Status:** Concluída
- **Origem:** novo ajuste visual solicitado após validação do quadro de Equipamento.
- **Specs afetadas:** `spec/screens/character-sheet.md`.
- **Objetivo:** aumentar os quadrados de Mão 1 e Mão 2 para acomodar integralmente ícone, conteúdo e texto “Vazio” dentro do slot, sem corte ou sobreposição.
- **Critérios de aceite:** os quatro slots de mãos exibem todo o conteúdo dentro das bordas; títulos dos conjuntos permanecem alinhados; desktop e 390 px sem transbordamento ou regressão dos demais slots.
- **Implementação:** altura dos quatro slots de mãos ampliada para 78 px no desktop e 66 px em larguras menores, com conteúdo e bordas preservados; nenhuma regra de equipar ou persistência foi alterada.
- **Revisão lógica:** alteração somente visual, sem impacto em autorização, dados, ações, estados de erro ou cálculo de carga.
- **Verificações:** `npx tsc --noEmit`; `npm test -- --run` (9 testes); `git diff --check`. Conferir desktop e 390 px na validação manual.
- **Fluxo para conferência:** abrir uma ficha, acessar Equipamento e confirmar os quatro slots de mãos completos dentro das bordas, em desktop e 390 px.
- **Validação do usuário:** aceita em 12/11/2026.
- **Commit:** `fix(personagem): amplia slots de mãos`.

<a id="per-016"></a>

## [x] PER-016 — Remover edição de peso da tela do personagem

- **Status:** Concluída
- **Origem:** novo pedido para deixar a definição de peso somente no Arsenal.
- **Specs afetadas:** `spec/screens/character-sheet.md`.
- **Objetivo:** retirar o formulário de peso da inspeção de itens do personagem, mantendo o cálculo da carga e o peso definido no modelo do Arsenal.
- **Critérios de aceite:** nenhum campo ou botão de edição de peso aparece no Equipamento do personagem; resumo de carga continua correto; Arsenal permanece com a definição de peso; desktop e 390 px sem regressão.
- **Implementação:** removidos o formulário e a Server Action de edição de peso da ficha; o resumo continua lendo o peso do modelo do Arsenal.
- **Revisão lógica:** o cálculo continua lendo o peso do modelo do Arsenal e a tela do personagem não expõe mais mutação de peso; equipar, desequipar, consumir e o resumo de carga permanecem inalterados.
- **Verificações:** `npx tsc --noEmit`; `npm test -- --run`; `npm run prisma:validate`; `git diff --check`. Conferir que a inspeção não mostra campo/botão de peso e que o resumo continua correto em desktop e 390 px.
- **Fluxo para conferência:** abrir uma ficha, acessar Equipamento, selecionar um item e confirmar que não existe edição de peso; conferir a carga e, separadamente, cadastrar/editar peso no Arsenal.
- **Commit:** `fix(personagem): remove edição de peso da ficha`.

<a id="per-017"></a>

## [x] PER-017 — Compactar e reorganizar a aba Identidade

- **Status:** Concluída
- **Origem:** backlog visual aprovado pelo usuário, com wireframe e referências anexadas na conversa; a navbar está explicitamente fora do escopo.
- **Specs afetadas:** `spec/screens/character-sheet.md`.
- **Objetivo:** tornar a Identidade mais densa e imediatamente identificável em desktop, sem perder os dados, salvamento automático ou proteção existente.
- **Inclui:** cabeçalho contextual com retorno, personagem, classe/espécie/nível e jogador; formulário em duas colunas; retrato compacto; cartões de atributos compactos com modificador D&D 5e; abas menos altas; feedback de salvamento não permanente; revisão de superfícies, tipografia e responsividade da tela.
- **Não inclui:** navbar do Mestre, esquema Prisma, regras de acesso, alteração dos campos existentes ou mudança do fluxo de persistência.
- **Critérios de aceite:** em 1366×768, a Identidade essencial é lida sem rolagem excessiva; desktop usa melhor a largura; retrato não determina a altura; atributos mostram sigla, valor e modificador; 390 px não gera rolagem horizontal; salvamento só ocupa espaço durante pendência, erro ou gravação.
- **Implementação:** cabeçalho contextual com retorno, personagem, jogador, classe, espécie e nível; Identidade em duas colunas no desktop; retrato compacto independente da altura dos campos; atributos com sigla, valor e modificador D&D 5e; abas compactas; autosave com indicador oculto quando salvo e recuperação por retry em erro. Em 390 px os blocos empilham, os atributos permanecem em 3×2 e as abas podem rolar horizontalmente sem alargar a página.
- **Revisão lógica:** a mudança não altera schema, queries, persistência ou autorização. O formulário continua usando o contrato existente; alterações de inputs e selects são serializadas pelo autosave, gravações em voo são serializadas e respostas de erro recolocam o snapshot na fila. O status de sucesso não reserva espaço; o cabeçalho usa somente dados já autorizados da campanha/personagem.
- **Verificações:** `npx tsc --noEmit`; `npm test -- --run` (5 arquivos, 10 testes); `git diff --check`. Conferir visualmente em 1366×768 e 390 px, testar autosave, retry e ausência de rolagem horizontal.
- **Fluxo para conferência:** abrir uma ficha, confirmar cabeçalho, densidade da Identidade, retrato e modificadores; em 390 px confirmar empilhamento sem overflow; alterar um campo e observar `Alterações pendentes` → `Salvando…`, recarregar e confirmar persistência; provocar falha apenas se desejar conferir `Tentar novamente`.
- **Validação do usuário:** aceita em 12/11/2026.
- **Commit:** `feat(personagem): compacta aba identidade`.

<a id="per-018"></a>

## [x] PER-018 — Validar e corrigir vinculação da Identidade (TASK-015 V2)

- **Status:** Concluída
- **Origem:** backlog V2 aprovado pelo usuário; esta é a prioridade crítica antes dos demais refinamentos visuais.
- **Specs afetadas:** `spec/screens/character-sheet.md` e `spec/system/security-and-data.md` se houver alteração de persistência.
- **Objetivo:** confirmar que cada campo estrutural da Identidade carrega, edita e persiste pelo contrato real, sem valores fixos no frontend.
- **Referência de validação:** Krev Zektra — Draconato Negro, Ladino, Criminoso, Ladrão, Casa Zektra e nível 1.
- **Escopo:** investigação de dados existentes; vínculos dos inputs; schema de validação; rota de autosave; atualização autorizada no serviço de campanha; teste automatizado do contrato quando aplicável.
- **Não inclui:** mudar valores de produção apenas para teste, reescrever o layout ou implementar os refinamentos visuais V2 seguintes antes desta validação.
- **Critérios de aceite:** os seis valores de referência são carregados da base; o payload preserva cada propriedade correta; a persistência segue autorização de campanha; nenhum valor é fixado na UI; eventual divergência prévia é identificada e corrigida com recuperação segura.
- **Evidência de dados:** consulta somente-leitura ao personagem Krev Zektra confirmou `species: Draconato Negro`, `className: Ladino`, `background: Criminoso`, `level: 1`, `overrides.futureArchetype: Ladrão` e `overrides.originFamily: Casa Zektra`.
- **Implementação:** não foi necessária correção de dados nem valor fixo no frontend. Foi adicionado teste de contrato para o schema de atualização dos campos estruturais.
- **Revisão lógica:** os campos base são carregados de `Character` e enviados por seus nomes reais ao `updateCharacterSchema`; o autosave mantém Arquétipo e Família dentro de `overrides` antes de chamar `updateCharacter`; a rota continua exigindo sessão e o serviço refaz a autorização de gerenciamento na campanha antes de persistir. Nenhuma escrita foi feita no banco durante a investigação.
- **Verificações:** `npm test -- --run` passou (5 arquivos, 10 testes); `npx tsc --noEmit` passou; `npm run prisma:validate` passou; `git diff --check` passou.
- **Fluxo para conferência:** abra Krev Zektra e confirme os seis valores de referência. Altere um campo por vez, aguarde o autosave, recarregue a página e confirme que somente o campo alterado foi persistido; repetir para Raça, Classe, Antecedente, Arquétipo futuro, Família de origem e Nível.
- **Validação do usuário:** aceita em 12/11/2026.
- **Commit:** `test(personagem): validate identity field bindings`.

<a id="per-019"></a>

## [x] PER-019 — Refinar a apresentação do retrato (TASK-016 V2)

- **Status:** Concluída
- **Prioridade:** Alta
- **Origem:** backlog V2 enviado pelo usuário; continuação do refinamento visual da ficha.
- **Specs afetadas:** `spec/screens/character-sheet.md`.
- **Objetivo:** devolver presença visual ao retrato sem reintroduzir rolagem excessiva.
- **Escopo:** aumentar a área útil, aproveitar melhor o espaço horizontal, reduzir vazios, preservar proporção, evitar cortes inadequados, integrar a imagem ao fundo e substituir `Importar retrato` por ação discreta com ícone e tooltip.
- **Não inclui:** alteração de autorização, formato de upload ou persistência da imagem.
- **Critérios de aceite:** retrato mais presente em desktop; proporção preservada; ausência de corte indevido; ação de upload acessível; 390 px sem overflow.
- **Implementação:** a coluna lateral do retrato ganhou mais espaço no desktop e o quadro passou a usar um fundo integrado com halo discreto, sombra na imagem e `object-fit: contain`, preservando proporções para retratos horizontais e verticais. O upload foi reduzido a um controle circular com ícone, `title`, `aria-label`, texto para leitor de tela e foco visível; o input de arquivo, tipos aceitos, otimização e ação no servidor permaneceram inalterados.
- **Revisão lógica:** a alteração é visual e não muda sessão, autorização, campanha, personagem, persistência, formato ou limite do upload. O estado sem imagem continua no mesmo quadro e a falha de carregamento continua permitindo novo upload. O foco é visível no controle, o texto acessível não depende apenas do ícone e os breakpoints reduzem a altura do retrato em 390 px sem manter largura mínima lateral.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (5 arquivos, 10 testes passaram); `git diff --check` (passou). A prévia local confirmou o loading protegido; a conferência visual autenticada foi aceita pelo usuário.
- **Fluxo para conferência:** abra a ficha do Gustavo em 1366×768 e confirme que o retrato ocupa mais presença sem corte; teste retrato ausente, horizontal e vertical; passe o cursor no ícone para ver `Importar retrato`, use Tab para confirmar foco e nome acessível, e redimensione para 390 px para confirmar proporção e ausência de rolagem horizontal.
- **Validação do usuário:** aceita em 12/11/2026.
- **Commit:** `feat(personagem): refina apresentação do retrato`.

<a id="per-020"></a>

## [x] PER-020 — Refinar cards de atributos (TASK-017 V2)

- **Status:** Concluída
- **Prioridade:** Alta
- **Origem:** backlog V2 enviado pelo usuário.
- **Specs afetadas:** `spec/screens/character-sheet.md`.
- **Objetivo:** melhorar a leitura dos seis atributos mantendo a grade 3×2.
- **Escopo:** sigla no topo, valor em destaque, modificador próximo, nome completo por tooltip ou texto secundário, menos espaço vazio, contraste e bordas mais discretos.
- **Não inclui:** alteração dos valores, regras de cálculo ou contrato de persistência.
- **Critérios de aceite:** grade 3×2 preservada; modificador corresponde ao valor; nomes completos acessíveis; cards compactos e legíveis em desktop e 390 px.
- **Implementação:** os cards mantêm a grade 3×2 e agora exibem o nome completo do atributo, sigla, valor editável em destaque e modificador em uma cápsula dourada. Bordas e fundos foram suavizados para reduzir ruído visual e o tamanho foi compactado sem mudar os campos enviados pelo autosave.
- **Revisão lógica:** a mudança é somente de apresentação; os seis `name` dos inputs, limites, fórmula `floor((valor - 10) / 2)`, persistência, autorização e autosave permanecem inalterados. O nome completo não depende apenas da cor e os cards continuam dentro da coluna em mobile.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (5 arquivos, 10 testes passaram); `git diff --check` (passou). A validação visual final em 1366×768 e 390 px deve confirmar a grade 3×2, legibilidade, foco e ausência de overflow.
- **Fluxo para conferência:** abra a aba Identidade, confirme os seis nomes completos e siglas, altere um valor e observe que o modificador corresponde ao cálculo; repita em 390 px e use Tab para confirmar foco e edição sem rolagem horizontal.
- **Validação do usuário:** aceita em 12/11/2026.
- **Commit:** `feat(personagem): refina cards de atributos`.

<a id="per-021"></a>

## [x] PER-021 — Substituir mensagem permanente de salvamento (TASK-018 V2)

- **Status:** Concluída
- **Prioridade:** Alta
- **Origem:** backlog V2 enviado pelo usuário.
- **Specs afetadas:** `spec/screens/character-sheet.md`.
- **Objetivo:** remover a barra verde permanente e concentrar o feedback de autosave no cabeçalho.
- **Escopo:** indicador compacto com `Alterações pendentes`, `Salvando`, `Salvo` e `Erro ao salvar`; notificações temporárias quando necessário.
- **Não inclui:** reescrever o mecanismo de persistência ou alterar o contrato da rota de autosave.
- **Critérios de aceite:** estado salvo não ocupa espaço permanente; pendência, gravação e erro são percebidos; retry permanece disponível; mensagens são acessíveis.
- **Implementação:** o estado `Ficha salva` passou a ser uma confirmação transitória de 1,8 s; em seguida o indicador volta a ficar oculto. `Alterações pendentes`, `Salvando…` e erro continuam visíveis somente enquanto relevantes, com retry preservado. A mudança respeita movimento reduzido e não altera a rota nem a fila de autosave.
- **Revisão lógica:** pendências continuam enfileiradas durante gravações em voo; sucesso só é mostrado após resposta positiva; erro mantém o snapshot e o botão `Tentar novamente`; novas edições substituem/reenfileiram o snapshot sem perder o valor final. Nenhum dado, autorização ou persistência foi alterado.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (5 arquivos, 10 testes passaram); `git diff --check` (passou). Conferência visual final de resposta lenta, erro, teclado e 390 px fica para o aceite do usuário.
- **Fluxo para conferência:** altere um campo, confirme `Alterações pendentes` → `Salvando…` → `Ficha salva`, aguarde o desaparecimento da confirmação, provoque uma falha se desejar verificar `Tentar novamente` e confirme que o estado não cria uma barra permanente em 390 px.
- **Validação do usuário:** aceita em 12/11/2026.
- **Commit:** `fix(personagem): torna feedback de salvamento transitório`.

<a id="per-022"></a>

## [ ] PER-022 — Tornar explícita a ação principal do cabeçalho (TASK-019 V2)

- **Status:** Cancelada
- **Prioridade:** Alta
- **Origem:** backlog V2 enviado pelo usuário.
- **Specs afetadas:** `spec/screens/character-sheet.md`.
- **Objetivo:** esclarecer a finalidade do botão circular no canto superior direito.
- **Escopo:** investigar se representa salvar; se sim, usar `Salvar ficha` com estados de carregamento e desabilitação; caso contrário, preservar comportamento e tornar a função explícita por texto ou tooltip.
- **Não inclui:** remoção de ações existentes sem confirmar sua finalidade.
- **Critérios de aceite:** ação identificável sem ambiguidade; estado em andamento acessível; comportamento correto após sucesso e erro.
- **Motivo do cancelamento:** o ajuste visual foi rejeitado; o cabeçalho retorna ao estado anterior e nenhuma ação nova é associada ao selo.
- **Commit:** não aplicável.

<a id="per-023"></a>

## [x] PER-023 — Refinar distribuição dos campos (TASK-021 V2)

- **Status:** Concluída
- **Prioridade:** Média
- **Origem:** backlog V2 enviado pelo usuário.
- **Specs afetadas:** `spec/screens/character-sheet.md`.
- **Objetivo:** organizar melhor o formulário sem perder campos ou funcionalidades.
- **Escopo:** preservar duas colunas no desktop, aproximar propriedades relacionadas, reduzir larguras desnecessárias e usar funcionalmente o espaço ao lado de Nível.
- **Não inclui:** adicionar campos ou alterar dados persistidos sem aprovação.
- **Critérios de aceite:** alinhamentos consistentes; campos relacionados próximos; duas colunas no desktop; uma coluna em 390 px; nenhum campo perdido.
- **Implementação:** a grade de Identidade continua em duas colunas no desktop; o campo Nível usa a linha completa com rótulo e controle lado a lado, eliminando o espaço morto da última célula. Em 390 px ele volta a uma coluna sem overflow.
- **Revisão lógica:** nenhum campo, `name`, valor, limite, autosave, autorização ou persistência foi alterado; somente o posicionamento CSS mudou. O controle de Nível permanece nativo e editável por teclado.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (5 arquivos, 10 testes passaram); `git diff --check` (passou). Conferência visual final em 1366×768 e 390 px fica para o aceite do usuário.
- **Fluxo para conferência:** abra a aba Identidade, confirme a distribuição em duas colunas e a linha de Nível aproveitada no desktop; reduza para 390 px e confirme empilhamento, edição e ausência de rolagem horizontal.
- **Validação do usuário:** aceita em 12/11/2026.
- **Commit:** `refactor(personagem): distribui campos da identidade`.

<a id="per-024"></a>

## [x] PER-024 — Refinar superfícies e bordas (TASK-022 V2)

- **Status:** Concluída
- **Prioridade:** Média
- **Origem:** backlog V2 enviado pelo usuário.
- **Specs afetadas:** `spec/screens/character-sheet.md`.
- **Objetivo:** integrar formulário, retrato e atributos em uma superfície Dark Fantasy premium.
- **Escopo:** remover bordas externas redundantes, reduzir contraste secundário, diferenciar containers por tonalidades sutis e preservar o dourado como destaque.
- **Não inclui:** trocar identidade visual, paleta aprovada ou estrutura funcional da ficha.
- **Critérios de aceite:** hierarquia visual clara; bordas secundárias discretas; containers distinguíveis; contraste acessível em desktop e mobile.
- **Implementação:** a superfície externa da ficha, o formulário, o retrato e os cards de atributos agora usam camadas escuras coordenadas, bordas secundárias suavizadas e realce dourado reservado para foco e informação. Sombras internas discretas preservam separação sem criar molduras redundantes.
- **Revisão lógica:** alteração exclusivamente visual; conteúdo, campos, ações, estados de autosave, autorização, persistência e responsividade estrutural permanecem inalterados. O foco continua distinguível e o contraste principal não depende apenas da borda.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (5 arquivos, 10 testes passaram); `git diff --check` (passou). Conferir visualmente contraste, foco, movimento reduzido e 390 px no aceite.
- **Validação do usuário:** aceita em 12/11/2026.
- **Commit:** `style(personagem): integra superfícies da ficha`.

<a id="per-025"></a>

## [x] PER-025 — Refinar navegação por abas (TASK-023 V2)

- **Status:** Concluída
- **Prioridade:** Média
- **Origem:** backlog V2 enviado pelo usuário.
- **Specs afetadas:** `spec/screens/character-sheet.md`.
- **Objetivo:** tornar a navegação entre Identidade, Condição, Equipamento e Habilidades mais clara e consistente.
- **Escopo:** distinção da aba ativa, hover, foco, espaçamentos e navegação horizontal responsiva.
- **Não inclui:** alterar conteúdo, autorização ou ordem das seções sem decisão aprovada.
- **Critérios de aceite:** aba ativa identificável sem depender apenas de cor; foco visível; navegação por teclado; sem overflow indevido.
- **Implementação:** as quatro abas mantêm a ordem e recebem hover, fundo ativo, sublinhado independente de cor e foco visível; em telas estreitas a navegação usa rolagem horizontal com pontos de encaixe, sem expandir a página.
- **Revisão lógica:** nenhuma aba, conteúdo, autorização ou persistência foi alterada. Os controles continuam botões nativos, navegáveis por teclado, e o estado ativo permanece controlado pelo componente existente.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (5 arquivos, 10 testes passaram); `git diff --check` (passou). Conferir visualmente quatro abas, foco, teclado, leitor de tela e 390 px no aceite.
- **Validação do usuário:** aceita em 13/11/2026.
- **Commit:** `style(personagem): refina navegação por abas`.

<a id="per-026"></a>

## [x] PER-026 — Validar resultado e executar regressão da ficha (TASK-024 V2)

- **Status:** Concluída
- **Prioridade:** Alta
- **Origem:** backlog V2 enviado pelo usuário; task final do ciclo V2.
- **Specs afetadas:** `spec/screens/character-sheet.md`, `spec/system/security-and-data.md` se houver achado de autorização.
- **Objetivo:** validar o resultado integrado em navegador a 100% de zoom antes de encerrar o ciclo.
- **Escopo:** carregamento dos dados, edição individual, persistência, retratos, modificadores, abas, responsividade e ausência de rolagem horizontal indevida.
- **Não inclui:** corrigir silenciosamente escopos fora das tasks anteriores; cada regressão deve gerar ajuste na task responsável ou nova task.
- **Critérios de aceite:** evidências visuais registradas; fluxos autorizados e erros recuperáveis; desktop e mobile aprovados; arquivos modificados informados.
- **Dependências:** PER-019 a PER-025, conforme aplicável.
- **Revisão lógica:** o ciclo visual não alterou contratos de persistência, autorização, escopo de campanha/personagem ou ações do servidor. A ficha continua protegida antes de revelar dados; autosave, upload, equipamento, abas e recuperação de erro permanecem nos fluxos já validados pelas tasks individuais.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (5 arquivos, 10 testes passaram); `npm run prisma:validate` (passou); `git diff --check` (passou). A rota local protegida foi aberta sem sessão e redirecionou para `/entrar`, sem revelar dados privados; a conferência autenticada de 1366×768 e 390 px depende de sessão disponível no navegador do usuário.
- **Fluxo para conferência:** com uma sessão de Mestre, abra a ficha em 100% de zoom, confira Identidade, retrato, cards, autosave e quatro abas em 1366×768; repita em 390 px, edite um campo, recarregue e confirme persistência; verifique também erro recuperável e ausência de rolagem horizontal.
- **Validação do usuário:** aceita em 13/11/2026.
- **Commit:** `test(personagem): conclui regressão da ficha`.

<a id="per-027"></a>

## [x] PER-027 — Padronizar componentes reutilizáveis (TASK-012 do backlog)

- **Status:** Concluída
- **Prioridade:** Média
- **Origem:** `tasks/BACKLOG-PERSONAGEM.md`, TASK-012.
- **Specs afetadas:** [Ficha do aventureiro](../spec/screens/character-sheet.md).
- **Objetivo:** consolidar componentes visuais repetidos da ficha para manter hierarquia, estados e acessibilidade consistentes.
- **Escopo:** extrair padrões compartilhados de cabeçalho de seção, campos e feedback da ficha sem alterar contratos de persistência, autorização ou o comportamento das abas.
- **Não inclui:** reescrever o layout, mudar a identidade visual aprovada ou alterar dados persistidos.
- **Critérios de aceite:** os componentes reutilizados preservam rótulos, foco, estados de erro/sucesso, responsividade e os fluxos existentes; nenhuma tela perde campos ou ações.
- **Implementação:** o cabeçalho contextual da ficha foi extraído para `CharacterSheetHeader` e a grade dos seis atributos para `CharacterAbilityGrid`. Ambos preservam a navegação, os campos `name`, o cálculo de modificadores, a acessibilidade dos controles e os estilos já aprovados.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (5 arquivos, 10 testes passaram); `git diff --check` (passou). Não foram executados DDL, migrações ou alterações de banco.
- **Revisão lógica:** a mudança é estrutural de componentes e não altera sessão, autorização, consultas, isolamento de campanha/personagem, payload de autosave ou ações do servidor. O cabeçalho continua exibindo apenas dados já autorizados pela página; os seis inputs continuam com os mesmos nomes, limites e valores padrão; a grade segue responsiva pelos estilos existentes. Arquivos e alterações preexistentes fora desta task foram preservados.
- **Fluxo para validação:** abrir uma ficha com sessão de Mestre; confirmar retorno para Aventureiros, nome, jogador, espécie, classe e nível; conferir os seis cards de atributos, editar um valor e confirmar o modificador; alternar as abas, testar em 390 px e confirmar que autosave, retrato e navegação continuam funcionando sem rolagem horizontal.
- **Validação do usuário:** aceita em 13/11/2026.
- **Commit:** `refactor(personagem): padroniza componentes reutilizáveis`.

<a id="per-028"></a>

## [x] PER-028 — Corrigir alinhamento do campo Nível

- **Status:** Concluída
- **Origem:** refinamentos finais enviados pelo usuário em 13/11/2026.
- **Specs afetadas:** `spec/screens/character-sheet.md`.
- **Objetivo:** manter a label Nível e seu input no mesmo container, na primeira coluna e com largura proporcional ao valor numérico.
- **Escopo:** corrigir somente a composição visual e o grid do campo, preservando binding, validação, autosave e persistência.
- **Não inclui:** alterar regras de negócio, schema ou os demais campos da Identidade.
- **Critérios de aceite:** label acima do input, ambos alinhados na primeira coluna, sem input excessivamente largo e sem regressão em 390 px.
- **Implementação:** a regra genérica que tratava o último `label` da grade como uma linha especial foi removida. O próprio `label.identity-level-field` agora é um item da primeira coluna e organiza Nível e input em fluxo vertical, com controle de 88 px no desktop e largura disponível em 390 px. O `name="level"`, limites 1–20 e fluxo de autosave permanecem inalterados.
- **Revisão lógica:** alteração somente estrutural/visual; o servidor continua recebendo o mesmo campo e validando o mesmo intervalo. Nenhuma consulta, autorização, persistência ou regra de cálculo foi alterada. Não há margens artificiais nem posicionamento absoluto.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (5 arquivos, 10 testes passaram); `npm run prisma:validate` (passou); `git diff --check` (passou). A conferência visual autenticada em desktop/390 px e a confirmação de persistência ficaram pendentes porque o navegador controlável não tinha sessão de Mestre.
- **Fluxo para validação:** abrir Identidade em 100% de zoom, conferir desktop e 390 px, editar Nível e confirmar autosave/persistência.
- **Validação do usuário:** aceita em 13/11/2026.
- **Commit:** `fix(personagem): corrige nivel e cards de atributos`.

<a id="per-029"></a>

## [x] PER-029 — Refinar composição dos cards de atributos

- **Status:** Concluída
- **Origem:** refinamentos finais enviados pelo usuário em 13/11/2026.
- **Specs afetadas:** `spec/screens/character-sheet.md`.
- **Objetivo:** remover a redundância visual dos nomes completos e apresentar sigla, valor e modificador centralizados.
- **Escopo:** manter seis atributos, grade 3×2, valores e cálculo; expor o nome completo por tooltip acessível.
- **Não inclui:** alterar valores, regras de cálculo, payload ou persistência.
- **Critérios de aceite:** cards idênticos e simétricos, com sigla no topo, valor em destaque, modificador abaixo e nome completo disponível por tooltip acessível.
- **Implementação:** as pseudo-etiquetas que renderizavam os nomes completos no canto superior esquerdo foram removidas. Os cards mantêm a grade 3×2 e exibem somente sigla, valor e modificador; o nome completo permanece apenas em `title` e rótulos acessíveis.
- **Revisão lógica:** valores, `name`, limites, cálculo `floor((valor - 10) / 2)`, autosave e persistência não foram alterados; somente a apresentação e os nomes acessíveis foram refinados.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (5 arquivos, 10 testes passaram); `npm run prisma:validate` (passou); `git diff --check` (passou). A conferência visual autenticada em desktop/390 px ficou pendente porque o navegador controlável não tinha sessão de Mestre; confirmar especificamente que os nomes completos não aparecem visualmente e que o tooltip continua disponível.
- **Fluxo para validação:** conferir os seis cards em desktop e 390 px, editar um valor e confirmar o modificador e o autosave.
- **Validação do usuário:** aceita em 13/11/2026.
- **Commit:** `fix(personagem): corrige nivel e cards de atributos`.

<a id="per-030"></a>

## [ ] PER-030 — Refinar indicador da aba selecionada

- **Status:** Em validação
- **Origem:** refinamentos finais enviados pelo usuário em 13/11/2026.
- **Specs afetadas:** `spec/screens/character-sheet.md`.
- **Objetivo:** tornar o indicador ativo das quatro abas discreto, consistente e identificável por uma única linha dourada fina.
- **Escopo:** estados ativo, inativo, hover e foco de Identidade, Condição, Equipamento e Habilidades.
- **Não inclui:** alterar funcionamento, ordem, conteúdo ou autorização das abas.
- **Critérios de aceite:** não há múltiplas camadas, sombra ou relevo exagerado; a aba ativa mantém contraste sutil, foco visível e navegação por teclado.
- **Implementação:** a aba ativa usa fundo sutil e uma única borda inferior dourada de 1 px; a sombra e a pseudo-linha adicional foram removidas. Hover, foco visível e rolagem horizontal responsiva permanecem.
- **Revisão lógica:** os quatro botões continuam nativos, com a mesma ordem, estado controlado e conteúdo; nenhuma ação, persistência, autorização ou carregamento de aba foi modificado.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (5 arquivos, 10 testes passaram); `npm run prisma:validate` (passou); `git diff --check` (passou). A conferência visual autenticada em desktop/390 px e foco por teclado ficou pendente porque o navegador controlável não tinha sessão de Mestre.
- **Fluxo para validação:** alternar as quatro abas em desktop e 390 px, usando mouse e teclado, e conferir ausência de overflow.
- **Commit:** a definir após aceite.

<a id="per-035"></a>

## [x] PER-035 — Finalização definitiva da aba Condição

- **Status:** Concluída
- **Prioridade:** Alta
- **Origem:** task consolidada enviada pelo usuário em 14/11/2026.
- **Specs afetadas:** [Ficha do aventureiro](../spec/screens/character-sheet.md).
- **Dependência:** PER-034; preservar a integração funcional, cálculos e persistência existentes.
- **Objetivo:** concluir definitivamente a aba Condição como ficha digital compacta, corrigindo os últimos detalhes residuais e homologando os fluxos funcionais sem alterar sidebar, cabeçalho, Identidade ou demais abas.
- **Escopo:** cards superiores sem espaçamento tipográfico artificial; Vitalidade e demais painéis aprovados preservados; Estado atual com controle compacto de exaustão limitado a 0–6; salvaguardas com indicadores padronizados; perícias ordenadas por `localeCompare("pt-BR")`; layout aprovado, distribuição geral e componentes existentes preservados.
- **Regras:** D&D 5e de 2014; defaults de características não inventam escolhas de Ladino/especialização nem sobrescrevem personalizações; Kit de Disfarce só permanece se tiver origem legítima persistida.
- **Não inclui:** mudanças nas demais áreas, zoom artificial, `overflow:hidden` para mascarar layout, componentes duplicados ou estilização nativa destoante.
- **Critérios de aceite:** salvaguardas visíveis e funcionais; cinco cards unidos e centralizados; Vitalidade/Estado atual compactos, com ações agrupadas e quatro linhas verticais; nenhuma seção independente duplicada; perícias sem selects permanentes, em ordem alfabética e com legenda; proficiências/defesas contextuais e verticais, exibindo “Nenhuma” quando vazias; alturas independentes; sem botões brancos de largura total ou overflow horizontal; persistência e regressões verificadas.
- **Revisão lógica obrigatória:** validar renderização, foco, menus/popovers, origem de defaults, escolhas manuais, estados de zero PV, persistência, autorização e responsividade.
- **Diagnóstico:** a porta 3000 estava servindo uma instância antiga de produção via `next/dist/server/lib/start-server.js`, enquanto as alterações eram feitas no código-fonte; a rota atual importa `SheetDetailsEditor` e `ConditionEditor` corretamente. Também havia uma falha de normalização: `exhaustion` podia chegar como string no JSON persistido, fazendo a comparação estrita com `0` falhar. Não foram encontrados componentes Condição duplicados na rota.
- **Implementação:** cards superiores usam composição flexível sem margem artificial entre sinal/número e unidade `m`, com `gap`, `letter-spacing` e `word-spacing` zerados na composição numérica; Exaustão é normalizada como inteiro entre 0–6, usa stepper acessível com botões desabilitados nos limites e estados “Inativa”, “Ativa” ou “Mortal”; salvaguardas usam o mesmo diâmetro visual de 18 px dos indicadores de perícia; `SKILLS` é ordenado por `localeCompare("pt-BR")`, garantindo Prestidigitação antes de Religião; Vitalidade, Proficiências, Defesas, distribuição geral, cabeçalho e sidebar não foram reconstruídos.
- **Revisão lógica:** os cálculos, defaults derivados, persistência e autorização anteriores foram preservados. O Kit de Disfarce não é concedido automaticamente; escolhas do Ladino e especializações continuam não presumidas. O ciclo dos indicadores mantém os estados sem proficiência/proficiente/especialização; ações de Vitalidade continuam contextuais e dano sinaliza concentração; zero PV mantém morte integrada sem reservar espaço. Não houve alteração da sidebar, cabeçalho, Identidade ou demais abas. Não foram usados componentes duplicados para descansos, inspiração, concentração ou morte.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (7 arquivos, 18 testes passaram); `npm run prisma:validate` (passou, sem alteração de banco); `npm run build` (passou com Next.js 16.4.6); `git diff --check` (passou, apenas avisos LF/CRLF); servidor reiniciado com `npm run dev` e localhost respondeu HTTP 200. A inspeção visual autenticada da rota de Krev Zektra, os fluxos interativos completos e a persistência por recarga continuam pendentes porque não há credencial/sessão autenticada acessível ao agente no navegador.
- **Fluxo para validação:** abrir Krev Zektra e outro personagem em 100% de zoom, sidebar expandida/recolhida, 1920×1080 e 1366×768; percorrer toda a aba; confirmar salvaguardas visíveis, cinco cards sem divisórias artificiais, `+2`/`9 m` unidos, Vitalidade com ações agrupadas, Estado atual em quatro linhas, Perícias sem selects e com legenda, tags sem botões brancos largos, Defesas verticais com “Nenhuma”, ausência de overflow, controles contextuais, cálculos, recarga e ausência estrutural de componentes antigos.
- **Validação do usuário:** aceita pelo usuário em 14/11/2026.
- **Commit:** `619ff68 feat(personagem): encerrar aba condição`.

<a id="per-034"></a>

## [ ] PER-034 — Finalização e refinamento da aba Condição

- **Status:** Em validação
- **Prioridade:** Alta
- **Origem:** task consolidada enviada pelo usuário em 13/11/2026.
- **Specs afetadas:** [Ficha do aventureiro](../spec/screens/character-sheet.md).
- **Dependência:** PER-033; preservar as melhorias funcionais e os dados já derivados.
- **Objetivo:** concluir a composição final da aba Condição, removendo duplicidades estruturais e refinando cards, Vitalidade, Estado atual, salvaguardas, perícias, proficiências e defesas sem reconstruir a tela nem alterar outras abas.
- **Escopo:** cards de 75–85 px; Vitalidade com ações e descansos integrados; Estado atual em linhas compactas; morte condicional a zero PV; salvaguardas e perícias com indicadores contextuais; proficiências/defesas em coluna direita; remoção efetiva dos cards independentes do JSX; preservação das regras derivadas e personalizações.
- **Regras:** D&D 5e de 2014; escolhas de perícias/especialização permanecem manuais; defaults oficiais não sobrescrevem registros removidos ou personalizações; Krev Zektra é apenas cenário de validação.
- **Não inclui:** sidebar, cabeçalho, Identidade, demais abas, identidade visual global, zoom artificial ou funcionalidades novas fora do escopo.
- **Critérios de aceite:** cards compactos sem divisórias; `+2` e `9 m` unidos visualmente; Vitalidade sem quantidade permanente e com morte integrada; Estado atual reunindo condições, exaustão, inspiração e concentração; nenhum card independente duplicado no JSX; salvaguardas e perícias sem selects/inputs permanentes; proficiências e defesas com ações contextuais e coluna direita; cálculos e persistência preservados.
- **Revisão lógica obrigatória:** confirmar ausência estrutural dos componentes duplicados, origem válida das proficiências, escolhas pendentes não presumidas, estados de zero PV, persistência e regressão das demais abas.
- **Implementação:** removidos do JSX os cards independentes de Descansos, Inspiração, Concentração e testes contra a morte; ações e estados permanecem nos painéis Vitalidade/Estado atual. Proficiências e Defesas agora ficam dentro da coluna lateral da quarta região, com adição contextual; a derivação do antecedente Criminoso não concede Kit de Disfarce automaticamente. A Vitalidade mantém popover, descanso e morte condicional a zero PV.
- **Revisão lógica:** a integração funcional anterior foi preservada; classes/antecedentes continuam fornecendo somente proficiências fixas, sem presumir escolhas de perícias/especialização. Dados persistidos e personalizações têm precedência. Não houve alteração de autorização, schema, sidebar, cabeçalho, Identidade ou demais abas. Não foram usados `display:none` para os cards duplicados removidos do JSX.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (7 arquivos, 16 testes passaram); `git diff --check` (passou). A validação visual autenticada, persistência por recarga e conferência em três resoluções ainda dependem do aceite do usuário.
- **Fluxo para validação:** abrir Krev Zektra em 100% de zoom; testar sidebar expandida/recolhida e 1366×768, 1440×900 e 1920×1080; percorrer a aba inteira; confirmar ausência estrutural dos cards antigos; testar Vitalidade, morte em zero PV, Estado atual, salvaguardas, perícias, proficiências, defesas e recarga; conferir que Kit de Disfarce não foi criado automaticamente.
- **Validação do usuário:** pendente.
- **Commit:** a definir após aceite.

<a id="per-033"></a>

## [ ] PER-033 — Reestruturação completa e integrada da aba Condição

- **Status:** Em validação
- **Prioridade:** Alta
- **Origem:** task consolidada enviada pelo usuário em 13/11/2026 após os refinamentos da PER-032.
- **Specs afetadas:** [Ficha do aventureiro](../spec/screens/character-sheet.md), [segurança e dados](../spec/system/security-and-data.md) se houver alteração de integração.
- **Dependência:** PER-031 e PER-032; preservar dados e funcionalidades existentes enquanto a composição é reestruturada.
- **Objetivo:** entregar uma única aba Condição compacta, elegante e integrada para uso durante sessões, sem criar seções independentes desnecessárias nem alterar sidebar, cabeçalho, Identidade ou demais abas.
- **Escopo:** cinco cards superiores; Vitalidade com ações e descansos; Estado atual com condições, inspiração, concentração e exaustão; morte integrada à Vitalidade; seis salvaguardas compactas; 18 perícias em duas colunas; proficiências/idiomas e defesas na coluna direita; integração derivada de raça/classe/antecedente/nível; persistência e validação visual em desktop.
- **Regras:** usar D&D 5e de 2014; Krev Zektra será cenário de validação, nunca fonte de valores fixos; escolhas de perícias/especializações e personalizações do Mestre permanecem explícitas; não aplicar regras sem integração validada.
- **Não inclui:** modificar sidebar, cabeçalho, Identidade ou outras abas; remover funcionalidades existentes; alterar identidade visual global; usar zoom artificial; criar componentes paralelos ou duplicados.
- **Critérios de aceite:**
  - cinco cards compactos exibem CA, iniciativa, deslocamento, proficiência e percepção passiva como unidades visuais únicas;
  - Vitalidade reúne PV, PV temporários, dados de vida, dano/cura/PV temporários e descansos com quantidade em popover/modal contextual;
  - Estado atual mostra apenas estado vazio e ação discreta quando não há condições, reunindo inspiração, concentração e exaustão;
  - testes contra a morte aparecem na Vitalidade somente quando aplicáveis e sem espaço vazio quando não aplicáveis;
  - salvaguardas e perícias usam indicadores compactos, estados distintos e ajustes acessíveis sem inputs permanentes;
  - perícias permanecem em duas colunas na ordem alfabética aprovada;
  - proficiências, idiomas e defesas usam tags/controles compactos, com tipo e origem preservados separadamente quando aplicável;
  - defaults derivados de características não sobrescrevem recursos consumidos, escolhas ou personalizações;
  - persistência, autorização, sidebar, Identidade e demais abas não sofrem regressões.
- **Revisão lógica obrigatória:** conferir origem dos dados, cálculos, escolhas manuais, dano tipado, zero PV, concentração, descansos, erros, persistência, autorização e responsividade.
- **Implementação:** a composição foi consolidada em cards superiores, Vitalidade/Estado atual, salvaguardas e duas colunas de perícias com painel lateral. Dano, cura, PV temporários e descansos usam popover contextual; morte aparece dentro da Vitalidade somente com zero PV; condições, inspiração e concentração ficam no Estado atual; as seções duplicadas inferiores foram ocultadas da composição principal. A integração genérica de raça, classe, antecedente e nível fornece defaults sem substituir overrides.
- **Revisão lógica:** não houve alteração da sidebar, cabeçalho, Identidade, demais abas, schema, DDL ou autorização. Defaults derivados preservam dados consumidos e escolhas persistidas; ações rápidas continuam locais até o salvamento autorizado. O layout não usa zoom artificial e os cálculos permanecem cobertos pelos testes de regras e integração.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (7 arquivos, 16 testes passaram); `npm run prisma:validate` (passou anteriormente nesta sequência); `git diff --check` (passou anteriormente nesta sequência). A validação visual autenticada e a persistência por recarga ainda dependem da conferência do usuário.
- **Fluxo para validação:** ficha de Krev Zektra e personagens de outras classes/raças/níveis em 1366×768, 1440×900 e 1920×1080 a 100% de zoom, sidebar expandida/recolhida; conferir cinco cards, popover de Vitalidade, descansos, Estado atual, morte em zero PV, seis salvaguardas, 18 perícias, painel lateral e persistência após recarga; verificar regressão das demais abas.
- **Validação do usuário:** pendente.
- **Commit:** a definir após aceite.

<a id="per-031"></a>

## [ ] PER-031 — Reestruturar funcionalmente a aba Condição

- **Status:** Em validação
- **Prioridade:** Alta
- **Origem:** nova task enviada pelo usuário em 13/11/2026, com referência visual anexada.
- **Specs afetadas:** [Ficha do aventureiro](../spec/screens/character-sheet.md), [segurança e dados](../spec/system/security-and-data.md) quando houver escrita ou leitura nova.
- **Dependência:** PER-004 (estrutura inicial da aba Condição); validar o modelo existente antes de alterar persistência.
- **Objetivo:** transformar Condição em um painel funcional de acompanhamento de combate, vitalidade, perícias, condições, descansos e características defensivas, preservando a identidade visual aprovada da ficha.
- **Escopo:** reorganizar estatísticas principais; implementar vitalidade e ações de dano/cura/PV temporários; testes de resistência; cálculo e especialização de perícias em duas colunas alfabéticas; condições ativas e exaustão; testes contra a morte; inspiração e concentração; percepção passiva; proficiências estruturadas; resistências, imunidades e vulnerabilidades; dados de vida; descanso curto/longo; componentes visuais consistentes e layout responsivo.
- **Regras:** usar exclusivamente D&D 5e de 2014 nesta entrega; consultar o material disponibilizado no projeto; não copiar textos proprietários integralmente; não aplicar penalidades ou automações sem regra validada.
- **Não inclui:** modificar a sidebar ou a aba Identidade aprovadas; misturar regras de 2024; substituir dados existentes por valores fictícios; implementar automações mecânicas sem validação; alterar autorização de campanha/personagem sem atualizar a spec de segurança.
- **Critérios de aceite:**
  - estatísticas, vitalidade, resistências e perícias exibem valores calculados a partir dos dados do personagem, com ajustes manuais separados e sem valores fixos de simulação;
  - as 18 perícias permanecem disponíveis, distribuídas em duas colunas no desktop e reorganizadas responsivamente, com estados sem proficiência, proficiente e especialização;
  - condições, concentração, inspiração, morte, dados de vida e descansos possuem estados claros, ações autorizadas, confirmação quando necessário e recuperação de erro;
  - proficiências, idiomas, resistências, imunidades e vulnerabilidades preservam dados existentes e admitem registros personalizados sem duplicação indevida;
  - regras de PV temporários, cura, testes contra a morte, descanso e percepção passiva são verificadas antes de ativar sua aplicação automática;
  - controles, foco, tooltips, indicadores e campos numéricos seguem a identidade Dark Fantasy, sem containers de altura fixa desnecessários ou overflow em 100% de zoom;
  - queries, escritas, downloads e broadcasts permanecem isolados por campanha/personagem e por papel autorizado, sem expor segredos do Mestre ao jogador.
- **Implementação:** a aba agora recebe os seis atributos persistidos para calcular salvaguardas, perícias, especialização e Percepção Passiva. O painel inclui estatísticas editáveis, PV atuais/máximos/temporários com barra proporcional, dano com absorção de PV temporários, cura limitada, condições oficiais com origem/duração, exaustão sem penalidade automática, concentração com alerta após dano, inspiração, indicadores de morte, proficiências em tags, defesas estruturadas, dados de vida e descansos confirmáveis. Os dados continuam no `overrides` JSON enviado pelo formulário existente; condições legadas sem id são normalizadas sem descartar conteúdo.
- **Regras implementadas:** a entrega segue D&D 5e de 2014 conforme o texto consolidado enviado pelo usuário; PV temporários não acumulam, cura respeita PV máximos, testes contra morte usam três indicadores por estado e dano durante concentração gera apenas alerta para avaliação do teste de Constituição. Penalidades de condições, morte instantânea, resultados naturais e recuperação de recursos não são aplicados automaticamente sem integração validada.
- **Revisão lógica:** a página continua protegida por sessão e `requireCampaignAccess(..., "manage")`; nenhuma query, rota, DDL ou contrato de autorização foi ampliado. O autosave/formulário existente persiste o JSON completo, preservando dados legados e campos de Identidade. Ações rápidas são locais até o salvamento autorizado; descanso curto não cura sem dado disponível; descanso longo recupera somente PV, metade dos dados de vida registrados e reduz uma exaustão. Ações de equipamento, Habilidades, sidebar e Identidade permanecem fora da mudança.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (6 arquivos, 14 testes passaram); `npm run prisma:validate` (passou); `git diff --check` (passou). Não foram executadas migrações, DDL, `db push`, reset ou banco remoto. A validação visual autenticada e a persistência pelo navegador ainda dependem de sessão de Mestre disponível.
- **Fluxo para validação:** abrir uma ficha com sessão de Mestre em 100% de zoom; conferir os cinco cards superiores, testar dano/cura/PV temporários, adicionar/remover condição, marcar concentração e receber dano, marcar inspiração, alternar os seis testes de resistência, proficiência/especialização nas 18 perícias, tags de proficiências/defesas, indicadores de morte e confirmações de descanso; salvar/recarregar e repetir em 1366×768, 1440×900, 1920×1080 e viewport estreita; confirmar que Identidade e sidebar não mudaram.
- **Validação do usuário:** pendente.
- **Commit:** `feat(personagem): reestrutura aba condição`.

<a id="per-032"></a>

## [ ] PER-032 — Refinar visual e funcionalmente a aba Condição

- **Status:** Em validação
- **Prioridade:** Alta
- **Origem:** demanda de refinamento enviada pelo usuário em 13/11/2026.
- **Specs afetadas:** [Ficha do aventureiro](../spec/screens/character-sheet.md), [segurança e dados](../spec/system/security-and-data.md) se houver alteração de integração.
- **Dependência:** PER-031; preservar a implementação funcional já entregue.
- **Objetivo:** finalizar a aba Condição com integração real às características do personagem, composição compacta, controles contextuais e regras de D&D 5e de 2014 sem fixar dados de Krev Zektra.
- **Escopo:** integrar raça/classe/antecedente/nível e escolhas sem sobrescrever personalizações; compactar estatísticas, vitalidade, estado atual, inspiração, concentração, morte e descansos; adicionar tipo/origem ao dano e resumo de resistência/imunidade/vulnerabilidade; transformar ajustes avançados em ações discretas; estruturar defesas; remover mensagens técnicas da interface; revisar responsividade e persistência.
- **Validação de referência:** Krev Zektra (Draconato Negro, Ladino, Criminoso, nível 1, atributos 10/15/10/14/13/13) deve ser usado somente como cenário de teste, nunca como valor fixo no código.
- **Não inclui:** modificar a sidebar ou a aba Identidade aprovadas; reconstruir a identidade visual; remover funcionalidades existentes; usar zoom artificial; misturar D&D 5e de 2014 com regras de 2024; aplicar automaticamente penalidades, morte instantânea, resultados naturais ou recursos sem regra e integração validadas.
- **Critérios de aceite:**
  - características e escolhas concedem apenas as proficiências aplicáveis, preservando escolhas e personalizações manuais;
  - cards superiores exibem `13`, `+2`, `9 m`, `+2` e Percepção Passiva sem espaçamento artificial e com altura compacta;
  - vitalidade tem controles alinhados, estados visuais não mecânicos e dano tipado com resumo antes da confirmação quando houver resistência, imunidade ou vulnerabilidade;
  - estado atual mantém apenas a mensagem vazia e uma ação compacta quando não há condições; origem, duração, observações e exaustão ficam contextuais;
  - salvaguardas, perícias, percepção passiva, proficiências, defesas, concentração, morte, inspiração e descansos usam controles compactos e persistem após recarga;
  - dados de vida aparecem uma única vez como `disponíveis/total dado`, e descansos abrem confirmação contextual;
  - desktop em 1366×768, 1440×900 e 1920×1080, 100% de zoom e sidebar expandida/recolhida não produzem áreas vazias ou overflow indevido.
- **Revisão lógica obrigatória:** verificar origem dos dados, autorização, persistência, escolhas manuais, cálculos, dano tipado, estados de zero PV, concentração, descanso, erros e regressão das demais abas.
- **Implementação:** adicionada derivação genérica de bônus de proficiência por nível, dado de vida, salvaguardas de classe, proficiências fixas de classe/antecedente, idiomas e resistência racial; defaults não substituem valores persistidos. A região superior foi compactada; condições são adicionadas por ação contextual; inspiração e concentração ficaram junto do estado atual; a mensagem técnica foi removida; estados de saúde usam cores discretas não mecânicas; checkboxes receberam aparência temática; dano durante concentração exibe alerta; a ordenação das perícias foi corrigida.
- **Revisão lógica:** Krev Zektra produz, por derivação, proficiência +2, d8/1 dado, salvaguardas DES/INT, Enganação +3, Furtividade +4, Comum/Dracônico e resistência ácida sem qualquer nome ou valor de personagem no código. Dados existentes em `overrides` têm precedência; escolhas não derivadas continuam manuais. A página mantém sessão e `requireCampaignAccess(..., "manage")`; não houve DDL, nova query, mudança de autorização ou alteração da sidebar/Identidade. Ações de dano e cura continuam locais até o salvamento autorizado; penalidades e resultados de regras não validadas não são aplicados automaticamente.
- **Verificações:** `npx tsc --noEmit` (passou); `npm test -- --run` (7 arquivos, 16 testes passaram); `npm run prisma:validate` (passou); `git diff --check` (passou). Validação visual autenticada, persistência por recarga e comparação em três resoluções ainda dependem da conferência do usuário.
- **Fluxo para validação:** abrir Krev Zektra e ao menos um personagem de outra classe/raça/nível; testar a composição em 1366×768, 1440×900 e 1920×1080, com zoom 100%; conferir cards `13`, `+2`, `9 m`, `+2`, Percepção Passiva, vitalidade e controles alinhados; adicionar condição somente pelo botão contextual; conferir inspiração/concentração no estado atual; testar derivação de salvaguardas/perícias/idiomas/defesas; aplicar dano com e sem tipo; recarregar e confirmar persistência; repetir com sidebar expandida e recolhida.
- **Validação do usuário:** pendente.
- **Commit:** a definir após aceite.
