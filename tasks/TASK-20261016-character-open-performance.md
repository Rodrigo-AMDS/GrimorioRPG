# TASK-20261016-character-open-performance

- **Status:** Concluída
- **Área/tela:** Campanha → abertura da ficha do aventureiro
- **Responsável pela integração:** Codex
- **Specs afetadas:** [Ficha do aventureiro](../spec/screens/character-sheet.md)
- **Origem/decisão:** relato de demora ao abrir um personagem dentro da campanha, mesmo após a otimização anterior.

## Objetivo

Reduzir e tornar previsível o tempo percebido entre selecionar um personagem e visualizar sua ficha utilizável.

## Escopo

### Inclui

- Medição separada de compilação em desenvolvimento, autorização, consultas ao banco e renderização.
- Revisão do prefetch e do volume de dados carregado na primeira visualização.
- Estado de carregamento que não permaneça travado e não revele dados antes da autorização.
- Registro de métricas antes e depois em `docs/PERFORMANCE.md`.

### Não inclui

- Remover validações de autorização ou usar cache compartilhado de dados privados.
- Alterar banco remoto, executar DDL ou prometer tempo de rede fora do controle da aplicação.

## Critérios de aceite

- [x] Há medições reproduzíveis antes e depois, distinguindo ambiente de desenvolvimento e produção.
- [x] A ficha fornece resposta visual imediata e chega ao conteúdo sem estado de carregamento permanente.
- [x] A primeira carga transfere apenas os dados necessários à seção inicial ou justifica o carregamento restante.
- [x] Autorização por campanha/personagem continua ocorrendo no servidor antes de dados privados.
- [x] A spec e `docs/PERFORMANCE.md` registram resultado e limitações.

## Plano e decisões

Tratar como continuação, não reabertura, da task de desempenho já concluída. Primeiro medir a causa atual; a solução não está definida antecipadamente.

Decisão de design confirmada pelo usuário em 16/10/2026: o Figma está desatualizado. Para esta entrega, a plataforma atual e sua linguagem visual são a referência; a sincronização do Figma será planejada em tasks separadas.

Baseline observado durante o mapeamento em `next dev`: a primeira abertura registrada levou 4,5 s, sendo aproximadamente 1,8 s de compilação e 2,7 s de código da aplicação. Uma abertura posterior, com a rota compilada, ainda levou 2,7 s de código da aplicação. Requisições de imagens privadas relacionadas à ficha variaram e chegaram a 4,1 s, portanto página e assets devem ser medidos separadamente.

## Verificações

- Comando/fluxo: `npx tsc --noEmit`; `npm test`; `npm run prisma:validate`; `npm run build`; navegação da campanha para a ficha em `next dev` e `next start`; abertura de Identidade, Equipamento e Habilidades; viewport 390 × 844 px.
- Resultado: TypeScript passou; 6 testes passaram; schema Prisma válido; build de produção passou; fallback protegido e conteúdo final foram observados; nenhuma mutação de dados foi feita no teste.
- Medição pós-alteração: desenvolvimento com rota compilada — Identidade 1,565–2,345 s e Equipamento 1,949 s na medição conjunta; produção local — Identidade 2,258–3,765 s e Equipamento 2,556–4,077 s.
- Limitação: a latência do banco remoto variou entre execuções. A task reduz o caminho crítico e torna a espera explícita, mas não promete um teto de rede.

## Revisão lógica antes da validação

- Autorização e isolamento: sessão e `requireCampaignAccess(..., "manage")` continuam antes da criação das consultas privadas. O fallback não recebe identificadores ou nomes privados. Consultas diferidas mantêm `campaignId` e `characterId` no filtro; usuários selecionáveis ficam restritos ao dono e aos membros ativos da campanha.
- Estados, persistência e recuperação de erro: carregamento oferece retorno à Biblioteca; erro de rota permite repetir; Equipamento e Habilidades têm fallback próprio. Salvamento iniciado antes de Habilidades terminar preserva a lista persistida, evitando exclusão acidental.
- Compatibilidade com fluxos existentes: o formulário e as server actions existentes foram mantidos; equipamento continua com atualização otimista; prefetch do cartão continua ativo. Nenhuma migração, DDL ou alteração de storage foi executada.
- Riscos ou limitações restantes: `overrides` ainda é carregado junto da Identidade para preservar o salvamento unitário atual; separar esse payload depende da futura task de autosave. A disponibilidade do banco remoto segue fora do controle da aplicação.

## Validação do usuário

- **Status:** aceita
- **Fluxo indicado para conferência:** na campanha “A Primeira Fissura”, abrir “Krev Zektra”; observar o painel protegido de abertura; confirmar que Identidade aparece e que Equipamento/Habilidades abrem normalmente; opcionalmente recarregar para conferir a recuperação.
- **Retorno do usuário:** validado em 16/10/2026; autorizado marcar como concluída e criar o commit local.

## Entrega

- **Commit:** `perf(personagem): agiliza abertura da ficha`
- **Observações/limitações:** a latência do banco remoto pode exigir uma meta separada do tempo de renderização local.
