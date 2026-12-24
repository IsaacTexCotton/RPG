# rpg: Mesa de RPG

RPG de mesa solo em português em que o Claude é o mestre. Uma página única que roda no claude.ai,
no celular e no PC, e guarda a campanha na conta de quem joga.

## O que a página faz
- **Sessão zero:** você escolhe mundo, tom e personagem. O mestre prepara os segredos sem mostrá-los.
- **Dados de verdade:** d20 mais atributo contra uma Dificuldade (campanhas antigas seguem em 2d6), rolados pelo código. O Claude só recebe o resultado.
- **Risco antes do dado:** o mestre declara o risco e a consequência; o código aplica. Determinação para subir o resultado.
- **Módulos:** letalidade, poder e progressão escolhidos na Sessão Zero, com sugestão por gênero.
- **Ficha e diário:** vida, itens, local, vínculo, relógios de perigo, fatos, pessoas e fios abertos.
- **Memória:** o jogo é salvo na conta e abre igual nos dois aparelhos. Cenas antigas viram resumo.
- **Controles:** Parar, tentar de novo, rolar os dados você mesmo, copiar o diário, nova campanha.

## Como jogar
Abra o artefato pelo claude.ai (ver `docs/publicar.md`), escolha um modelo de mundo ou escreva o seu e
toque em "Preparar o mundo e começar". Na primeira jogada o claude.ai pede autorização para o mestre responder.

## Como testar
```bash
npm run test:unit   # regras do motor (Node)
npm run test:fumaca # a página com jsdom e um Claude simulado, sem navegador (npm install antes)
npm run test:e2e    # a página, com um Claude simulado, em tela de celular e de PC
npm test            # os dois
```
O e2e usa Playwright e um Claude simulado (`testes/e2e/mock-claude.js`).
Nada disso testa o mestre de verdade: isso é o playtest (`docs/playtest.md`).

## Documentação
`docs/plano.md` (fases e tarefas) · `docs/regras.md` · `docs/contrato-mestre.md` · `docs/decisoes.md` · `docs/pesquisa.md`
· `docs/nucleo-d20/` (estudo de um núcleo d20 coringa; não está no jogo ainda)
