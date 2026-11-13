# Módulo — Arsenal

> Acervo de modelos de itens da campanha e distribuição para personagens.

## Resumo

- Planejadas: 0
- Em andamento: 0
- Em validação: 0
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
