# Contexto do Projeto

## Objetivo atual
Evoluir o prototipo de baixa fidelidade do Career Tracker para uma versao de alta fidelidade e nivel comercial em Angular `v17+`, com visual dark mode premium e arquitetura frontend corporativa.

## Pasta do projeto
`C:\RepositoriosOutros\carrer.tracker.ui`

## Direcao arquitetural
- Angular standalone com roteamento.
- Estrutura por `core`, `shared` e `features`.
- `Signals` para estado local do prototipo.
- `ChangeDetectionStrategy.OnPush` em todos os componentes.
- Tipagem forte em `core/models`.
- Separacao entre componentes smart e dumb.

## Escopo implementado nesta fase
- Layout global com sidebar, header e role switcher.
- Tela `Dashboard / Visao Geral`.
- Tela `Sala de 1:1 ao Vivo`.
- Tela `Metas & PDI`.
- Tela `Meu Time`.

## Origem visual
Esta UI nasce a partir do prototipo anterior em HTML/CSS/JS criado para o MVP.
O objetivo desta nova camada Angular e manter fidelidade visual ao dark mode aprovado, elevando o acabamento para um nivel comercial.

## Observacoes importantes
- A pasta de baixa fidelidade continua separada em `C:\RepositoriosOutros\carrer.tracker`.
- O novo objetivo nao e reaproveitar o HTML bruto, mas reinterpretar o design com arquitetura Angular escalavel.
- O projeto usa dados mockados locais, sem integracao de API nesta etapa.

## Proximos passos sugeridos
- Refinar responsividade e microinteracoes.
- Adicionar feature `feedback` para completar a estrutura planejada.
- Introduzir facade ou store dedicada se o escopo de estado crescer.
- Conectar com backend/API quando a fase visual estiver consolidada.
