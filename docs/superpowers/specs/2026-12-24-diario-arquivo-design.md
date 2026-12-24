# Arquivo do diário: desenho (etapa 1)

Aprovado pelo Isaac no chat em 24/12/2026: fazer a etapa 1, com o jogo escolhendo o que volta do arquivo.
Os pontos marcados **(decisão minha)** ele ainda não viu.

## Por quê
Na sessão 2 ele escreveu: "As memórias serem apagadas do diário não é uma boa prática precisamos achar outra solução".
Hoje sai de vez: fato removido (`remove_facts`), fio fechado (`close_threads`), pessoa removida (`remove_npc`),
lembranças juntadas (`merge_memories`) e o que o Revisar diário tira.

## Objetivo
Nada do diário é apagado. O que se encerra vai para um Arquivo que o jogador vê e de onde traz de volta.
O mestre continua recebendo um texto de tamanho limitado.

## Fora desta etapa
- O mestre buscar no arquivo por conta própria (etapa 2, depois de jogar).
- O resumo e as cenas antigas: a conversa continua sendo resumida e o texto antigo descartado. **(decisão minha)**
- Relógios: são contadores, não lembranças. **(decisão minha)**
- Recuperar sozinho o que já foi apagado antes desta versão.

## Como funciona
- **Guardar.** Cada remoção vira uma entrada do arquivo com o texto, o turno e o lugar de quando saiu.
  Correção de erro (fora do personagem) entra marcada como erro e nunca volta ao mestre. **(decisão minha)**
- **Ler.** O mestre lê sempre o diário ativo, como hoje. Do arquivo recebe até 6.000 caracteres **(decisão minha;
  perto de 1.500 tokens, estimativa)**. Cabendo tudo, vai tudo. Não cabendo, o jogo escolhe: primeiro o que cita
  nomes da cena, depois o que é do mesmo lugar, depois marcos do jogo, depois o mais novo.
- **Ver.** O diário ganha a parte "Arquivo", fechada de início, com "Trazer de volta" em cada item.
- **Salvar.** O save da campanha cabe em 256 KiB, então o arquivo fica em documentos próprios, um conjunto por
  campanha, que só crescem. Na memória ele anda junto com a campanha (desfazer, exportar e importar o levam).
- Vale para campanhas 2d6 e d20. **(decisão minha)**

## Abordagens consideradas
| Quem escolhe o que volta | A favor | Contra |
|---|---|---|
| O jogo, por nomes, lugar e idade (**etapa 1**) | nenhum pedido a mais ao Claude | falha se a cena citar alguém por descrição |
| O mestre, com uma ferramenta de busca (etapa 2) | pode tentar outras palavras | cada busca é um pedido a mais que relê tudo |
| Aumentar os limites e não arquivar | pouco código | o texto de toda jogada cresce sem parar, e o save estoura |

Guardar o arquivo dentro do save foi descartado: estimo que em umas 8 sessões ele passaria dos 256 KiB.

## Base
Anthropic (contexto sob demanda), World Info do SillyTavern (palavras-chave com limite), Generative Agents
(idade, importância e relevância), LongMemEval (busca por palavras perde para busca por significado, que a
plataforma não oferece), MemGPT (o modelo buscar no arquivo funciona).
