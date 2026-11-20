# Backlog de melhorias — Personagens

> Backlog salvo para retomada futura. As tasks 013 e 014 foram ignoradas conforme orientação.

## TASK-001 — Reestruturar o layout da ficha

**Prioridade:** Alta

- Reduzir espaçamentos externos e internos excessivos.
- Aproveitar melhor a largura disponível com grid responsivo.
- Eliminar containers redundantes e rolagem vertical desnecessária.
- Considerar notebooks 1366×768 e monitores Full HD em zoom de 100%.

**Critério de aceite:** a aba Identidade apresenta as informações essenciais sem rolagem excessiva em resoluções desktop convencionais.

## TASK-002 — Criar cabeçalho contextual do personagem

**Prioridade:** Alta

Implementar cabeçalho com navegação de retorno, nome, raça, classe, nível, jogador e ação de salvar alterações. O cabeçalho deve identificar imediatamente o personagem editado.

## TASK-003 — Reorganizar os campos de identidade

**Prioridade:** Alta

Organizar o formulário em duas colunas quando houver espaço, agrupando identificação (nome e jogador), características (raça, classe, nível, antecedente e tendência) e informações complementares (arquétipo futuro e família de origem). Preservar campos e regras de negócio.

## TASK-004 — Redimensionar o retrato do personagem

**Prioridade:** Alta

Reduzir a área do retrato, definir proporção consistente, preservar qualidade e enquadramento, impedir que a imagem determine a altura da página, tornar a importação discreta e evitar distorções ou cortes inadequados.

## TASK-005 — Redesenhar os atributos principais

**Prioridade:** Alta

Reorganizar FOR, DES, CON, INT, SAB e CAR com abreviação, valor principal e modificador quando aplicável. Reduzir a altura, remover divisórias internas desnecessárias e calcular automaticamente o modificador conforme D&D 5e quando habilitado.

## TASK-006 — Redesenhar a navegação entre abas

**Prioridade:** Média

Preservar as abas Identidade, Condição, Equipamento e Habilidades. Reduzir sua altura, remover aparência de etapas sequenciais, destacar a aba ativa, usar ícones somente quando úteis e manter navegação consistente.

## TASK-007 — Melhorar os feedbacks de salvamento

**Prioridade:** Média

Substituir a mensagem permanente por feedback discreto com estados de salvando, alterações salvas, alterações pendentes e erro. Usar notificações temporárias ou indicadores compactos sem alterar a persistência existente.

## TASK-008 — Otimizar o menu lateral

**Prioridade:** Média

Reduzir largura e espaçamentos verticais, padronizar ícones, melhorar o item selecionado, permitir recolher e expandir o menu e preservar todas as opções de navegação.

## TASK-009 — Revisar bordas e superfícies

**Prioridade:** Média

Reduzir bordas douradas simultâneas e caixas aninhadas, diferenciar superfícies por tonalidades, reservar dourado para destaques e padronizar raios, divisórias e estados de interação sem perder a identidade Dark Fantasy.

## TASK-010 — Padronizar tipografia e espaçamentos

**Prioridade:** Média

Usar tipografia temática prioritariamente em títulos, fontes legíveis em formulários, escala tipográfica consistente, alturas padronizadas para controles, tokens de espaçamento reutilizáveis e melhor contraste secundário.

## TASK-011 — Revisar responsividade

**Prioridade:** Alta

Validar 1366×768, 1440×900, 1920×1080, 2560×1440, tablets e dispositivos móveis. Garantir ausência de rolagem horizontal indevida, reorganização automática, retrato adequado, acesso às ações e navegação funcional sem zoom reduzido ou escala global.

## TASK-012 — Padronizar componentes reutilizáveis

**Prioridade:** Média

Identificar e reutilizar componentes de cabeçalhos, abas, campos, seletores, cards de atributos, retratos, indicadores de status, notificações e botões. Evitar estilos exclusivos quando houver componente compartilhável.

## Fora da sequência

- **TASK-013 — Validar acessibilidade e usabilidade:** ignorada conforme orientação do usuário.
- **TASK-014 — Realizar testes de regressão:** ignorada conforme orientação do usuário.

## Diretrizes preservadas

- Analisar a estrutura antes de modificar arquivos.
- Reutilizar componentes e preservar regras de negócio.
- Executar as tasks respeitando dependências e sem alterações fora do escopo.
- Preservar a identidade visual Dark Fantasy.
- Validar a interface em zoom de 100%.
