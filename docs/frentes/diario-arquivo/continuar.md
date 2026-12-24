# diario-arquivo: continuar

Atualizada em 2026-12-24. Branch `claude/wonderful-heisenberg-r6g79s`, commit `aa5a88c`.

## Estado conferido
- Etapa 1 programada inteira (Tarefas 1 a 5), com revisão independente e correções. **Não publicada**; sem pedido de junção.
- Passaram: `npm run test:unit`, fumaça (130 checagens) e e2e (83 checagens), com Claude e banco **simulados**.
- Não conferido: nada no banco de verdade nem com o mestre de verdade. O jogo publicado segue na 0.2.4.

## Próxima tarefa
- Com o ok do Isaac, publicar (0.3.0) pela skill `publicar`. Prova, no artefato: remover um item pelo "Revisar diário",
  ver em `Arquivo (1)`, recarregar a página, trazer de volta, e conferir o mesmo no outro aparelho.

## Depois
- Jogar uma sessão com a etapa 1 e anotar em `docs/playtest.md`.
- Menores deixados pela revisão, nesta ordem:
  1. Leitura vinda da cópia do aparelho faz a página regravar o arquivo inteiro (ocupa o banco à toa). Conferir no real.
  2. Trocar de campanha durante a espera de "Exportar" ou "Copiar o diário" dá erro sem aviso.
  3. "Copiar o diário" não avisa quando falta parte do arquivo.
  4. Lembrança arquivada mantém o nome antigo depois de o `fix_diary` corrigir o nome.
  5. "Parar" demora até 8 s na espera do arquivo; com o banco travado, toda jogada paga os 8 s.
  6. Com o banco falhando e o arquivo nunca lido, o aviso manda exportar e a exportação recusa.
  7. Entrada lida do banco não passa pela validação do motor.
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
- Publicar, e fechar as abas antigas do jogo em todos os aparelhos depois.
- Até publicar, não aplicar sugestões do "Revisar diário": na versão publicada elas ainda apagam.
