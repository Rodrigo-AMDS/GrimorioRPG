# Tasks por módulo

O backlog usa **um arquivo Markdown por módulo**. Cada entrega é um item identificado dentro desse arquivo e começa com um checkbox no título, por exemplo `## [ ] PER-003 — Retrato da Identidade`.

O checkbox representa somente conclusão:

- `[ ]`: Planejada, Em andamento, Em validação ou Bloqueada; consultar o campo **Status** do item.
- `[x]`: Concluída, aceita pelo usuário e registrada em commit próprio.

## Módulos

- [Personagem](MODULE-PERSONAGEM.md)
- [Navegação do Mestre](MODULE-NAVEGACAO-MESTRE.md)
- [Experiência de carregamento](MODULE-CARREGAMENTO.md)
- [Processo do projeto](MODULE-PROCESSO.md)

## Unidade de entrega e commit

O **item**, não o arquivo de módulo, é a unidade de implementação, validação e commit. Um arquivo pode conter muitos itens, mas somente um item pode ser concluído por commit.

Cada item deve registrar ID estável, status, specs afetadas, objetivo, escopo, critérios de aceite, verificações, revisão lógica, validação do usuário e mensagem do commit.

## Ciclo obrigatório de cada item

1. Adicionar o item ao arquivo do módulo antes de editar código.
2. Marcar o item como `Em andamento`, mantendo `[ ]`.
3. Implementar somente seu escopo e atualizar as specs afetadas.
4. Revisar autorização, isolamento, estados, persistência, erros, recuperação e compatibilidade conforme aplicável.
5. Registrar comandos, resultados e limitações no item.
6. Marcar `Em validação`, ainda com `[ ]`, e informar ao usuário o fluxo exato para testar.
7. Se houver ajustes, voltar para `Em andamento` no mesmo item.
8. Após o aceite, marcar `[x]`, definir `Status: Concluída`, registrar a mensagem e criar **um commit exclusivo** com código, specs e arquivo do módulo.
9. Conferir `git diff --cached` para impedir segredos ou arquivos fora do item.
10. Não fazer push sem pedido explícito.

## Alterações que atingem mais de um módulo

Escolher um módulo responsável e referenciar os módulos relacionados. Não duplicar o mesmo item em arquivos diferentes. Se o trabalho puder ser entregue e validado separadamente, dividi-lo em itens independentes e commits próprios.

## Modelo

Use [MODULE-TEMPLATE.md](MODULE-TEMPLATE.md) ao criar um novo módulo. Ao adicionar um item, copie apenas a seção de item do modelo.
