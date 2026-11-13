# Arsenal do Mestre

> Estado: atual
> Última atualização: 2026-11-13

## Identificação

- **Rota:** `/campanhas/[id]/mestre/arsenal`
- **Papel autorizado:** Mestre com permissão de gerenciamento da campanha.
- **Objetivo:** criar e editar modelos de itens do Arsenal para distribuição posterior aos personagens.

## Edição

O editor abre em modal e permite criar ou alterar um modelo, incluindo imagem, peso, tipo, raridade, propriedades e descrição. Ao enviar, o modal permanece aberto enquanto a Server Action está em andamento e só fecha quando a operação conclui com sucesso. Depois do sucesso, aparece o toast acessível `Informações salvas` por cinco segundos; a mensagem pode ser dispensada antes. Em erro, o modal permanece aberto e o toast informa que não foi possível salvar.

## Dados e autorização

- Cada ação valida sessão, campanha e permissão de gerenciamento no servidor.
- Modelos e imagens permanecem escopados à campanha; nenhuma informação privada é enviada a jogadores.
- O toast é apenas feedback de interface e não altera persistência.

## Histórico

| Data | Task | Mudança entregue |
|---|---|---|
| 2026-11-13 | ARS-001 | Modal fecha após sucesso e exibe confirmação temporária e acessível. |
