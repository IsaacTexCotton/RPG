# Decisões

| Nº | Decisão | Motivo |
|---|---|---|
| D1 | Repositório privado | Mesmo critério do `itau-avisos`; campanhas e ideias são do Isaac. |
| D2 | Artefato do claude.ai, não app com chave de API | Roda no celular e no PC sem instalar nada e sem custo de API à parte. A pesquisa não achou artefato pronto que sirva (`pesquisa.md`). |
| D3 | JavaScript puro, sem build | A plataforma carrega a página e arquivos próprios por caminho relativo; um núcleo em JS puro roda no Node para teste. |
| D4 | Dados rolados pelo código; o modelo só recebe o resultado | Mestres de IA tendem a ser complacentes e a inventar rolagens favoráveis. |
| D5 | Segredos do mestre ficam num campo que a tela nunca mostra, enviado ao modelo a cada jogada | Resolve o limite do chat comum. Quem inspecionar o navegador ainda poderia ver; é aceitável para jogo solo. |
| D6 | Estado numa só `campanha` em `data/users/<id>/`, privada até do dono | Sincroniza celular e PC; o log antigo vira resumo para caber em 256 KiB. |
| D7 | Sistema 2d6 + atributo (10+ pleno, 7–9 custo, 6− falha), vida 6, relógios de perigo, oráculo d6 | Simples, jogável no celular, falha avança o mundo (`regras.md`). |
| D8 | Sem licença por enquanto | Privado, todos os direitos reservados. Rever se o repositório for aberto. |
| D9 | O núcleo fica em `app/nucleo/`, em scripts clássicos que valem no navegador (`window.RPG`) e no Node (`require`) | A plataforma serve a página e seus arquivos por caminho relativo, então o núcleo precisa morar ao lado do `index.html`; sem build. |
| D10 | Rede de segurança de tamanho: `aparar` descarta as cenas mais antigas se o documento passar de 200 KiB | O teste de pior caso mostrou que cenas longas de 8 mil caracteres estourariam os 256 KiB; o resumo automático sozinho não garante. |
