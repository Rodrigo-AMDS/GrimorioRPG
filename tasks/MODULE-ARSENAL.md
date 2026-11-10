# Módulo — Arsenal

> Acervo de modelos de itens da campanha e distribuição para personagens.

## Resumo

- Planejadas: 1
- Em andamento: 0
- Em validação: 0
- Bloqueadas: 0
- Concluídas: 0

<a id="ars-001"></a>
## [ ] ARS-001 — Fechar edição do Arsenal após salvar

- **Status:** Planejada
- **Origem:** novo pedido para fechar a tela de edição após salvar e mostrar confirmação temporária.
- **Specs afetadas:** `spec/screens/arsenal.md` (a criar/atualizar durante a implementação).
- **Objetivo:** fechar o modal de edição após sucesso e exibir um toast “Informações salvas” por 5 segundos.
- **Critérios de aceite:** fechamento somente após o servidor concluir; toast acessível por `status`, visível por cinco segundos e dispensável ao sair; erro mantém o modal aberto e informa falha.
- **Commit:** a definir após aceite.
