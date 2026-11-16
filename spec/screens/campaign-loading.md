# Abertura da campanha

> Estado: em validação
> Task relacionada: [LOAD-003](../../tasks/MODULE-CARREGAMENTO.md#load-003)

## Objetivo

Mostrar feedback protegido imediatamente ao abrir uma campanha e reduzir o trabalho de dados até o conteúdo essencial estar autorizado.

## Comportamento

- A rota `/campanhas/[id]` apresenta o loading arcano compartilhado enquanto a sessão, campanha e membros são consultados, com a mensagem curta “Abrindo a campanha...”.
- A composição é centralizada e contém somente a estrela oficial, um círculo fino com ponto orbital e uma barra indeterminada; não há card ou etapas expostas.
- O loading não revela nome, imagem, contagens, jogadores ou qualquer outro dado da campanha.
- O conteúdo final substitui integralmente o loading quando a autorização termina.
- Links de campanha podem ser pré-carregados pelo Next.js, mas a autorização no servidor continua obrigatória.

## Segurança e recuperação

- Usuário sem sessão continua sendo redirecionado para `/entrar`.
- Usuário sem acesso não recebe dados da campanha.
- O loading não altera memberships, permissões ou dados persistidos.

## Responsividade e acessibilidade

- O estado usa `aria-live="polite"` e `aria-busy="true"`.
- A apresentação é legível em 390 px e desktop e respeita `prefers-reduced-motion`.
