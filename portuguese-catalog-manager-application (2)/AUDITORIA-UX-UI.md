# Auditoria de UX/UI: Catalog Manager e referência ORBE

**Escopo:** shell, navegação, cabeçalhos, início, cartões, responsividade e organização dos estilos. Comparação com ORBE (Projeto-Padr-o), especialmente o cabeçalho, a navegação inferior e as regras editoriais de Aurora. Esta é uma auditoria de código + análise da captura enviada; não substitui ensaio visual em vários dispositivos físicos.

## Resumo executivo

O problema não era apenas a paleta. O Catalog Manager acumulou uma folha móvel de 2.354 linhas com 79 media queries, além de sobreposições em `base.css`, `computador.css` e vários componentes. Algumas regras tardias reescrevem as mesmas decisões (topo, título, doca e cartões), deixando o resultado dependente da largura exata e da ordem do CSS. A captura enviada mostrou um efeito concreto: título/saudação e ações competem pela mesma faixa, controles do topo ficam visualmente soltos e a ação central da doca parece um bloco azul retangular.

O ORBE mantém uma hierarquia mais estável: cabeçalho do aparelho enxuto, página com título próprio, captura claramente prioritária, superfícies opacas, poucas ações visíveis, barra inferior compacta e regras responsivas com pontos de mudança explícitos. A melhoria deve transferir esses princípios, não copiar literalmente os módulos ou identidade do ORBE.

## Achados por prioridade

### P0 — Corrigidos nesta rodada

1. **Ações e saudação lado a lado no início em viewport estreito.** `PageTitle` é um `flex` horizontal e as regras móveis antigas competiam entre si. Em 499 px, as ações roubam largura da descrição e ficam apertadas. No mobile a saudação agora forma um bloco completo; as ações ficam abaixo, com quebra controlada e alvos de toque de 42 px.
2. **Doca: área inteira do botão Adicionar parecia selecionada.** A cor foi aplicada ao botão e também ao círculo. Agora o botão central tem círculo elevado separado, rótulo neutro e fundo da doca uniforme, seguindo o padrão de captura do ORBE.
3. **Tablet sem hierarquia intermediária.** A barra lateral vira gaveta a 1100 px, mas a composição de título ainda permanecia desktop até 760 px. Entre 761–1100 px os títulos e ações agora ocupam linhas distintas; isso evita uma faixa comprimida em tablets e janelas médias.
4. **Camadas do cabeçalho em celular.** Topo com área segura, slots fixos para voltar/menu e título truncado de forma segura; ações com alvos consistentes. Em aparelhos muito estreitos o avatar do topo cede espaço aos controles principais.
5. **Escala e espaçamento da primeira dobra.** A captura usava metadados de 8–10 px, alvos de toque de 40 px e margens que variavam por tela. Reforcei a escala de leitura (metadados, descrição e títulos), a área de toque e a margem fluida em celulares; os cartões recentes agora variam de altura com a largura, sem perder a grade de duas colunas.
6. **IconButton perdia a classe-base ao receber classe de tela.** O componente recebia `className` no spread depois de `className="icon-btn"`; assim busca e fechar menu ficavam sem as medidas, hit-area e alinhamento esperados. Agora as classes são compostas, com teste de regressão.
7. **Ranking era um podium desktop espremido no telefone.** As três colunas comprimiam nomes, nota e estrelas em um terço da largura. O pódio móvel foi refinado para preservar a composição visual original 2–1–3, com proporções menores e equilibradas, nomes em até duas linhas, estrelas sem escala reduzida e pedestais dimensionados para cada lugar.
8. **Topo mobile comparado ao ORBE.** O título duplicava o `h1` e espremia os ícones. O cabeçalho agora usa a marca como acesso à gaveta, mantém os controles globais alinhados à direita, oferece alternância de tema direta e deixa o título no conteúdo da página, como no ORBE.

### P1 — Riscos identificados que precisam de revisão por módulo

- **CSS responsivo difícil de manter:** 79 media queries no arquivo móvel, regras repetidas para `.topbar`, `.page-title`, `.mobile-bottom-nav`, cartões e grids. A camada `orbe-finish.css` é um override corretivo, não a consolidação definitiva; a próxima evolução deve mover os estilos por componente/domínio e eliminar duplicatas com testes de regressão visual.
- **Pontos de quebra desalinhados:** o menu lateral muda em 1100 px, a doca em 760 px e várias grades em outras larguras. Precisa conferir larguras 320/360/390/430, tablet 768/1024 e desktop 1280/1440/1920, em retrato e paisagem.
- **Início ainda é denso:** cartões de foto, lembretes, ranking e módulos de descoberta aparecem em sequência. O ORBE prioriza um resumo acionável e mantém áreas secundárias compactas; no Catalog, revisar a prioridade do conteúdo e se quatro cartões recentes devem dominar tanto a primeira dobra.
- **Metadados em cartão de foto:** datas/localização podem ficar minúsculas e com baixo contraste por estarem sobre a imagem. O gradiente protege o nome, mas as informações secundárias merecem tamanho/contraste mínimo testado.
- **Densidade desigual entre módulos:** alguns componentes usam painéis sólidos; outros ainda têm gradientes, sombras coloridas e cartões aninhados. A identidade Aurora do ORBE evita decoração sem função, recomenda um único nível de cartão e reserva cor para estado/ação.
- **Desktop:** o shell usa largura lateral fixa (236 px), busca e ações de topo com larguras próprias, e estilos de desktop extras concentrados apenas em conversas. Ainda falta auditoria visual de overflow e largura de linha em 1101, 1280, 1440 e 1920 px, sobretudo em tabelas, filtros e formulários.
- **Acessibilidade/entrada:** revisar foco visível, ordem de tabulação, zoom 200%, áreas de toque reais, contraste de tema claro/escuro, movimento reduzido e comportamento de teclado virtual/área segura no iOS/Android. Não declarar validação de leitor de tela sem ensaio.

## O que pesquisei no ORBE além da aparência

Revisei `src/layouts/AppLayout.tsx`, `src/components/BottomNav.tsx`, `src/services/mobileNav.ts`, `src/components/QuickAddSheet.tsx`, `src/components/ui/PageHeader.tsx`, os estilos de temas e a documentação de experiência mobile/computador. O ORBE resolve a experiência por comportamento, não apenas por cor:

- No celular, não repete o título da página no topo quando o `h1` já aparece no conteúdo; conserva espaço para as ações globais.
- A doca permite configurar de 3 a 5 destinos e reserva o centro para uma captura universal. A opção Menu ainda funciona como acesso ao restante dos módulos.
- A captura abre uma folha nativa de toque, com tarefas, evento, hábito, nota e caixa de entrada; interpretar uma frase mostra uma prévia antes de gravar.
- Botões secundários e ferramentas menos usadas ficam em central/menu; estados vazios, mensagens de status, safe-area e movimento reduzido são tratados como primitivas reutilizáveis.
- No desktop, a barra tem busca/omni e ações de baixa frequência escondidas por breakpoint; a largura de leitura e os modos Anotações mudam com o viewport.
- O sistema centraliza superfícies, cor de estado, tamanhos de toque e densidade em tokens, em vez de inventar regra independente em cada tela.

No Catalog Manager, mantive o título de tela persistente no topo e as ações contextuais do início. A doca agora permite escolher de um a três destinos (Ajustes → Aparência), preservando Adicionar no centro e Mais no fim; o padrão segue Início/Pessoas/Explorar para não alterar a rotina existente. Também alinhei medidas, hierarquia, margens e a faixa intermediária. Não repliquei a captura em linguagem natural do ORBE porque exigiria integrar o modelo de dados e a semântica das tarefas do outro app; uma simples cópia visual seria enganosa.

## Diretrizes de design derivadas do ORBE

- Cabeçalho opaco e previsível; não mudar a opacidade ou desfocar o topo durante rolagem.
- Em mobile, manter título e controles dentro de uma única linha com truncamento deliberado e ações menos frequentes reunidas em “Mais”.
- Página começa por título e contexto; ação principal vem logo abaixo quando o espaço horizontal é limitado.
- Doca de navegação compacta e sólida, com o botão de captura destacado apenas no círculo, não em uma placa colorida.
- Superfícies sólidas, uma hierarquia clara de cartão, cor de destaque usada como sinal e não como decoração.
- Em desktop, limitar largura de leitura, manter controles agrupados e usar o espaço extra para organização, não para ampliar elementos sem necessidade.
- Respeitar `prefers-reduced-motion`; animações devem comunicar mudança de estado, não decorar.

## Verificação desta rodada

- A captura enviada foi identificada em 499 × 921 px; portanto, o problema principal estava no breakpoint de celular, não só em um tablet com escala de pixels.
- Typecheck e build aprovados; 71 testes existentes focados em navegação/layout móvel passaram. `git diff --check` aprovado.
- O servidor de preview ficou ativo durante as alterações. Não houve inspeção automatizada por screenshot nem teste físico em Android/iOS nesta rodada.

## Próximos passos recomendados

1. Consolidar a folha CSS por componente em PRs pequenos, removendo overrides antigos após cobrir a matriz de viewports.
2. Fazer screenshots comparativos do Início, Catálogo, Agenda, ficha, Conversas e Ajustes em tamanhos móveis e desktop.
3. Corrigir achados de contraste/overflow confirmados visualmente; só então mudar a hierarquia estrutural das demais páginas.
4. Repetir a auditoria com conteúdo curto, dados longos, imagens ausentes, fonte ampliada, teclado aberto e tema claro.

## Etapa incremental posterior

- A identidade final agora usa lilás/roxo no tema escuro e violeta no tema claro; dourado permanece como cor secundária. Removi o degradê global de fundo para reduzir decoração sem função.
- O token de metadados `--faint` foi ajustado para contraste mínimo AA (4,5:1) sobre a superfície de cada tema; há teste automatizado do cálculo.
- O painel, as avaliações, as prévias das Tier Lists e a barra de ferramentas da galeria receberam refinamentos localizados, com foco visível e quebra mobile dedicada. A ordem visual 2º–1º–3º do pódio permanece inalterada.
- Os refinamentos foram movidos para `src/features/interface/catalog-finish.css`, carregado depois das folhas legadas. Isso estabelece uma área de domínio para migração gradual, sem reordenar o CSS antigo em bloco.
- Início agora memoriza ranking, recentes e favoritos; o painel calcula o radar uma vez por conjunto de dados, evitando repetições em renderizações de estado local.
- **Dívida mantida deliberadamente:** `base.css` (~332 KB) e `celular.css` (~130 KB) ainda têm regras duplicadas. A consolidação restante exige screenshots comparativos nos breakpoints e continua como próxima etapa separada; não foi declarada concluída sem inspeção visual desses casos.
