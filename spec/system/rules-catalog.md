# Catálogo de regras versionado

> Estado: catálogo 2014 ativo para criação/edição; catálogo 2024 preservado como fonte versionada anterior.

## Escopo

O catálogo é global, versionado por edição e fonte, e não pertence a uma campanha. A criação e edição usam a edição D&D 5e 2014, com descrições resumidas e dados mecânicos estruturados, enquanto registros 2024 permanecem preservados para compatibilidade histórica.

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

Fonte do catálogo ativo: Livro do Jogador de D&D 5e 2014, conforme referência autorizada do projeto. Os antecedentes principais e suas variantes oficiais são registrados sem copiar textos proprietários integralmente; proficiências, equipamentos, idiomas, características e escolhas ficam em dados estruturados para futura automação.

## Migration

As migrations `20261116_rules_catalog_2024` e `20261116_rules_catalog_2014` estão versionadas e aplicadas no banco configurado. A complementação de antecedentes reutiliza as tabelas existentes e exige apenas a execução idempotente do seed 2014.
