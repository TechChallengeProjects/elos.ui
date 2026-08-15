# Contexto do Projeto

## Identidade do produto
- O nome atual do projeto e `ELOS`.
- O produto representa um SaaS de Desenvolvimento e Gestao de Pessoas para mercado Brasil.
- O prototipo atual nao e mais dark mode: migramos para uma interface `light mode`, mais humana, acolhedora e comercial.
- A referencia visual original veio do projeto de baixa fidelidade em `C:\RepositoriosOutros\carrer.tracker`.

## Pasta principal do projeto
- Projeto Angular atual: `C:\RepositoriosOutros\carrer.tracker.ui`
- Projeto-base de baixa fidelidade: `C:\RepositoriosOutros\carrer.tracker`

## Objetivo atual
Evoluir o MVP visual para uma versao de alta fidelidade em Angular `v17+`, com cara comercial, arquitetura frontend organizada e fluxos navegaveis suficientes para demonstracao de produto.

## Direcao de arquitetura
- Angular standalone com roteamento.
- Estrutura por `core`, `shared` e `features`.
- `Signals` como principal estrategia de estado do prototipo.
- `ChangeDetectionStrategy.OnPush` em todos os componentes.
- Tipagem forte em `core/models`.
- Separacao entre componentes smart e dumb, sempre que fizer sentido.
- Dados mockados locais, sem integracao de API nesta fase.

## Estrutura funcional consolidada
### Visao Liderado
- `Visao Geral`
- `1:1 ao Vivo`
- `Metas & PDI`
- `Central de Feedbacks`

### Visao Gestor
- `Meu Time`
- `1:1 ao Vivo`
- `Metas & PDI`
- `Feedbacks do Time`

## Role switcher
- Existe alternancia de perfil entre `Liderado` e `Gestor`.
- A navegacao lateral muda dinamicamente de acordo com o papel selecionado.
- O topo tambem muda labels e CTA conforme a tela e o papel.

## Decisoes de negocio e UX que ja aprendemos
- O contexto principal do MVP e mercado Brasil, entao a interface deve priorizar portugues.
- O nome `Career Tracker` foi substituido por `ELOS`.
- O menu lateral nao deve usar azul forte. A direcao atual privilegia tons mais suaves e humanos, com sidebar em verde/teal dessaturado.
- O canvas principal deve ser claro, levemente esverdeado, para separar do menu lateral sem competir com os cards.
- O fundo dos cards de conteudo deve permanecer branco ou quase branco, com borda suave e sombra leve.
- O liderado pode registrar feedback no MVP, desde que isso seja entendido como cultura de desenvolvimento continuo e feedback de mao dupla.
- A nomenclatura mais coerente e manter `Registrar feedback` para o liderado e `Registrar feedback do time` para o gestor.

## Estado visual atual
- Light mode com base clara e visual human centric.
- Sidebar diferenciada do conteudo principal.
- Cards com bordas suaves e sombras leves.
- Paleta principal atual mais harmonizada entre `teal` e `indigo`, evitando excesso de rosa.
- Botoes, chips e destaques foram ajustados para conversar com a identidade do ELOS.

## Regras visuais importantes
- Os icones e chips dos KPIs da Visao Geral precisam ter boa presenca visual e ficar centralizados.
- O header das paginas foi higienizado para evitar repeticao e poluicao visual.
- O menu lateral deve continuar visualmente distinto do conteudo principal.
- Alguns CTAs e destaques usam gradiente `teal + indigo`.

## Regra atual das barras de progresso
As barras percentuais foram padronizadas assim:
- menor que `25%`: vermelho
- de `25%` ate abaixo de `50%`: amarelo
- de `50%` ate abaixo de `75%`: verde-agua / teal
- de `75%` ate abaixo de `100%`: azul forte / indigo
- `100%`: roxo

## Telas existentes no Angular
- `Dashboard / Visao Geral`
- `Sala de 1:1 ao Vivo`
- `Metas & PDI`
- `Meu Time`
- `Central de Feedbacks`
- `Feedbacks do Time`

## Fluxos funcionais ja implementados
### Topbar / CTAs globais
- `+ Nova 1:1` navega para a sala de 1:1 com contexto de nova conversa.
- `+ Agendar 1:1` navega para a sala de 1:1 com contexto de agendamento.
- `+ Registrar feedback` e `+ Registrar feedback do time` abrem o fluxo de composicao de feedback.

### Dashboard / Visao Geral
- O feed de feedback recente possui CTA `+ Dar feedback` funcional.
- Os cards e widgets ja refletem dados mockados reais do prototipo.

### Sala de 1:1
- O botao `Criar action item` agora cria um novo item de acao no estado local do prototipo.
- A tela mostra contexto quando chega por fluxo de `nova 1:1` ou `agendar 1:1`.

### Tela Meu Time
- Os cards dos liderados possuem botoes funcionais:
  - `Agendar 1:1`
  - `Registrar feedback`
  - `Ver historico`
- Esses botoes direcionam para as telas relevantes com contexto do membro selecionado.

### Metas & PDI
- O bloco `Historico Continuo` possui filtros funcionais:
  - `Todos`
  - `Conquistas`
  - `Evidencias`
  - `Feedback`
- A tela consegue receber contexto quando aberta a partir de `Ver historico` da visao gestor.

### Feedbacks
- O fluxo de composicao de feedback nao e mais apenas um card estatico.
- Agora existe composer funcional com:
  - selecao de destinatario
  - selecao do tipo de feedback
  - campo de mensagem
  - botao `Salvar feedback`
- Ao salvar, o registro e inserido imediatamente na timeline da sessao atual.

## Decisoes tecnicas importantes
- O projeto continua sem backend; qualquer persistencia atual e em estado local com `Signals`.
- Quando uma acao ainda nao tem backend real, o ideal e que ela gere navegacao ou estado visivel, nunca um botao morto.
- Para MVP comercial, priorizar sempre percepcao de fluxo completo, mesmo com dados mockados.

## Observacoes de manutencao
- Em varios momentos os arquivos precisaram ser sincronizados de `C:\RepositoriosVoggy\carrer.tracker.ui` para `C:\RepositoriosOutros\carrer.tracker.ui`.
- O build Angular esta passando.
- Existe um warning recorrente de budget em `src/app/shared/layout/app-shell/app-shell.component.scss`, mas sem impacto funcional no MVP atual.

## Ponto de parada desta conversa
No momento atual:
- o projeto esta com identidade `ELOS`
- visual light mode refinado
- navecacao principal funcional
- CTAs principais conectados
- feedback composer funcional
- filtros do historico continuo funcionando
- regras de progresso e paleta visual consolidadas

## Proximos passos naturais
- refinar microinteracoes e estados de hover/focus
- revisar coerencia de nomenclatura em todas as telas
- decidir se o liderado continuara com permissao ampla de registrar feedback ou se havera alguma restricao futura
- preparar eventual integracao com backend quando o MVP visual estiver aprovado
