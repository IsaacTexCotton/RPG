# rpg: Mesa de RPG

RPG de mesa solo em português em que o Claude é o mestre. Uma página única que roda no claude.ai,
no celular e no PC, e guarda a campanha na conta de quem joga.

## O que a página faz
- **Sessão zero:** você escolhe mundo, tom e personagem. O mestre prepara os segredos sem mostrá-los.
- **Dados de verdade:** 2d6 mais atributo, rolados pelo código. O Claude só recebe o resultado.
- **Ficha e diário:** vida, itens, local, vínculo, relógios de perigo, fatos, pessoas e fios abertos.
- **Memória:** o jogo é salvo na conta e abre igual nos dois aparelhos. Cenas antigas viram resumo.
- **Controles:** Parar, tentar de novo, rolar os dados você mesmo, copiar o diário, nova campanha.

## Como jogar
Abra o artefato pelo claude.ai (ver `docs/publicar.md`), escolha um modelo de mundo ou escreva o seu e
toque em "Preparar o mundo e começar". Na primeira jogada o claude.ai pede autorização para o mestre responder.

## Como testar
```bash
node testes/e2e/jogo.test.js
```
Usa Playwright com um Claude simulado (`testes/e2e/mock-claude.js`), em tela de celular e de PC.
Não testa o mestre de verdade: isso é o playtest (`docs/playtest.md`).

## Documentação
`docs/plano.md` (fases e tarefas) · `docs/regras.md` · `docs/contrato-mestre.md` · `docs/decisoes.md` · `docs/pesquisa.md`
