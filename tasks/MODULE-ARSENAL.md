# Módulo — Arsenal

> Acervo de modelos de itens da campanha e distribuição para personagens.

## Resumo

- Planejadas: 0
- Em andamento: 1
- Em validação: 8
- Bloqueadas: 0
- Concluídas: 1

<a id="ars-001"></a>
## [x] ARS-001 — Fechar edição do Arsenal após salvar

- **Status:** Concluída
- **Origem:** novo pedido para fechar a tela de edição após salvar e mostrar confirmação temporária.
- **Specs afetadas:** `spec/screens/arsenal.md` (a criar/atualizar durante a implementação).
- **Objetivo:** fechar o modal de edição após sucesso e exibir um toast “Informações salvas” por 5 segundos.
- **Critérios de aceite:** fechamento somente após o servidor concluir; toast acessível por `status`, visível por cinco segundos e dispensável ao sair; erro mantém o modal aberto e informa falha.
- **Implementação:** `ArsenalForge` agora aguarda a ação de salvamento antes de fechar o modal, exibe confirmação transitória por cinco segundos e mantém o editor aberto quando a ação falha. O toast possui `role` acessível e botão de dispensa.
- **Revisão lógica:** o modal só é fechado no caminho de sucesso; falhas síncronas ou assíncronas preservam os dados preenchidos e informam erro. O timer anterior é cancelado antes de iniciar outro e é limpo no desmontar do componente, evitando mensagens presas ou atualizações após a saída.
- **Verificações:** `npx tsc --noEmit`; `npm test -- --run`; `git diff --check`.
- **Fluxo para validação:** abrir a edição de um item, salvar e confirmar que o modal fecha apenas após o salvamento, que `Informações salvas` aparece por até cinco segundos e que pode ser dispensado. Para falha de salvamento, confirmar que o modal permanece aberto e exibe a mensagem de erro.
- **Validação do usuário:** aceita em 13/11/2026.
- **Commit:** `docs(arsenal): registra aceite da ARS-001`.

<a id="ars-002"></a>
## [ ] ARS-002 — Reformular o acervo universal do Arsenal

- **Status:** Em validação
- **Origem:** Reformulação do Arsenal — Fase 01.
- **Specs afetadas:** `spec/screens/arsenal.md`, `spec/system/database.md`.
- **Objetivo:** entregar loading, listagem responsiva com filtros combinados e grade/lista, além de preparar categorias e características universais sem romper os modelos de inventário existentes.
- **Critérios de aceite:** loading não exibe acervo vazio prematuramente; pesquisa, categoria, raridade, características, ordenação e visualizações funcionam combinados; imagens preservam proporção; estados de vazio, busca sem resultado, erro e operação são distintos; definições continuam separadas das instâncias; itens legados seguem recuperáveis; nenhuma ação sem implementação é exibida.
- **Escopo:** atualizar apenas Arsenal, persistência compatível e documentação/spec relacionadas. O formulário definitivo de cadastro/edição permanece para etapa posterior.
- **Implementação:** cards agora isolam a arte em área própria com contenção proporcional, ficaram compactos e clicáveis para detalhes; a grade acomoda mais itens por linha; a toolbar foi compactada; o resumo de dano separa fórmula base de bônus registrado na definição. A classificação legada foi extraída para `lib/arsenal-classification.ts`: consumíveis com sinais de dano/alcance/munição viram munição, consumíveis com efeito/cargas viram poção e casos ambíguos ficam como objetos diversos; munições recebem característica derivada de empilhável. A migration recebeu o mesmo backfill estrutural.
- **Verificações:** `npx tsc --noEmit` passou; teste dedicado de classificação passou; suíte completa passou com 15 arquivos e 46 testes; `npm run build` passou; `git diff --check` passou. A rota continua compatível com o banco sem migrations por fallback. Inspeção visual anterior confirmou Arco Curto, Flecha e Rapieira carregados; a revisão visual da nova composição deve confirmar cards compactos, artes contidas e detalhes.
- **Revisão lógica:** a correção não altera registros existentes nem aplica regra baseada exclusivamente no nome Flecha; a categoria é inferida por propriedades legadas estruturais. O Arsenal não recebe modificadores de personagem: o resumo usa somente `effectsConfig` da definição e explicita qualquer bônus legado como “registrado no item”. A separação template/instância, autorização por campanha, exclusão transacional e fallback de schema permanecem intactos. Imagens não invadem o texto porque a área de mídia tem dimensões próprias e a imagem usa limites máximos com `object-fit: contain`.
- **Limitações registradas:** o editor atual ainda expõe somente os seis tipos legados e não grava características/valor; isso é intencional porque o formulário universal/dinâmico pertence à próxima etapa. A migration foi criada e validada localmente, mas não foi aplicada ao banco remoto; enquanto isso, características normalizadas existentes no banco não migrado não podem ser lidas.
- **Fluxo para validação:** abrir `/campanhas/[id]/mestre/arsenal`; conferir Arco Curto, Flecha e Rapieira, confirmar Flecha como Munição com características Consumível/Empilhável, conferir Rapieira com base `1d8` e eventual bônus legado identificado separadamente, testar cards clicáveis/detalhes, imagens horizontais/verticais/quadradas/transparentes, nomes e descrições extensos, pesquisa + filtros, grade/lista, reload e vínculo no inventário. Não executar a migration remota nesta validação.
- **Validação do usuário:** pendente.
- **Commit:** pendente após aceite.

<a id="ars-003"></a>
## [ ] ARS-003 — Reconstruir o editor universal de itens

- **Status:** Em validação
- **Origem:** Arsenal — Reconstrução definitiva do cadastro de itens.
- **Specs afetadas:** `spec/screens/arsenal.md`, `spec/system/database.md`.
- **Objetivo:** substituir o editor básico por páginas dedicadas, dinâmicas e persistentes para qualquer tipo de item da campanha, preservando a separação entre modelo do Arsenal e instâncias de inventário.
- **Critérios de aceite:** nome e categoria bastam para objetos simples; categorias, subcategorias, características e campos específicos são condicionais; dados públicos e sigilos do Mestre permanecem separados; imagem pode ser incluída, substituída ou desvinculada; valores aceitam moeda; salvar, editar e recarregar preservam os dados; não há regressão na ficha/inventário.
- **Escopo:** cadastro, edição, persistência compatível e documentação do Arsenal. Sem aplicar DDL/migration remota nesta entrega.
- **Implementação:** páginas dedicadas receberam editor universal responsivo, com lateral de arte/preview, valor multimoeda, chips de características e seções condicionais para arma, armadura, escudo, munição, consumível, pergaminho, equipamento/ferramenta e documento. A ação de servidor mantém `kind` compatível com o inventário e persiste uma configuração `schemaVersion: 2` tipada em `effectsConfig`; trocar de categoria elimina campos incompatíveis na gravação. Imagens aceitam PNG/JPG/WebP, podem ser substituídas ou desvinculadas. A listagem entende dano, CA e valor da nova estrutura.
- **Verificações:** `npx tsc --noEmit`, `npm test -- --run` (16 arquivos, 48 testes), `npm run prisma:validate` e `git diff --check` passaram. `npm run build` compilou com sucesso antes da reexecução; a segunda tentativa foi bloqueada por `EPERM` na pasta `.next` ocupada pelo servidor de desenvolvimento. No navegador autenticado, foi criado, listado e reaberto o item temporário `[TESTE TEMP] Espada longa`, confirmando categoria dinâmica, persistência e edição; ele foi removido por ID específico e o Arsenal voltou a `0 itens cadastrados`.
- **Revisão lógica:** toda Server Action revalida sessão, campanha e permissão de gerenciamento antes de ler/gravar. O template não recebe estado de inventário; quantidade, equipado, cargas atuais e sintonia ativa continuam na instância. As notas ocultas integram somente a configuração privada de Mestre e não entram na descrição pública. O upload é limitado a 5 MB e tipos de imagem permitidos. O fallback atual de banco sem migration permanece: nenhum DDL remoto foi executado.
- **Limitações registradas:** faltam a validação manual completa dos nove exemplos representativos e capturas persistidas das telas; a implementação foi validada ao vivo para arma e por testes de tipagem/persistência base. O botão de remover arte desvincula o asset do modelo, mas não apaga o arquivo físico para não correr o risco de remover mídia compartilhada.
- **Fluxo para validação:** abra `A Primeira Fissura > Arsenal > Criar item`; confira a prévia ao digitar nome/categoria/raridade, alterne categorias e características, crie ao menos uma arma, poção, documento com informação oculta e objeto diverso só com nome/categoria. Salve, abra Editar e recarregue. Confira na grade e lista a categoria/dano/CA/valor. Teste adicionar, substituir e remover uma arte. Não aplique a migration remota.
- **Validação do usuário:** pendente.
- **Commit:** pendente após aceite.

<a id="ars-004"></a>
## [ ] ARS-004 — Refinar botões e chips do editor

- **Status:** Em validação
- **Origem:** refinamento visual pontual do cadastro de itens.
- **Specs afetadas:** `spec/screens/arsenal.md`.
- **Objetivo:** alinhar salvar, cancelar e características à identidade de bronze, dourado e bordas retas do Grimório, sem alterar formulário ou persistência.
- **Critérios de aceite:** salvar usa o padrão do botão Criar item; cancelar é discreto; chips distinguem estados ativo/inativo com hover e foco; não há vermelho fora de erro/destruição; a interação existente continua intacta.
- **Implementação:** ações principais receberam classes próprias, com borda reta, tipografia em caixa alta, cancelar escuro/bronze e salvar dourado com estrela. Os chips agora têm indicador vazio no estado inativo e marca dourada no ativo, com hover e foco visível.
- **Verificações:** `npx tsc --noEmit` e `git diff --check` passaram. No navegador integrado, a criação de item exibiu Cancelar e Salvar item com a nova composição; o chip Mágico alternou para estado marcado e abriu a seção dinâmica correspondente.
- **Revisão lógica:** a alteração só troca classes e CSS. Mantém sem alterações os nomes, valores e eventos de inputs/ações; o foco visível preserva navegação por teclado; vermelho continua exclusivo para o alerta de erro.
- **Fluxo para validação:** abra `Arsenal > Criar item`; confira salvar dourado com estrela, cancelar escuro e reto, e alterne Mágico/Consumível para verificar fundo bronze, borda dourada, indicador e foco por teclado.
- **Validação do usuário:** pendente.
- **Commit:** pendente após aceite.

<a id="ars-005"></a>
## [ ] ARS-005 — Corrigir grade e formatação do catálogo

- **Status:** Em validação
- **Origem:** refinamento da listagem do Arsenal com a Maça cadastrada pelo usuário.
- **Specs afetadas:** `spec/screens/arsenal.md`.
- **Objetivo:** isolar a arte dos cards de grade, organizar seus três blocos e corrigir apresentação de moeda e propriedades, sem mudar dados ou a tabela.
- **Critérios de aceite:** arte sempre contida e proporcional; card possui arte, resumo e rodapé independentes; valores usam moeda brasileira sem zeros artificiais; dano/tipo usam separador apenas quando existem; visualização em lista preserva a estrutura.
- **Escopo:** somente `ArsenalCatalog` e CSS de catálogo. Não modificar formulário, banco ou qualquer registro existente.
- **Implementação:** a grade agora possui região de arte com 136 px, corpo de identificação/resumo e rodapé independente para peso, valor e edição. A arte centraliza no contêiner, limita largura e altura com margem interna e usa `object-fit: contain` com dupla proteção por `overflow: hidden`. A tabela foi preservada. Moedas passam a preferir a unidade definida pelo item ou unidade exata mais legível, com `Intl.NumberFormat("pt-BR")`; dano e tipo usam ` · ` apenas se os dois existirem.
- **Verificações:** `npx tsc --noEmit`, `npm test -- --run` (16 arquivos, 48 testes) e `git diff --check` passaram. No navegador integrado, os dois registros existentes de Maça permaneceram intactos e exibiram `1d6 + FOR · Concussão`, `4 lb` e `5 PO` tanto em grade quanto em lista.
- **Revisão lógica:** a mudança é exclusivamente de componente de apresentação e CSS: não envia ações ao servidor, não altera `effectsConfig`, imagens ou instâncias. Dados ausentes renderizam `—`, evitando separadores e valores artificiais. O cálculo `+ FOR` é preservado como fórmula definida no item, sem introduzir modificador de ficha no catálogo.
- **Limitações registradas:** o acervo real atualmente contém apenas artes das Maças; não foram criados registros nem alterados dados do usuário para simular arquivos quadrados, horizontais, verticais ou transparentes. A contenção foi implementada por dimensões do contêiner e limites proporcionais, independentemente dessas proporções.
- **Fluxo para validação:** abra `Arsenal` em grade e confira que as artes da Maça ficam confinadas à faixa superior, sem alcançar nome/resumo/rodapé; confirme `1d6 + FOR · Concussão` e `5 PO`. Alterne para lista e confira a mesma formatação, sem mudança estrutural na tabela.
- **Validação do usuário:** pendente.
- **Commit:** pendente após aceite.

<a id="ars-006"></a>
## [ ] ARS-006 — Ajustar acabamento dos cards e registrar catálogo

- **Status:** Em validação
- **Origem:** ajuste final de espaçamento/alinhamento e diretriz de arquitetura do Arsenal.
- **Specs afetadas:** `spec/screens/arsenal.md`, `spec/system/database.md`.
- **Objetivo:** adicionar respiro real à arte, centralizar Editar no rodapé e tornar explícita a diferença entre definições de catálogo e estado individual do inventário.
- **Critérios de aceite:** arte não toca bordas; Editar é centrado verticalmente; nenhum registro real é modificado; documentação afirma uma definição reutilizável por item e estado individual em instâncias.
- **Escopo:** CSS de catálogo e documentação. Nenhuma mudança de banco, formulário, inventário ou dados de item.
- **Implementação:** a região de arte recebeu `padding: 14px`; a imagem continua proporcional com `object-fit: contain`. O contêiner da ação de edição ocupa a altura do rodapé e centraliza o botão verticalmente. A diretriz de catálogo único e instâncias individuais foi registrada na especificação de banco.
- **Verificações:** `npx tsc --noEmit` passou. No navegador integrado, as duas Maças existentes permaneceram no acervo, com arte espaçada das bordas e Editar no rodapé. Pela trilha desta conversa, não há Maça criada pelo agente: somente a Espada longa temporária foi criada e posteriormente removida; portanto, nenhuma Maça foi excluída.
- **Revisão lógica:** somente CSS de apresentação e documentação foram alterados; não há ação de escrita no banco, mudança de inventário ou mutação de registros. O modelo descrito mantém `ItemTemplate` como definição compartilhável e `ItemInstance` como estado individual.
- **Fluxo para validação:** abra a grade do Arsenal e confira o respiro ao redor da arte da Maça e o Editar centralizado no rodapé. Confirme que os dois registros existentes continuam disponíveis e que a documentação técnica descreve catálogo versus inventário.
- **Validação do usuário:** pendente.
- **Commit:** pendente após aceite.

<a id="ars-007"></a>
## [ ] ARS-007 — Excluir definições do Arsenal com integridade preservada

- **Status:** Em andamento
- **Origem:** ação de exclusão no catálogo e na edição, com bloqueio quando houver vínculos de inventário.
- **Specs afetadas:** `spec/screens/arsenal.md`, `spec/system/database.md`.
- **Objetivo:** permitir a remoção confirmada de definições sem vínculo, impedir a remoção de qualquer definição já distribuída e manter instâncias individuais intactas.
- **Critérios de aceite:** menus de três pontos existem em grade e lista; a edição oferece ação destrutiva discreta; confirmação é modal próprio com nome dinâmico; backend revalida autorização, escopo e vínculos; exclusão não remove instâncias, atualiza o catálogo e informa sucesso/erro.
- **Escopo:** módulo Arsenal, Server Action, componentes de interface e documentação. Sem DDL, migrations, alterações de inventário ou exclusão em cascata.
- **Implementação:** em andamento.
- **Verificações:** pendentes.
- **Revisão lógica:** pendente.
- **Fluxo para validação:** pendente.
- **Validação do usuário:** pendente.
- **Commit:** pendente após aceite.

<a id="ars-008"></a>
## [ ] ARS-008 — Refinar ações da arte no editor do Arsenal

- **Status:** Em validação
- **Origem:** ajuste visual pontual das ações Substituir e Remover na área de imagem.
- **Specs afetadas:** `spec/screens/arsenal.md`.
- **Objetivo:** tornar o gerenciamento da arte uma barra compacta e discreta, coerente com o design medieval do Grimório, sem alterar o fluxo de upload ou persistência.
- **Critérios de aceite:** apenas Substituir e Remover, centralizados abaixo da arte dentro de sua largura; sem colisão, overflow ou espaçamento excessivo; Substituir dourado e Remover vermelho discreto; hover, foco, desabilitado e responsividade adequados; ações preservam seus efeitos atuais.
- **Escopo:** somente marcação do editor, CSS e especificação da tela. Sem alterações de dados, uploads, persistência ou demais partes do formulário.
- **Implementação:** o identificador “Imagem do item” foi removido da apresentação. A barra agora contém somente Substituir e Remover no mesmo grupo flexível, centralizado com `justify-content: center`, `align-items: center`, `flex-wrap: wrap` e `gap`. A largura é limitada ao painel de arte; foram removidas a margem vertical herdada pelo `label` e a distribuição `space-between` que causavam o empilhamento.
- **Verificações:** `npx tsc --noEmit` passou; `git diff --check` passou. No navegador integrado, autenticado como `teste`, a edição da Maça foi conferida em desktop e em viewport de 390 × 800 px; as duas ações ficaram centralizadas e na mesma linha, sem texto colidindo, overflow ou alteração de dados. O viewport temporário foi restaurado.
- **Revisão lógica:** a correção altera somente CSS de apresentação. O input de arquivo permanece dentro do `label` de Substituir, e Remover continua apenas a limpar a prévia e marcar `removeImage`, que só é persistido se o formulário for salvo. Não houve clique em Substituir, Remover ou Salvar durante a validação.
- **Fluxo para validação:** abra a edição de um item com arte e confira, abaixo da imagem, somente Substituir e Remover centralizados. Reduza a janela para confirmar que permanecem dentro da largura da imagem, sem sobreposição. Use Cancelar ao terminar; não escolha arquivo nem salve.
- **Validação do usuário:** pendente.
- **Commit:** pendente após aceite.

<a id="ars-009"></a>
## [ ] ARS-009 — Sincronizar atributos da definição no inventário

- **Status:** Em validação
- **Origem:** dano da Maça cadastrado no Arsenal aparecia como “Não definido” no modal da instância do personagem.
- **Specs afetadas:** `spec/screens/arsenal.md`, `spec/screens/adventurer-management.md`, `spec/system/database.md`.
- **Objetivo:** projetar os atributos mecânicos da definição `ItemTemplate` no modal de inventário, preservando quantidade, localização e equipamento como estado exclusivo de `ItemInstance`.
- **Critérios de aceite:** Maça mostra `1d6 + FOR · Concussão` no Arsenal e no inventário, equipada ou não, inclusive após recarregar; definições versionadas e legadas são lidas; nenhum atributo de definição é duplicado na instância.
- **Escopo:** normalização somente de leitura entre o JSON versionado do Arsenal e o consumidor legado da ficha, testes, specs e validação visual. Sem alteração de banco, migration ou registros.
- **Implementação:** `lib/item-template-display.ts` centraliza a projeção de `effectsConfig` para a camada de apresentação. A projeção prioriza a estrutura versionada (`weapon.damage`, `weapon.damageType`, propriedades, empunhadura e alcance) e usa o formato plano como fallback compatível. `EquipmentBoard` aplica a mesma leitura às instâncias e ao catálogo, sem alterar a query que vincula `ItemInstance.template` nem persistir snapshots.
- **Verificações:** `npx vitest run tests/item-template-display.test.ts tests/arsenal-item-config.test.ts` passou (4 testes); `npx tsc --noEmit` passou; `git diff --check` passou. No navegador integrado, autenticado como `teste`, o Arsenal exibiu Maça `1d6 · Concussão` e Azagaia `1d6 · Perfurante`. No inventário da personagem Blanca, a Maça exibiu `DANO 1d6 · Concussão` equipada e desequipada; após restaurar o equipamento original e recarregar a página, o mesmo valor persistiu. A Azagaia também exibiu `DANO 1d6 · Perfurante`. Nenhum item foi criado, excluído ou alterado; a troca temporária de equipamento da Maça foi restaurada para a mão principal do conjunto 1.
- **Revisão lógica:** a leitura da instância já selecionava a relação `template`; a falha era exclusivamente o consumidor assumir propriedades planas, enquanto o editor atual grava o JSON versionado aninhado. O adaptador é puro e de leitura, prioriza valores válidos da definição atual e preserva fallback para registros legados. Quantidade, localização e equipado continuam provenientes da instância, e nenhuma Server Action, persistência, autorização ou schema foi modificado. Valores ausentes continuam exibindo o fallback visual somente quando realmente ausentes, em vez de substituir dados existentes por “Não definido”.
- **Fluxo para validação:** abra Arsenal e confira Maça `1d6 · Concussão`; abra a ficha de Blanca > Equipamento > Maça e confira o mesmo valor. Desequipe e equipe novamente, recarregue a página e confirme que o dano continua visível. Abra Azagaia para confirmar `1d6 · Perfurante`. Ao finalizar, mantenha a Maça na mão principal do conjunto 1.
- **Validação do usuário:** pendente.
- **Commit:** pendente após aceite.

<a id="ars-010"></a>
## [ ] ARS-010 — Refinar miniaturas da Mochila

- **Status:** Em validação
- **Origem:** imagens de itens, incluindo a Maça, eram exibidas sem respiro e podiam parecer cortadas nos cards da Mochila.
- **Specs afetadas:** `spec/screens/adventurer-management.md`.
- **Objetivo:** conter proporcionalmente a arte dos itens nos cards da Mochila, sem alterar seus dados, estrutura ou dimensões.
- **Critérios de aceite:** arte centralizada, integral, com `object-fit: contain`, escala ligeiramente menor e espaçamento interno; nome, quantidade e indicadores de equipamento preservados.
- **Escopo:** somente CSS da miniatura dos cards da Mochila, documentação e validação visual. Sem alterações de imagem, persistência ou layout estrutural.
- **Implementação:** o seletor da imagem direta do card recebeu uma área interna delimitada acima do rótulo: `inset` reserva margem ao redor e espaço para o nome; largura/altura são calculadas dentro dessa área; `object-fit: contain` e `object-position: center` preservam a proporção e centralizam a arte. O card, seus indicadores e dados não foram alterados.
- **Verificações:** `npx tsc --noEmit` passou; `git diff --check` passou. No navegador integrado, autenticado como `teste`, a Mochila de Blanca exibiu a Maça e a Azagaia inteiras, centralizadas e com respiro visível, preservando os rótulos `Equipado`/`Disponível`, quantidade e nomes. Nenhum item, imagem ou estado do inventário foi criado, editado ou removido.
- **Revisão lógica:** a regra é CSS exclusiva para `img` filha direta de `.pack-item` dentro de `.backpack-grid`. Não altera fontes, URLs, consultas, eventos de arraste, seleção, indicadores, dimensões dos cards ou persistência. `overflow: hidden` do card permanece apenas como proteção; a contenção é realizada pela área interna e pelo `object-fit: contain`.
- **Fluxo para validação:** abra a ficha de Blanca > Equipamento e role até Mochila. Confira que Maça e Azagaia aparecem completas, centralizadas e sem tocar as bordas, mantendo seus nomes, `×1` e os indicadores de estado. Itens verticais, horizontais, quadrados e transparentes devem permanecer proporcionais na mesma área, sem corte.
- **Validação do usuário:** pendente.
- **Commit:** pendente após aceite.

<a id="ars-011"></a>
## [x] ARS-011 — Exibir propriedades de armaduras no inventário

- **Status:** Concluída
- **Origem:** a Cota de Malha no inventário não mostrava a Classe de Armadura e outros atributos já cadastrados no Arsenal.
- **Specs afetadas:** `spec/screens/adventurer-management.md`, `spec/screens/arsenal.md`, `spec/system/database.md`.
- **Objetivo:** exibir, no modal de instâncias, propriedades mecânicas relevantes das definições do Arsenal, com destaque para CA de armaduras e bônus de escudos.
- **Critérios de aceite:** Cota de Malha exibe CA 16, tipo, Força mínima e Furtividade; armas, armaduras e escudos mostram somente atributos aplicáveis; nenhum valor é duplicado na instância.
- **Escopo:** adaptação de leitura, apresentação do modal, testes, specs e validação visual. Sem migration, gravação de item, alteração de imagem ou mudança de estado do inventário.
- **Implementação:** `itemTemplateDisplayConfig` passou a projetar categoria, requisito de Força, penalidade de Furtividade, Destreza e bônus de CA da definição versionada. `EquipmentBoard` monta uma lista dinâmica de propriedades para armas, armaduras e escudos e a exibe entre descrição e dados individuais; a CA ou bônus de CA recebe destaque visual. O editor já possuía todos os campos de armadura necessários, portanto não houve alteração de cadastro, banco ou dados.
- **Verificações:** `npx vitest run tests/item-template-display.test.ts` passou (3 testes); `npx tsc --noEmit` passou; `git diff --check` passou. No navegador integrado, autenticado como `teste`, o Arsenal exibiu Cota de Malha com `CA 16`. No inventário de Blanca, o modal exibiu `Classe de Armadura 16`, `Tipo Armadura pesada`, `Força mínima 13`, `Furtividade Desvantagem` e `Destreza Não aplica modificador`. A Maça também foi conferida e exibiu somente seus atributos aplicáveis (`1d6 · Concussão` e `Uma mão`). Nenhum item, imagem ou estado de inventário foi alterado.
- **Revisão lógica:** os valores do modal são derivados da relação já existente entre instância e `ItemTemplate`; a instância continua fornecendo exclusivamente localização, estado, quantidade e peso. A adaptação aceita a estrutura versionada e atributos planos legados. A seção não é renderizada sem propriedades aplicáveis, e as categorias distinguem armadura de escudo pelo `category` do template. Nenhuma autorização, Server Action, query de escrita, persistência ou schema foi modificada.
- **Fluxo para validação:** abra Arsenal e confira a Cota de Malha com `CA 16`. Em Blanca > Equipamento > Cota de Malha, confira a seção Propriedades entre descrição e localização, com CA destacada, tipo, Força mínima e Furtividade. Abra Maça para confirmar que armas continuam exibindo somente dano e empunhadura. Não altere ou salve nenhum item nesta validação.
- **Validação do usuário:** aceita em 20/11/2026.
- **Commit:** `feat(inventory): exibe propriedades do Arsenal` (`432236a`).
