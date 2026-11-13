# Módulo — Personagem

> Ficha do aventureiro, identidade, condição, equipamento, habilidades e persistência. Specs principais: [ficha](../spec/screens/character-sheet.md), [catálogo de habilidades](../spec/screens/character-feature-catalog.md) e [segurança](../spec/system/security-and-data.md).

## Resumo

- Planejadas: 0
- Em andamento: 0
- Em validação: 1
- Concluídas: 17
- Bloqueadas: 0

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
## [ ] PER-016 — Remover edição de peso da tela do personagem

- **Status:** Em validação
- **Origem:** novo pedido para deixar a definição de peso somente no Arsenal.
- **Specs afetadas:** `spec/screens/character-sheet.md`.
- **Objetivo:** retirar o formulário de peso da inspeção de itens do personagem, mantendo o cálculo da carga e o peso definido no modelo do Arsenal.
- **Critérios de aceite:** nenhum campo ou botão de edição de peso aparece no Equipamento do personagem; resumo de carga continua correto; Arsenal permanece com a definição de peso; desktop e 390 px sem regressão.
- **Commit:** a definir após aceite.

<a id="per-018"></a>
## [x] PER-018 — Validar e corrigir vinculação da Identidade (TASK-015 V2)

- **Status:** Concluída
- **Origem:** backlog V2 aprovado pelo usuário; esta é a prioridade crítica antes dos demais refinamentos visuais.
- **Specs afetadas:** spec/screens/character-sheet.md e spec/system/security-and-data.md se houver alteração de persistência.
- **Objetivo:** confirmar que cada campo estrutural da Identidade carrega, edita e persiste pelo contrato real, sem valores fixos no frontend.
- **Referência de validação:** Krev Zektra — Draconato Negro, Ladino, Criminoso, Ladrão, Casa Zektra e nível 1.
- **Implementação:** não foi necessária correção de dados nem valor fixo no frontend. Foi adicionado teste de contrato para o schema de atualização dos campos estruturais.
- **Revisão lógica:** os campos base são carregados de Character e enviados por seus nomes reais ao updateCharacterSchema; o autosave mantém Arquétipo e Família dentro de overrides antes de chamar updateCharacter; a rota continua exigindo sessão e o serviço refaz a autorização de gerenciamento na campanha antes de persistir. Nenhuma escrita foi feita no banco durante a investigação.
- **Verificações:** npm test -- --run passou (5 arquivos, 10 testes); npx tsc --noEmit passou; npm run prisma:validate passou; git diff --check passou.
- **Validação do usuário:** aceita em 12/11/2026.
- **Commit:** test(personagem): validate identity field bindings.

