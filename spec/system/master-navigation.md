# Navegação das áreas do Mestre

> Estado: em implementação
> Última atualização: 2026-11-13
> Itens relacionados: [consistência da sidebar](../../tasks/MODULE-NAVEGACAO-MESTRE.md#nav-001) e [sidebar recolhível](../../tasks/MODULE-NAVEGACAO-MESTRE.md#nav-002)

## Objetivo

Manter uma navegação lateral visualmente consistente desde a entrada na campanha até todas as telas subsequentes exclusivas do Mestre.

## Situação atual

A página principal da campanha usa o componente visual `campaign-rail`, com fundo em gradiente, marca, espaçamento, separadores dourados e conteúdo principal no layout `campaign-archive`. As páginas internas, incluindo a ficha do personagem, usam `MasterShell`, `sidebar` e `master-sidebar`, produzindo uma mudança perceptível de layout durante a navegação.

## Direção aprovada

- O layout visual da sidebar existente na página da campanha é a referência para todas as áreas seguintes do Mestre.
- Os ícones já associados às áreas no `MasterShell` devem ser preservados e incorporados à navegação padronizada.
- No modo expandido, cada entrada apresenta ícone e rótulo. No modo recolhido, apresenta somente o ícone, mantendo nome acessível e ajuda visual ao foco/hover.
- A superfície compartilhada segue a sidebar da Biblioteca: gradiente escuro, moldura interna discreta, símbolo acima do título serifado, subtítulo espaçado, divisórias finas e rodapé de sessão. A navegação ocupa a região central, com seleção por traço dourado e superfície sutil. O recolhimento usa apenas um chevron e persiste localmente entre rotas.
- Página da campanha, ficha do personagem, criação de personagem, Arsenal, Bestiário, Cartografia, Crônicas, Sessões e Configurações usam o mesmo shell compartilhado.
- A área ativa deve continuar identificável nos dois modos sem depender apenas de cor.
- A mudança de rota não deve fazer a sidebar trocar de largura, estilo ou estado inesperadamente.
- No modo expandido, a sidebar usa aproximadamente 272 px; os itens de navegação têm cerca de 41 px de altura e todos os destinos ficam visíveis em desktops convencionais sem rolagem interna. Resoluções menores podem usar rolagem como fallback.
- Ícones decorativos mantêm dimensão e tonalidade uniformes, e o último item de navegação conserva espaço visual antes da divisória do rodapé.
- Ao abrir um jogador sem ficha, a criação contextual mantém o layout do arquivo da campanha e pré-seleciona o jogador responsável; a lista contém somente jogadores ativos da campanha. Se um jogador possuir mais de uma ficha na campanha, cada personagem aparece como um cartão próprio, mantendo o vínculo ao mesmo usuário.

## Comportamento responsivo e recolhimento

- Desktop inicia no modo expandido até que outra preferência seja aprovada.
- Um controle visível e acessível alterna entre expandido e recolhido.
- O modo recolhido reserva apenas a largura necessária aos ícones e ao controle.
- O estado recolhido é guardado no navegador e reaplicado entre rotas.
- Em telas pequenas, o padrão de menu deve ser conferido no Figma e não deve ser inferido do comportamento desktop.

## Autorização e dados

- A sidebar só apresenta destinos autorizados para o papel e campanha atuais.
- A padronização visual não altera as checagens de servidor das rotas.
- Nome, identificador ou estado da campanha não podem ser obtidos de dados de outra campanha.

## Acessibilidade

- Navegação possui rótulo acessível e indicação da página atual.
- Ícones decorativos não substituem o nome acessível do destino.
- No modo recolhido, foco por teclado revela ou anuncia o destino de cada ícone.
- O controle de recolhimento informa estado expandido/recolhido.

## Decisões pendentes

- Persistência do estado recolhido: apenas durante a navegação, por sessão ou preferência local duradoura.
- Comportamento mobile e relação com o menu compacto previsto no produto.
- Forma final do tooltip e do controle de recolhimento após conferência no Figma.

## Histórico

| Data | Task | Mudança entregue |
|---|---|---|
| 2026-10-16 | NAV-001 | Direção visual comum registrada; implementação pendente. |
| 2026-10-16 | NAV-002 | Estado recolhido somente com ícones registrado; implementação pendente. |
| 2026-11-13 | NAV-002 | Sidebar recolhível implementada com ícones, rótulos acessíveis, rota ativa e estado local à página. |
| 2026-11-13 | NAV-004 | Sidebar expandida compactada para 272 px, com itens de 41 px, ícones uniformes e rolagem apenas como fallback. |
