# Ficha do aventureiro (visão do Mestre)

> Estado: atual, com evolução planejada
> Última atualização: 2026-10-16
> Itens relacionados: [desempenho](../../tasks/MODULE-PERSONAGEM.md#per-002), [retrato](../../tasks/MODULE-PERSONAGEM.md#per-003), [condição](../../tasks/MODULE-PERSONAGEM.md#per-004), [mãos](../../tasks/MODULE-PERSONAGEM.md#per-005), [mochila](../../tasks/MODULE-PERSONAGEM.md#per-006), [salvamento automático](../../tasks/MODULE-PERSONAGEM.md#per-007), [habilidades](../../tasks/MODULE-PERSONAGEM.md#per-008) e [desempenho da imagem](../../tasks/MODULE-PERSONAGEM.md#per-009)

## Identificação

- **Rota:** `/campanhas/[id]/mestre/personagens/[characterId]`
- **Papel autorizado:** Mestre com permissão de gerenciamento da campanha; a autorização é conferida no servidor.
- **Objetivo:** consultar e editar a ficha estrutural do aventureiro e administrar seus itens.
- **Fonte de design:** a plataforma atual e esta spec são a referência temporária. O usuário confirmou em 16/10/2026 que o Figma está desatualizado; sua sincronização foi separada em tasks próprias registradas em `docs/FIGMA.md`.
- **Requisitos relacionados:** `docs/PRODUCT_SPEC.md`, `spec/system/security-and-data.md` e [Navegação das áreas do Mestre](../system/master-navigation.md).

## Estrutura e conteúdo

A ficha é dividida em Identidade, Condição, Equipamento e Habilidades. A página mostra o nome, classe, nível e espécie do personagem. Identidade contém campos estruturais, atributos e um retrato que ocupa a altura restante do cartão lateral, alinhando sua base ao cartão de campos no desktop. A imagem usa contenção proporcional, sem deformação ou corte, e o estado sem imagem mantém o mesmo espaço visual. Em larguras menores, os cartões são empilhados e o retrato assume proporção horizontal. As demais seções aparecem na aba correspondente. Há um comando para salvar a ficha.

Equipamento mostra slots, a mochila do personagem, itens do Arsenal que podem ser adicionados e um cartão de inspeção para detalhes do item. Armas podem ser destinadas aos conjuntos principal ou secundário e a slots de uma ou duas mãos; itens com slot configurado usam esse slot. A ação de desequipar também está disponível na inspeção do item.

## Evolução planejada

Esta seção registra a direção solicitada para os itens ainda não implementados:

- A abertura da ficha a partir da campanha deve ter menor tempo de espera e um estado de carregamento confiável enquanto os dados autorizados são obtidos.
- Perícias e proficiências deixam de ser um único texto corrido. Perícias devem usar uma estrutura tabular legível; proficiências permanecem separadas, com apresentação própria.
- Inspiração heroica, sucessos contra a morte e falhas contra a morte formam um bloco visual coeso, legível e mais agradável. Inspiração deve receber ajuda contextual, pois sua regra ainda precisa ser validada em fonte aberta/licenciada.
- Bônus de proficiência é exibido com sinal explícito, por exemplo `+2`; deslocamento é exibido com a unidade `m` sem exigir que o usuário a digite.
- Dados de Vida deixam de ser texto livre e passam a usar opções compatíveis com os dados de classe adotados pela ficha. A representação de personagens multiclasse permanece pendente.
- Cada conjunto de armas tem um único título (`Mão principal` e `Mão secundária`) sobre dois slots lado a lado. A posição esquerda representa a mão 1 e a direita, a mão 2, evitando rótulos longos dentro dos quadrados.
- A mochila recebe busca textual e filtros de itens, incluindo um estado de nenhum resultado, sem alterar o inventário persistido.
- O botão `Salvar ficha` é removido quando o salvamento automático estiver implementado. Cada edição deve indicar estado de salvamento, sucesso e erro sem perder alterações silenciosamente.
- A aba Habilidades deixa de tratar todo conteúdo como uma habilidade genérica. Truques, magias e demais grupos definidos para a ficha ficam separados; conteúdos padronizados são cadastrados em catálogo próprio e vinculados ao personagem, de modo análogo a modelos do Arsenal e instâncias do inventário.

## Estados

- **Inicial/carregando:** a rota apresenta imediatamente um arquivo protegido, sem nomes ou dados do personagem, enquanto valida sessão e acesso. O estado explica as etapas sem simular porcentagem e oferece saída para a Biblioteca. A navegação da campanha solicita prefetch da ficha em produção.
- **Conteúdo disponível:** Identidade e Condição ficam utilizáveis após a consulta essencial. Equipamento, inventário, catálogo e Habilidades são carregados em limites de streaming próprios; se o usuário abrir uma dessas abas antes da conclusão, a própria aba mostra seu estado de preparação.
- **Vazio:** slots sem item exibem “Vazio”; mochila vazia orienta adicionar itens do Arsenal.
- **Erro e recuperação:** falha de uma ação de equipamento restaura o inventário local anterior e exibe aviso de erro. Uma falha da rota mostra uma mensagem sem afirmar alteração de dados, com ações para tentar novamente ou voltar à Biblioteca.
- **Ação em andamento/sucesso:** equipar/desequipar atualiza os slots imediatamente, fecha a inspeção, mostra o estado pendente e desabilita controles de equipamento. A confirmação de sucesso aparece quando o servidor conclui a gravação.
- **Sem autorização:** sem sessão redireciona para `/entrar`; campanha ou personagem inexistente resulta em not-found; permissão insuficiente é negada no servidor.

## Interações e regras

- O Mestre altera os dados estruturais e salva a ficha.
- Ao equipar, o cliente faz atualização otimista; uma falha restaura o snapshot anterior.
- A ação no servidor valida sessão, permissão de gerenciamento, campanha, personagem, item e slot. Slots incompatíveis são liberados e o equipamento novo é persistido na mesma transação.
- Ao desequipar, o servidor valida o mesmo escopo e limpa o slot. Nenhuma revalidação completa da rota é necessária para concluir essas duas ações.
- O estado final de equipamento é confirmado após recarregar a ficha. A confirmação depende da disponibilidade do banco remoto.

## Dados e autorização

- **Dados lidos/escritos:** a primeira resposta lê somente os campos essenciais do personagem e os usuários ativos vinculados à campanha. Habilidades, itens do personagem, modelos do Arsenal e imagem de corpo inteiro são lidos separadamente para suas abas. Gravações permanecem inalteradas.
- **Escopo de campanha/personagem:** consultas de item e personagem incluem campanha e personagem da rota.
- **Checagem no servidor:** `currentSession` e `requireCampaignAccess(..., "manage")` antes da persistência.
- **Arquivos/broadcasts envolvidos:** imagens são servidas por rota de asset privada e autorizada por campanha; esta tela não documenta broadcasts.
- **Dados que nunca podem ir ao cliente:** senha, hashes e segredos do Mestre.

## Requisitos de qualidade

- Acessibilidade e teclado: ações são controles de botão; avisos usam `status` ou `alert`.
- Responsividade: a Identidade mantém campos e retrato lado a lado no desktop, com bases alinhadas; em até 760 px, os blocos são empilhados e o retrato usa proporção horizontal sem deformar a imagem.
- Desempenho percebido/medido: o estado protegido aparece durante a espera. Em duas recargas de desenvolvimento com a rota compilada, Identidade ficou utilizável em 1,565–2,345 s; Equipamento completo ficou disponível em 1,949 s na medição conjunta. Em produção local, Identidade variou de 2,258–3,765 s e Equipamento de 2,556–4,077 s, evidenciando a variação do banco remoto. Consulte `docs/PERFORMANCE.md`.
- Testes e verificações: `npx tsc --noEmit`; `npm test`; `npm run prisma:validate`; `npm run build`; navegação, streaming das abas e largura de 390 px verificados no navegador. Testes de autorização entre campanhas e sigilo de assets continuam obrigatórios conforme `AGENTS.md`.

## Decisões pendentes e limitações

- Investigar a disponibilidade/latência do banco remoto; o streaming reduz o bloqueio da Identidade, mas não controla o tempo total das consultas remotas.
- Sincronizar no Figma o estado protegido de carregamento e os demais estados atuais da ficha após o inventário de paridade.
- Definir as colunas e os campos editáveis da tabela de perícias conforme a ficha D&D 5e revisão 2024 e as fontes que podem ser usadas.
- Confirmar quais proficiências serão estruturadas (idiomas, ferramentas, armas e armaduras) e quais aceitarão texto complementar.
- Validar a regra e o texto de ajuda de Inspiração heroica sem reproduzir material proprietário.
- Definir Dados de Vida para personagem de uma única classe e para multiclasse antes de substituir o campo livre.
- Definir debounce, indicador de estado, tratamento de conflito e recuperação de erro do salvamento automático.
- Definir a taxonomia de truques, magias, características de classe/espécie/antecedente, talentos e recursos, além da política para conteúdo homebrew.

## Histórico

| Data | Task | Mudança entregue |
|---|---|---|
| 2026-10-16 | PER-003 | Retrato alinhado ao cartão de campos no desktop, sem deformação, com placeholder equivalente e composição horizontal responsiva. |
| 2026-10-16 | PER-002 | Estado protegido de carregamento e erro recuperável; dados essenciais primeiro; Equipamento e Habilidades com streaming próprio. |
| 2026-10-16 | PER-001 | Atualização otimista, fechamento do cartão, aviso de resultado e prefetch da ficha. |
| 2026-10-16 | Tasks de evolução da ficha | Direção de produto registrada; nenhuma implementação realizada. |
