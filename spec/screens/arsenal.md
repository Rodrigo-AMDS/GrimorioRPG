# Arsenal do Mestre

> Estado: atual
> Última atualização: 2026-11-20

## Identificação

- **Rota:** `/campanhas/[id]/mestre/arsenal`
- **Papel autorizado:** Mestre com permissão de gerenciamento da campanha.
- **Objetivo:** manter o acervo universal de definições de itens da campanha e distribuí-las como instâncias independentes aos personagens.

## Carregamento e estados

- A rota usa `loading.tsx` com o padrão `GrimorioLoading` e o rótulo “Abrindo o Arsenal...”.
- Carregamento, erro de carregamento, acervo vazio e pesquisa sem resultados são estados distintos.
- O erro permite tentar novamente sem alterar dados.

## Cabeçalho e catálogo

- O cabeçalho compacto exibe “Arsenal”, “Acervo de itens da campanha”, quantidade total e o botão funcional “Criar item”.
- O catálogo oferece pesquisa por nome/descrição, categoria, raridade, característica e ordenação por nome, categoria ou raridade.
- Filtros combinam-se no cliente sem recarregamento da página.
- A visualização alterna entre grade e lista. Grade usa cards de altura consistente; lista exibe miniatura, metadados, peso, valor e ações.
- Cada card da grade possui três regiões independentes: faixa de arte de altura fixa, identificação/resumo e rodapé. A faixa de arte possui `padding: 14px`; a imagem é centralizada com `object-fit: contain` e `overflow: hidden`, preservando proporção sem invadir conteúdo ou tocar nas bordas. O botão Editar ocupa e centraliza-se na altura do rodapé. Valores usam moeda legível em pt-BR (`5 PO`, por exemplo) e resumos de dano separam fórmula e tipo apenas quando ambos existem (`1d6 + FOR · Concussão`).
- Imagens usam `object-fit: contain`; itens sem imagem usam placeholder associado à categoria.
- A listagem não exibe a descrição completa nem ações ainda não implementadas. A edição e exclusão continuam disponíveis pelo fluxo existente; a exclusão mantém confirmação e remove cópias distribuídas em transação.
- Cards têm área de arte isolada, imagem proporcional contida e abertura de detalhes ao clicar no card; a edição continua como ação contextual.
- O resumo mecânico separa a fórmula base de um bônus que esteja registrado no próprio item; modificadores de ficha não pertencem ao catálogo.

## Editor universal de criação e edição

- Criação e edição usam rotas dedicadas: `/mestre/arsenal/novo` e `/mestre/arsenal/[itemId]`.
- O cabeçalho possui retorno ao Arsenal, cancelar e salvar; a ação de salvar também permanece no rodapé para formulários longos.
- A lateral fixa contém upload opcional de PNG, JPG e WebP, prévia sem corte (`object-fit: contain`), substituição, desvinculação e resumo do item. Quando existe arte, uma barra compacta logo abaixo da prévia centraliza somente Substituir (dourado) e Remover (vermelho discreto), com quebra responsiva, hover e foco; remover altera somente o vínculo/previsão da imagem, nunca o item.
- Nome e categoria são os únicos campos obrigatórios. Peso, valor, raridade, subcategoria, imagem e descrição são opcionais.
- Valor é informado com quantidade e PC, PP, PE, PO ou PL; a conversão para cobre é feita internamente.
- Categorias são semânticas (arma, armadura, escudo, munição, poção, pergaminho, equipamento, ferramenta, documento, tesouro, material/ingrediente e objeto diverso). A troca de categoria envia somente a seção compatível, evitando a persistência de propriedades antigas incompatíveis.
- Características são chips integrados ao tema: mágico, consumível, equipável, empilhável, requer sintonia, possui cargas e informações ocultas. Elas liberam seções complementares sem obrigar objetos narrativos simples a preenchê-las.
- Armas, armaduras, escudos, munições, consumíveis, equipamentos/ferramentas, pergaminhos e documentos exibem campos específicos. Pergaminhos podem referenciar uma magia do catálogo da própria campanha; informações ocultas de documentos são armazenadas separadas do conteúdo público.
- Efeitos mágicos, requisito de sintonia, máximo/custo/recuperação de cargas e propriedades personalizadas são gravados na definição. Cargas atuais, sintonia ativa, quantidade e equipado permanecem responsabilidade das instâncias de inventário.
- Todos os dados do editor são persistidos em `effectsConfig` versionado (`schemaVersion: 2`) enquanto a migration aditiva do banco não for aprovada. A Server Action valida sessão, campanha, papel de Mestre, tipo/máximo de arquivo e estrutura condicional antes de gravar.
- Ações do editor seguem o padrão visual do Arsenal: salvar usa bronze/dourado, estrela e borda reta; cancelar usa superfície escura e borda bronze discreta. Chips de característica exibem indicador vazio/inativo e marca dourada/ativa, com hover e foco visível.

## Modelo universal e compatibilidade

- `ItemTemplate` continua sendo a definição do Arsenal; `ItemInstance` continua sendo a posse individual do personagem.
- `ItemTemplate.category`, `weight`, `valueInCopper` e `ItemTemplateFeature` separam categoria, dados gerais e características dos efeitos mecânicos legados em `effectsConfig`.
- Categorias iniciais: armas, armaduras, escudos, munições, poções, pergaminhos, documentos, ferramentas, equipamentos, vestuário/acessórios, alimentos/bebidas, materiais/componentes, tesouros, chaves e objetos diversos.
- Características combináveis: mágico, consumível, equipável, empilhável, requer sintonização, amaldiçoado, possui cargas, habilidades vinculadas, informações ocultas e objeto narrativo.
- A migration mantém IDs, imagens, descrições, instâncias e `effectsConfig`; o campo `category` é preenchido por sinais estruturais do JSON legado. Consumíveis com dano/alcance/munição são classificados como munição; consumíveis com efeito/cargas como poções; casos ambíguos ficam como objetos diversos, sem conversão automática para poção. `weight` é copiado quando existe como número no JSON legado.
- Até a aplicação da migration, a rota usa fallback para o schema legado e deriva apenas classificações seguras; nenhum registro é regravado silenciosamente.
- O editor universal mantém `kind` legado derivado da categoria para a integração atual com inventário e ficha. Dados novos permanecem no JSON tipado até que uma migration aprovada normalize campos adicionais.
- Consumidores do inventário projetam a definição versionada (`effectsConfig.weapon.damage`, `damageType`, propriedades, empunhadura e alcance) para a camada de apresentação, com fallback para o formato plano legado. Essa adaptação é somente de leitura: a instância não recebe snapshot nem duplicação dos atributos da definição.
- A projeção também cobre armaduras e escudos: CA, categoria, requisito de Força, penalidade de Furtividade, Destreza e bônus de CA são lidos da seção correspondente da definição versionada, com fallback para atributos planos legados.

## Histórico

| Data | Task | Mudança entregue |
|---|---|---|
| 2026-11-13 | ARS-001 | Modal fecha após sucesso e exibe confirmação temporária e acessível. |
| 2026-11-18 | ARS-002 | Loading dedicado, catálogo universal com filtros/grade/lista e camada de persistência extensível compatível com o inventário existente. |
| 2026-11-18 | ARS-003 | Editor universal dedicado com seções condicionais, valor multimoeda, imagens e configuração versionada. |
| 2026-11-18 | ARS-004 | Refinamento visual de botões principais e chips de características. |
| 2026-11-18 | ARS-005 | Correção de contenção de arte na grade e formatação do catálogo. |
| 2026-11-18 | ARS-006 | Respiro da arte, alinhamento de edição e diretriz catálogo–instância. |
| 2026-11-20 | ARS-008 | Barra minimalista para substituir ou remover a arte do item no editor. |
| 2026-11-20 | ARS-009 | Projeção compatível dos atributos versionados do Arsenal no modal de inventário. |
| 2026-11-20 | ARS-011 | Propriedades estruturadas de armaduras e escudos passaram a ser exibidas no inventário. |
