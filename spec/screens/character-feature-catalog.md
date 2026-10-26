# Catálogo de habilidades, magias e recursos

> Estado: em validação
> Última atualização: 2026-10-26
> Item relacionado: [PER-008 — Catálogo de habilidades, magias e recursos](../../tasks/MODULE-PERSONAGEM.md#per-008)

## Identificação

- **Rota:** `/campanhas/[id]/mestre/habilidades` e aba Habilidades da ficha `/campanhas/[id]/mestre/personagens/[characterId]`.
- **Papel autorizado:** Mestre com permissão de gerenciamento da campanha.
- **Objetivo:** oferecer, dentro da ficha, uma área pessoal e visualmente organizada para registrar habilidades, truques, magias e recursos de um único aventureiro.
- **Fonte de design:** referências gerais em `docs/FIGMA.md`; tela específica ainda precisa ser conferida/criada no Figma antes da implementação.
- **Requisitos relacionados:** `docs/PRODUCT_SPEC.md`, [Ficha do aventureiro](character-sheet.md) e `spec/system/security-and-data.md`.

## Estrutura e conteúdo

Na aba Habilidades, a ficha apresenta um cabeçalho pessoal, resumo de registros, busca local e quatro grupos: Habilidades, Truques, Magias e Recursos. O botão `Adicionar à ficha` abre um modal limpo, sem navegação para outro catálogo, e cada criação já nasce vinculada exclusivamente ao personagem aberto.

A taxonomia persistida possui ABILITY, SPELL e RESOURCE; no modal, `Truque` é uma magia de nível 0. Magias oferecem nível 1–9, escola, ativação, alcance, duração, componentes, teste/salvaguarda, concentração, ritual, preparo e escalonamento. Habilidades e recursos aceitam usos atuais/máximos e recuperação. A fonte registra a origem. O sistema aceita descrições escritas pelo Mestre, sem copiar textos proprietários. A estrutura foi conferida contra as regras gratuitas de 2024 em [Spells](https://www.dndbeyond.com/sources/dnd/br-2024/spells/).

## Estados planejados

- **Inicial/carregando:** aguarda autorização e catálogo da campanha.
- **Conteúdo disponível:** permite buscar registros pessoais, alterar o preparo de magias, consumir/restaurar usos e remover o registro da própria ficha.
- **Criação:** modal mantém os campos inseridos diante de falha e adapta os controles ao tipo escolhido. Truques fixam nível 0; magias comuns liberam nível e preparo.
- **Vazio:** explica como criar o primeiro registro pessoal.
- **Erro e recuperação:** mantém os dados do formulário quando a gravação falhar e informa o erro.
- **Sem autorização:** não envia nem exibe o catálogo a usuários sem acesso à campanha.

## Interações e regras

- Somente o Mestre cria, altera uso/preparo ou remove registros estruturais.
- O vínculo é criado na mesma transação do registro e é exclusivo do personagem e da campanha da rota.
- A ficha apresenta cada vínculo no grupo correto, sem transformar automaticamente qualquer registro em “habilidade”.
- A existência de modelos não elimina conteúdo excepcional/homebrew; a fonte informada pelo Mestre documenta a origem, sem concessão automática de bônus mecânico.

## Dados e autorização

- **Dados lidos/escritos:** entradas pessoais e vínculos em `feature_catalog_entries` e `character_feature_assignments`; `ownerCharacterId` impede que uma entrada pessoal seja retornada para outra ficha. `CharacterFeature` legado é preservado, mas não exibido.
- **Escopo de campanha/personagem:** cada leitura, criação, atualização e exclusão filtra simultaneamente campanha, personagem e, para entradas pessoais, `ownerCharacterId`.
- **Checagem no servidor:** sessão e permissão de gerenciamento antes de toda leitura estrutural ou escrita.
- **Arquivos/broadcasts envolvidos:** a definir; nenhum segredo do Mestre pode ser enviado ao jogador.
- **Dados que nunca podem ir ao cliente:** senha, hashes, segredos do Mestre e registros de campanhas diferentes.

## Requisitos de qualidade

- Acessibilidade e teclado: filtros, formulários e vínculos operáveis por teclado, com rótulos e mensagens de erro.
- Responsividade: desktop-first, com fluxo utilizável em telas menores.
- Desempenho percebido/medido: pesquisar e filtrar sem recarregar o catálogo inteiro a cada interação.
- Testes e verificações: autorização cruzada entre campanhas, impedimento de criar/alterar/excluir entrada de outra ficha e limites de usos.

## Decisões pendentes e limitações

- Editor completo de atualização em lote e fluxo de aprovação de homebrew ficam para incrementos posteriores.

## Histórico

| Data | Task | Mudança entregue |
|---|---|---|
| 2026-10-16 | PER-008 | Direção inicial registrada; implementação pendente. |
| 2026-10-23 | PER-008 | Catálogo e vínculos genéricos implementados em validação. |
| 2026-10-26 | PER-008 | Ficha redesenhada como área pessoal; criação em modal para habilidade, truque, magia e recurso; persistência exclusiva por personagem. |
