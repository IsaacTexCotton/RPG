# Arquivo do diário: desenho (etapa 1)

Aprovado pelo Isaac no chat em 24/12/2026: fazer a etapa 1, com o jogo escolhendo o que volta do arquivo.
Revisado em 24/12 depois da primeira revisão independente. Antes de programar, ele decidiu: guardar os resumos antigos (só para a tela);
"memórias apagadas" é o diário, não as cenas; fio fechado por correção conta como erro; e aceitou as demais escolhas marcadas **(decisão minha)**.

## Por quê
Na sessão 2 ele escreveu: "As memórias serem apagadas do diário não é uma boa prática precisamos achar outra solução".
Hoje sai de vez: fato removido (`remove_facts`), fio fechado (`close_threads`), pessoa removida (`remove_npc`),
lembranças juntadas (`merge_memories`), e no Revisar diário o fio fechado, o texto antigo do fato completado e o nome
antigo de pessoas juntadas.

## Objetivo
O que sai dos fatos, fios, pessoas e lembranças não é apagado: vai para um Arquivo que o jogador vê e de onde traz
de volta. O mestre continua recebendo um texto de tamanho limitado.

## O Resumo
O "Resumo" é a primeira parte do diário e é reescrito por cima quando a conversa é resumida. Cada resumo anterior vai
para o Arquivo, só para a tela: não vai ao mestre e não se traz de volta.

## Fora desta etapa
- O mestre buscar no arquivo por conta própria (etapa 2, depois de jogar).
- As cenas antigas: a conversa continua sendo resumida e o texto antigo descartado. **(decisão minha)**
- Relógios: são contadores, não lembranças. **(decisão minha)**
- Recuperar sozinho o que já foi apagado antes desta versão.

## Como funciona
- **Guardar.** Cada saída vira uma entrada nova do arquivo, com identificador próprio que nunca se repete, o texto
  completo, o turno em que saiu e o lugar.
- **Correção de erro.** Fato, pessoa ou fio removidos por `fix_diary` entram marcados como erro e nunca voltam ao mestre.
  Como o código não sabe o motivo, todo fio fechado por `fix_diary` conta como erro; a descrição da ferramenta diz isso.
- **Ler.** O mestre lê o diário ativo, como hoje, e até 6.000 caracteres do arquivo **(decisão minha; perto de
  1.500 tokens, estimativa)**. Cabendo tudo, vai tudo. Não cabendo, o jogo escolhe: primeiro o que cita nomes da
  cena, depois o que é do mesmo lugar, depois marcos do jogo, depois o mais novo.
- **Ver.** O diário ganha a parte "Arquivo", fechada de início, com "Trazer de volta".
- **Trazer de volta** funciona mesmo com a lista cheia (o mestre é avisado para enxugar); só recusa pessoa com nome
  que já existe. **(decisão minha)**
- **Salvar.** O save da campanha cabe em 256 KiB, então ele guarda só a **lista de identificadores** que valem para
  aquela versão. O conteúdo fica em documentos próprios, que só crescem, e cada página aberta escreve só nos dela.
  Assim desfazer, abrir cópia guardada, importar e dois aparelhos não misturam nem apagam nada. A exportação leva
  o conteúdo junto.
- Vale para campanhas 2d6 e d20. **(decisão minha)**
- Aba aberta com a versão antiga continua apagando sem arquivar: fechar as abas antigas.

## Abordagens consideradas
| Quem escolhe o que volta | A favor | Contra |
|---|---|---|
| O jogo, por nomes, lugar e idade (**etapa 1**) | nenhum pedido a mais ao Claude | falha se a cena citar alguém por descrição |
| O mestre, com uma ferramenta de busca (etapa 2) | pode tentar outras palavras | cada busca é um pedido a mais que relê tudo |
| Aumentar os limites e não arquivar | pouco código | o texto de toda jogada cresce sem parar, e o save estoura |

Guardar o conteúdo dentro do save foi descartado: estimo que em umas 8 sessões ele passaria dos 256 KiB.

## Base
Anthropic (contexto sob demanda), World Info do SillyTavern (palavras-chave com limite), Generative Agents
(idade, importância e relevância), LongMemEval (busca por palavras perde para busca por significado, que a
plataforma não oferece), MemGPT (o modelo buscar no arquivo funciona).
