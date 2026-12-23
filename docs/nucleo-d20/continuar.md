# Núcleo d20: continuar

Atualizada em 2026-12-23. Branch `claude/quirky-edison-6a9ga1`, commit `f404525` (a `main` de onde a branch parte).

## Estado conferido
- A revisão 24 está na `main` (merge do PR 10, `f404525`). `npm run test:unit` passou (67 pontos).
- Só esta ficha mudou na branch. Não conferido: o fluxo "Simulações do núcleo d20" no GitHub; revisão 24 sem revisão independente.

## Próxima tarefa
8d2: classes completas com poderes próprios, equipe com curandeiro e os heróis que não vencem atacando.
Prova: desenho aprovado pelo Isaac; heróis de defesa, cura e Controle medidos contra as faixas do orçamento.
Situação: **desenho escrito e enviado ao Isaac, à espera de aprovação**:
`docs/superpowers/specs/2026-12-23-d20-classes-companheiro-design.md`. Ele tem as decisões, o que é proposta minha e as
provas. Nada foi programado. Com a aprovação: skill `writing-plans` e nenhuma outra de implementação antes.

O Isaac trouxe uma pesquisa de 11 sistemas (anexo da sessão, não está no repositório). Recomendei mudar no desenho,
**ainda sem aprovação**: dano automático (1 capanga cai por rodada); companheiro com ficha menor e limite de diferença
entre afinidades; poder do Estudioso vira "Controle que falha por pouco deixa Lento"; variantes em 3 degraus com opções
de mesmo custo (desenho seguinte). Não adotar: troca ataque por dano, dado de escalada, duas ações por turno.
Teste do dano automático (Tiers 6, 8, 10; 1 padrão + 2 capangas, faixa 50% a 75%): atacante 65→77, só defesa 36→62,
só cura 51→82, só Controle 25→43. Sem Área contra 6 capangas: 25→84. O valor do capanga no orçamento teria de mudar.

Os scripts que acharam a tabela da Força (D35) eram descartáveis e não estão no repositório.

## Depois
- 8e: módulo cósmico completo, sem obra existente, e uma cena de exemplo.
- 8g, 8h, 8i: levar o d20 ao app, só quando o Isaac mandar (D28, D30).

## Não tocar
- `app/`, `testes/` e `docs/regras.md` (o jogo atual é 2d6).
- Não criar módulo de obra existente. Foco: mundo cósmico (Tiers 6 a 10), jogo solo.

## Pendências com o Isaac
- Aprovar o desenho das classes e do companheiro.
- Suposições da rev. 24 que ele pode rever: armadura e proteção não somam na Resistência a Controle; inimigos não usam a proteção; dois efeitos contra o mesmo tipo não somam.
- O que fazer com as campanhas já começadas no 2d6 (antes da 8i). Ferimentos no d20.
- Herdadas, sem conferir no claude.ai: atualizar o documento "Núcleo d20 coringa" (está na revisão 17); o documento "Módulo Hunter x Hunter" foi criado por engano (perguntar se pode apagar e mover a seção "Configuração de campanha" para o núcleo).
