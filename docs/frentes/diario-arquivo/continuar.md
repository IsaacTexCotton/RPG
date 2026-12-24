# diario-arquivo: continuar

Atualizada em 2026-12-24. Branch `main`, commit `c7cea28`.

## Estado conferido
- Etapa 1 **no ar como 0.3.0** (artefato `1798125620-0248`, igual a `app/`). "Copiar o diário" avisa o que falta.
- Passaram antes de publicar: `npm run test:unit`, fumaça (132) e e2e (83), com Claude e banco **simulados**.
- A branch da etapa 1 foi juntada na `main`, a pedido do Isaac.
- Não conferido: nada no banco de verdade nem com o mestre de verdade.

## Próxima tarefa
- Prova no artefato (Isaac): remover um item pelo "Revisar diário", ver em `Arquivo (1)`, recarregar, trazer de volta,
  e conferir o mesmo no outro aparelho.

## Depois
- Jogar uma sessão com a etapa 1 e anotar em `docs/playtest.md`.
- Menores deixados pela revisão, nesta ordem:
  1. Leitura vinda da cópia do aparelho faz a página regravar o arquivo inteiro (ocupa o banco à toa). Conferir no real.
  2. Trocar de campanha enquanto "Exportar" ou "Copiar o diário" esperam o Arquivo: sai a campanha nova, sem aviso
     (ou dá erro, se não sobrar campanha aberta). Apontado também na revisão do PR 15.
  3. Lembrança arquivada mantém o nome antigo depois de o `fix_diary` corrigir o nome.
  4. "Parar" demora até 8 s na espera do arquivo; com o banco travado, toda jogada paga os 8 s.
  5. Com o banco falhando e o arquivo nunca lido, o aviso manda exportar e a exportação recusa.
  6. Entrada lida do banco não passa pela validação do motor.
  7. A lista de identificadores do Arquivo cresce sem limite dentro do documento da campanha (teto de 256 KiB):
     uns 23 KiB a cada mil itens. Não é urgente; resolver antes de uma campanha muito longa (revisão do PR 15).
- Etapa 2 (o mestre busca no arquivo): só depois de jogar com a etapa 1.

## Decisões tomadas na execução (o Isaac pode mudar)
- Lembrança trocada pelo `fix_diary` conta como erro, mesmo quando a correção só juntava lembranças.
- Fio resolvido e fechado fora do personagem conta como erro: não volta ao mestre, só o jogador traz de volta.
- Nome trocado por correção não vira lembrança; juntar duas pessoas guarda os dois nomes antigos.
- Lembrança volta para quem tem o mesmo número, o mesmo nome ou o nome antigo.
- Palavra comum que só está maiúscula por abrir a frase não conta como nome da cena.

## Não tocar
- `docs/nucleo-d20/`.
- Não abrir o documento da campanha no banco do artefato: tem segredos do mestre.

## Pendências com o Isaac
- Fechar as abas antigas do jogo em todos os aparelhos.
- Exportar a campanha antes da prova, se ainda não exportou.
