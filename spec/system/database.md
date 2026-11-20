# Banco de dados

> Estado: atual, sujeito à revisão do schema local antes de qualquer alteração.
> Última atualização: 2026-11-20
> Referência: `schema.prisma` e `docs/DATABASE_REVIEW.md`.

## Princípios

- PostgreSQL e Prisma fazem parte da stack proposta; decisões ainda não aprovadas definitivamente devem continuar identificadas como propostas.
- O schema Prisma versionado é ponto de partida. Não presumir que o banco remoto está sincronizado com ele.
- Queries devem aplicar escopo de campanha e autorização. Preferir selecionar somente campos necessários, com joins ou consultas paralelas quando isso não enfraquecer a autorização.
- Modelos do Arsenal são templates; itens no inventário são instâncias relacionadas ao personagem.
- O Arsenal é catálogo de definições únicas e reutilizáveis por campanha: uma Flecha descreve peso unitário, valor unitário, efeitos e propriedades, sem representar estoque. Quantidade, equipado, cargas restantes, sintonia ativa e demais estado individual pertencem somente a `ItemInstance`; múltiplos personagens podem apontar para o mesmo `ItemTemplate`.
- A migration local `20261118_universal_arsenal` adiciona categoria universal, peso/valor opcionais e características combináveis normalizadas em `item_template_features`. Ela é aditiva, preserva IDs e relacionamentos e não deve ser aplicada em banco remoto sem inspeção, backup e aprovação explícita.
- Enquanto essa migration não for aprovada e aplicada, o editor universal do Arsenal grava uma configuração versionada em `ItemTemplate.effectsConfig`. A definição continua separada de `ItemInstance`; quantidade, cargas atuais, equipado e sintonia ativa não são gravados no template.
- Clientes que exibem inventário devem consultar a definição associada e adaptar, somente para leitura, tanto o JSON versionado quanto o formato plano legado. Não há snapshot automático de dano, tipo de dano ou outras propriedades da definição em `ItemInstance`; exceções futuras exigem decisão arquitetural e documentação explícitas.
- A projeção de leitura inclui propriedades de armaduras e escudos, tais como CA, categoria, requisitos e penalidades. Esses atributos permanecem em `ItemTemplate.effectsConfig`; localização, quantidade e equipamento continuam em `ItemInstance`.
- O catálogo de regras é global e versionado por edição/fonte; a criação e edição usam atualmente a edição D&D 5e 2014. Referências opcionais em `Character` não substituem os campos textuais legados até uma etapa de migração revisada.
- A Etapa 2 grava as referências opcionais de `Character` somente após revalidar os IDs no catálogo e suas compatibilidades; escolhas de grupos ficam em `overrides.ruleChoices`. A migration `20261116_rules_catalog_2024` deve estar aplicada no ambiente antes de habilitar esse fluxo em produção.
- Na inspeção somente leitura de 16/11/2026, o banco usado pela aplicação não possuía `public.rule_species`, as demais tabelas `rule_*`, as colunas de referência em `characters` nem `_prisma_migrations`. O endpoint trata essa divergência como indisponibilidade recuperável; a correção de infraestrutura exige backup, inspeção e aprovação explícita antes de aplicar DDL remoto.
- A migration `20261116_rules_catalog_2014` adiciona a edição 2014 ao enum e o rótulo de especialização por classe; o seed cria espécies, ancestralidades/sub-raças, classes, subclasses, antecedentes e tendências sem aplicar benefícios mecânicos automaticamente.

## Processo de alteração

1. Ler `docs/DATABASE_REVIEW.md`, `schema.prisma`, migrations existentes e configuração local.
2. Descrever a mudança, compatibilidade, rollback e impacto em dados na task.
3. Validar schema e executar testes antes de alterar o banco.
4. Para DDL remoto, exigir inspeção do schema remoto, backup confirmado e aprovação explícita; as proibições listadas em `AGENTS.md` continuam valendo.
5. Atualizar esta spec, a task e documentação de implementação no mesmo commit.

## Histórico

Nenhuma migration remota é declarada por esta spec. Consulte o estado real do ambiente antes de executar comandos de banco.
