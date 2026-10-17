# Módulo — Personagem

> Ficha do aventureiro, identidade, condição, equipamento, habilidades e persistência. Specs principais: [ficha](../spec/screens/character-sheet.md), [catálogo de habilidades](../spec/screens/character-feature-catalog.md) e [segurança](../spec/system/security-and-data.md).

## Resumo

- Planejadas: 6
- Em andamento: 0
- Em validação: 0
- Bloqueadas: 0
- Concluídas: 2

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
## [ ] PER-004 — Estruturar a aba Condição

- **Status:** Planejada
- **Objetivo:** organizar perícias, proficiências, inspiração, salvaguardas contra morte, bônus, deslocamento e Dados de Vida.
- **Inclui:** tabela de perícias; proficiências separadas; bloco de inspiração/morte; sinal `+`; unidade `m`; opções válidas de Dados de Vida.
- **Decisões pendentes:** multiclasse, categorias estruturadas e texto licenciado/aberto para ajuda contextual.
- **Critérios de aceite:** valores armazenados sem decoração; operação acessível por teclado; regras pendentes aprovadas antes do código final.
- **Commit:** a definir após aceite.

<a id="per-005"></a>
## [ ] PER-005 — Organizar conjuntos de mãos

- **Status:** Planejada
- **Objetivo:** criar conjuntos compactos `Mão principal` e `Mão secundária`, cada um com dois slots lado a lado.
- **Inclui:** vazio, item, duas mãos, rótulos acessíveis e prevenção de overflow.
- **Não inclui:** renomear slots persistidos ou alterar regras mecânicas sem decisão específica.
- **Critérios de aceite:** ordem esquerda/direita consistente; nomes/imagens contidos; conflitos de duas mãos preservados.
- **Commit:** a definir após aceite.

<a id="per-006"></a>
## [ ] PER-006 — Buscar e filtrar a mochila

- **Status:** Planejada
- **Objetivo:** localizar itens do inventário por texto e categoria sem alterar persistência.
- **Inclui:** busca por nome, filtro por tipo, limpeza, contagem e estados distintos de mochila vazia/nenhum resultado.
- **Critérios de aceite:** filtros combináveis; equipar, arrastar e inspecionar continuam funcionando; nenhum filtro altera autorização.
- **Commit:** a definir após aceite.

<a id="per-007"></a>
## [ ] PER-007 — Salvamento automático da ficha

- **Status:** Planejada
- **Objetivo:** remover o botão somente quando todos os campos tiverem autosave confiável e autorizado.
- **Inclui:** debounce; estados pendente/salvando/salvo/erro; retry; proteção contra respostas fora de ordem; comportamento ao sair.
- **Não inclui:** edição colaborativa em tempo real.
- **Critérios de aceite:** nenhum campo atual fica sem persistência; digitação não salva por tecla; atraso não sobrescreve edição nova; servidor valida usuário, campanha, personagem e permissão.
- **Dependência:** permite futuramente separar `overrides` do payload inicial sem risco de perda.
- **Commit:** a definir após aceite.

<a id="per-008"></a>
## [ ] PER-008 — Catálogo de habilidades, magias e recursos

- **Status:** Planejada
- **Objetivo:** cadastrar modelos reutilizáveis por campanha e vinculá-los ao personagem, separando truques, magias e demais grupos aprovados.
- **Inclui:** taxonomia aprovada, tela do Mestre, vínculos na mesma campanha e plano reversível para registros atuais.
- **Não inclui:** copiar livros proprietários ou executar DDL remoto sem schema revisado, backup e aprovação explícita.
- **Critérios de aceite:** suporte a múltiplos registros; autorização cruzada testada; categorias e fontes permitidas documentadas.
- **Commit:** a definir após aceite.

<a id="per-009"></a>
## [ ] PER-009 — Investigar e acelerar a imagem da Identidade

- **Status:** Planejada
- **Origem:** relato de demora perceptível no carregamento da imagem da aba Identidade.
- **Objetivo:** medir separadamente autorização, leitura do asset, transferência, decodificação e pintura para decidir se a imagem pode aparecer mais rápido sem reduzir o sigilo.
- **Inclui:** baseline com e sem cache; tamanho/formato reais; rota `/api/assets/[id]`; headers; possibilidade de variante otimizada, dimensões adequadas, compressão e carregamento prioritário controlado.
- **Não inclui:** tornar assets públicos, compartilhar cache entre campanhas ou modificar originais sem estratégia de recuperação.
- **Critérios de aceite:** gargalo comprovado; comparação antes/depois; autorização da campanha antes dos bytes; fallback não desloca layout; decisão documentada mesmo se a otimização não for viável.
- **Verificações previstas:** navegador, tempos da rota privada, formatos suportados e testes de sigilo entre campanhas.
- **Commit:** a definir após aceite.
