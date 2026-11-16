# Login e abertura da Biblioteca

> Estado: em validação
> Task relacionada: [LOAD-001](../../tasks/MODULE-CARREGAMENTO.md#load-001)

## Objetivo

Dar feedback imediato depois que o usuário envia credenciais válidas e enquanto a Biblioteca dos Mundos é carregada, sem antecipar dados protegidos.

## Comportamento

- O formulário mantém o botão "ABRIR O GRIMÓRIO" como ação principal.
- Enquanto a autenticação e o redirecionamento estão pendentes, o botão fica desabilitado e anuncia "Abrindo o Grimório…" via `aria-live`.
- A rota `/painel` usa o loading arcano compartilhado, com a mensagem curta “Carregando a biblioteca...”, enquanto a sessão e as campanhas são consultadas.
- O loading ocupa apenas a área ainda indisponível; quando a navegação já pertence a um shell disponível, esse shell deve permanecer estável.
- O estado de carregamento não exibe nome de usuário, campanha, contagens ou qualquer dado privado.
- Após o conteúdo estar pronto, o estado é substituído integralmente pela Biblioteca; não há sobreposição persistente.
- Movimento é reduzido quando `prefers-reduced-motion: reduce` estiver ativo.

## Responsividade e acessibilidade

- O feedback permanece legível em 390 px e em desktop.
- O estado expõe `aria-live="polite"` e `aria-busy="true"` durante a espera.
- A ação de login continua navegável por teclado e o botão não pode ser acionado duas vezes enquanto pendente.

## Erros e segurança

- Credenciais inválidas continuam retornando a mensagem neutra da tela de login.
- A tela de carregamento não substitui as verificações de sessão da rota protegida.
- Falhas da rota continuam sendo tratadas pelo fluxo existente de autenticação/erro.
