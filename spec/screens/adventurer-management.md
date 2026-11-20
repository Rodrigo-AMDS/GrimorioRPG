# Gerenciamento de aventureiros

> Estado: atual
> Última atualização: 2026-11-20
> Item mais recente: [PER-056](../../tasks/MODULE-PERSONAGEM.md#per-056)

## Identificação

- **Rota:** `/campanhas/[id]` para o Mestre, com a seção Personagens ativa.
- **Papel autorizado:** Mestre proprietário ou membro GM ativo da campanha.
- **Objetivo:** vincular uma conta de jogador à campanha, criar fichas associadas e gerenciar sua exclusão sem apagar a conta.
- **Fonte de design:** identidade visual existente da campanha; não foi consultado Figma.
- **Requisitos relacionados:** [produto](../../docs/PRODUCT_SPEC.md), [segurança](../system/security-and-data.md) e [navegação do Mestre](../system/master-navigation.md).

## Estrutura e conteúdo

A tela lista um cartão por ficha; quando o jogador ainda não possui ficha, mostra um cartão sem ficha e uma ação para criar a ficha com o jogador já selecionado. O cartão com ficha oferece acesso à ficha e exclusão. A ação “Vincular aventureiro” abre um modal com as opções “Conta já existente” e “Novo aventureiro”.

## Estados

- **Inicial/carregando:** o botão da operação fica bloqueado e exibe “PROCESSANDO…” ou “EXCLUINDO…”.
- **Conteúdo disponível:** cartões atualizados após `router.refresh()`.
- **Vazio:** somente a ação de vinculação permanece disponível.
- **Erro e recuperação:** mensagem específica no modal ou na tela; campos permanecem disponíveis para correção e nova tentativa.
- **Ação em andamento/sucesso:** submissões duplicadas são bloqueadas; sucesso informa vínculo/criação ou exclusão e atualiza a listagem.
- **Sem autorização:** o servidor nega a operação; o cliente não pode contornar a checagem.

## Interações e regras

- Conta existente exige nome de usuário válido. O servidor verifica conta ativa e vínculo atual; conta inexistente e vínculo duplicado geram mensagens distintas.
- Novo aventureiro exige nome de usuário e senha de 12 a 128 caracteres. Conta e vínculo são criados na mesma transação; falha não deixa conta órfã.
- A ficha é uma entidade separada da conta. A ação “Criar ficha” abre o shell completo da ficha, preserva o jogador do card como contexto somente leitura e só persiste no envio final; após salvar, redireciona para a ficha criada.
- Durante a criação, nome, espécie, classe e nível atualizam o cabeçalho imediatamente; os seis atributos usam o modificador central pela fórmula `Math.floor((valor - 10) / 2)`. A identidade usa duas colunas em desktop e uma em telas menores, e o botão de criação permanece visível no rodapé compacto, alinhado à direita e consistente com os modais aprovados. Não são exibidos avisos auxiliares sobre vínculo automático ou cálculos internos.
- Excluir ficha exige confirmação explícita com o nome do personagem. A operação remove a ficha e dependências em cascade, limpa referências de imagens antes da remoção e preserva a conta e o vínculo do jogador.
- O modal de exclusão usa o mesmo padrão dos modais recentes: identificador `EXCLUSÃO DE FICHA`, título serifado, descrição única, ação secundária `Cancelar` e ação destrutiva `Excluir ficha`. Escape e fechamento devolvem o foco ao botão de origem quando não há operação em andamento. A exclusão limpa attachments e instâncias exclusivas, desacopla tokens e remove a ficha em uma transação; erro do backend mantém o modal aberto.

## Dados e autorização

- **Dados lidos/escritos:** `User`, `CampaignMember`, `Character`, dependências da ficha e `AuditEvent`.
- **Escopo de campanha/personagem:** toda operação recebe `campaignId` e valida a campanha, o membro/GM e o personagem pertencente à campanha.
- **Checagem no servidor:** sessão atual, `requireCampaignAccess(..., "manage")`, conta ativa, vínculo ativo e personagem da campanha.
- **Arquivos/broadcasts envolvidos:** nenhum broadcast; imagens são apenas desvinculadas da ficha antes da exclusão.
- **Dados que nunca podem ir ao cliente:** `passwordHash`, credenciais e dados de outras campanhas.

Ao criar, o jogador é validado novamente como membro PLAYER ativo da campanha no servidor. O formulário não usa autosave antes de existir `characterId`; os editores operacionais são abertos na ficha persistida.
Falhas de criação preservam os valores controlados e exibem mensagem; submissões repetidas ficam bloqueadas enquanto a ação está pendente.

No equipamento, o modal de uma instância lê os atributos mecânicos da definição `ItemTemplate` associada. Configurações novas usam o JSON versionado do Arsenal (por exemplo, `weapon.damage` e `weapon.damageType`) e definições antigas continuam suportadas pelo formato plano. Quantidade, localização, equipamento e demais estado individual permanecem somente em `ItemInstance`; o modal não cria snapshots desses dados.

Entre a descrição e o estado individual, o modal exibe a seção compacta **Propriedades** apenas quando a definição possui atributos mecânicos aplicáveis. Armas mostram dano, tipo e empunhadura; armaduras mostram CA destacada, tipo, Força mínima, Furtividade e Destreza quando cadastrados; escudos mostram bônus de CA. Campos vazios não aparecem.

Na Mochila, cada miniatura ocupa uma área interna reservada acima do nome do item. A arte é centralizada e usa `object-fit: contain`, com respiro proporcional para preservar a imagem inteira em armas, armaduras, poções e outros formatos, sem alterar as dimensões do card, a quantidade ou os indicadores de equipamento.

## Requisitos de qualidade

- **Acessibilidade e teclado:** modal usa `role="dialog"`, `aria-modal`, título associado, abas com `role="tab"`/`aria-selected`, foco visível e botões nomeados.
- **Responsividade:** modal e cartões acompanham o layout responsivo existente.
- **Desempenho percebido/medido:** feedback imediato e bloqueio durante a requisição.
- **Testes e verificações:** registrar no item PER-052; não executar DDL, `db push`, reset, DROP ou TRUNCATE.

## Decisões pendentes e limitações

- A conta Gustavo não é removida automaticamente ao excluir suas fichas.
- Não cadastrar Blanca automaticamente; a criação deve ser feita pelo Mestre na interface.

## Histórico

| Data | Item | Mudança entregue |
|---|---|---|
| 2026-11-16 | PER-052 | Fluxos de vínculo, criação, criação de ficha e exclusão confirmada documentados. |
| 2026-11-16 | PER-053 | Modal de vinculação alinhado aos tokens visuais dos modais de ficha e conjuração. |
| 2026-11-16 | PER-056 | Criação de personagem refinada: avisos redundantes removidos, campos alinhados e ações compactadas no padrão visual dos modais. |
| 2026-11-20 | ARS-009 | Detalhes do inventário passam a projetar os atributos versionados da definição do Arsenal, sem duplicá-los na instância. |
| 2026-11-20 | ARS-010 | Miniaturas da Mochila passam a ter contenção proporcional e margem interna. |
| 2026-11-20 | ARS-011 | Modal do inventário passa a exibir propriedades estruturadas de armas, armaduras e escudos. |
