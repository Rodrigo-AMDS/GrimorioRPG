# Catálogo de regras 2024

> Estado: em implementação — Etapa 1 (`PER-057`).

## Escopo

O catálogo é global, versionado por edição e fonte, e não pertence a uma campanha. A implementação inicial usa a base aberta do SRD 5.2.1, sob CC-BY-4.0, com descrições resumidas e dados mecânicos estruturados. Conteúdo do Livro do Jogador 2024 que não estiver disponível em fonte aberta/licenciada permanece pendente e não é inventado.

## Entidades

- `RuleSource`: edição, tipo, referência e atribuição.
- `RuleSpecies` e `RuleSpeciesOption`: espécies e opções relacionadas, sem confundir subespécie, variante e ancestralidade.
- `RuleClass`, `RuleSubclass`, `RuleClassProgression` e `RuleSpellSlotProgression`: classes, especializações, níveis 1–20 e espaços.
- `RuleBackground`, `RuleAlignment` e `RuleProficiency`: antecedentes, tendências descritivas e proficiências tipadas.
- `RuleFeature` e tabelas de vínculo: características reutilizáveis por origem e nível.
- `RuleChoiceGroup`/`RuleChoiceOption`: escolhas com nível, quantidade, pré-requisitos e benefícios estruturados.
- `RuleSpellcastingProfile`: atributo, início, progressão, aquisição, ritual e Magia de Pacto.

As fichas recebem apenas referências opcionais (`speciesRuleId`, `classRuleId`, `subclassRuleId`, `backgroundRuleId`, `alignmentRuleId` e opções). `species`, `className`, `background`, atributos, overrides, habilidades e recursos legados permanecem preservados.

## Segurança e compatibilidade

O endpoint `/api/rules-catalog` exige sessão e retorna somente dados globais do catálogo. Nenhum dado de campanha, personagem, senha ou segredo é incluído. A migração não converte automaticamente textos antigos nem aplica bônus; essa conversão ficará para uma etapa posterior com revisão por personagem.

## Fontes e limitações

Fonte da primeira carga: [SRD v5.2.1](https://www.dndbeyond.com/srd), disponibilizado sob Creative Commons Attribution 4.0 International. O SRD não replica todo o conteúdo dos livros-base; por isso a seed inicial cobre somente espécies, classes, antecedentes e regras abertas registradas no código. Subclasses, características detalhadas, equipamento inicial e listas de magia devem ser adicionados em incrementos com fonte autorizada.

## Migration

`prisma/migrations/20261116_rules_catalog_2024/migration.sql` é versionada, mas não foi aplicada ao banco configurado. Antes de qualquer DDL remoto é obrigatório inspecionar o schema real, obter backup e receber aprovação explícita conforme `AGENTS.md`.
