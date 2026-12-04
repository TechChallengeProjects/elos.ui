# Contexto do Projeto

## Identidade do produto
- O nome atual do projeto e `ELOS`.
- O produto representa um SaaS de Desenvolvimento e Gestao de Pessoas para mercado Brasil.
- O prototipo atual nao e mais dark mode: migramos para uma interface `light mode`, mais humana, acolhedora e comercial.
- A referencia visual original veio do projeto de baixa fidelidade em `C:\RepositoriosOutros\carrer.tracker`.

## Pasta principal do projeto
- Projeto Angular atual: `C:\RepositoriosOutros\elos.ui`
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


## Refinamento visual — dezembro de 2026
- Frontend ativo: elos.ui; backend reservado para etapa posterior: elos.kernel.
- Layout de portal com sidebar teal, perfil, navegação direta e cabeçalho compacto.
- Cards mais simples, tipografia legível, raios menores e destaque indigo para ações.
- Menu móvel com abertura e fechamento, mantendo os fluxos mockados existentes.
- Nome interno Angular/npm: elos-ui; saída: dist/elos-ui/browser.
- As menções a carrer.tracker neste histórico representam a origem do protótipo.

## Integração com backend — dezembro de 2026
- API ativa: projeto irmão elos.kernel, .NET 10, SQLite e EF Core com migrations.
- WorkspaceService não usa mais os mocks locais; carrega /api/workspace e deriva os modelos de apresentação.
- Cliente HTTP tipado em core/api; proxy local /api para localhost:5257.
- Gravações reais: cadastro de pessoas, feedback, ações, agendamento, pauta e notas.
- Contexto de colaborador usa memberId na navegação e filtra dados no servidor.
- Seleção Gestor/Liderado permanece simulação de demo, sem autenticação.
- As descrições anteriores de dados somente em memória ficam como histórico; as instruções atuais estão no README.

## Autenticação e administração — estado atual
- Login real com usuário/senha substitui a simulação Gestor/Liderado.
- Perfis internos: admin, manager e employee; menus e rotas acompanham a identidade autenticada.
- Administrador cadastra outros administradores e gerentes e transfere liderados; gerente cadastra e gerencia apenas seus liderados.
- Senhas temporárias exigem troca no primeiro acesso; contas podem ser ativadas/desativadas, preservando histórico.
- Sessão via cookie HttpOnly e gravações protegidas por antiforgery; não há tokens/senhas em armazenamento local do navegador.
- Bootstrap do admin usa senha definida no ambiente do backend, sem senha fixa no código.
- As descrições antigas de seletor de perfil e API sem autenticação são históricas. Consulte os READMEs para execução atual.


## Cadastro de nicknames e metas — estado atual
- Novas contas recebem sugestão de nickname pelo nome; backend garante unicidade com sufixos numéricos, incluindo contas desativadas.
- Login existente é preservado ao alterar o nome da pessoa.
- Metas & PDI agora permite selecionar liderado, cadastrar, editar e excluir metas com persistência no SQLite.
- Botão principal da página e cabeçalho abrem o cadastro da meta; estados vazios orientam o primeiro cadastro.
- Meu Time possui atalho para Cadastro de pessoas.

## Reuniões 1:1 — lista e sala por ID
- `/meetings/live` lista todas as reuniões autorizadas, com abas A fazer e Concluídas, contadores e agendamento.
- `/meetings/live/:meetingId` abre a conversa específica; não há substituição silenciosa pela última reunião.
- Conclusão explícita pelo gerente original salva as notas e a data no SQLite; registros concluídos são de consulta, com reabertura pelo mesmo gerente.
- Datas passadas não concluem reuniões automaticamente. Histórico anterior à transferência continua acessível somente aos participantes originais, sem acesso ao PDI do antigo liderado pelo gerente anterior.
- Dashboard abre a sala pelo ID; a API retorna todas as reuniões dos participantes, independentemente do liderado padrão selecionado.

## Ações por página — simplificação
- O cabeçalho compartilhado mostra apenas o título e a descrição; os botões de criação ficam no conteúdo da página correspondente.
- Reuniões, metas e feedbacks possuem uma única ação principal de criação, sem duplicação no cabeçalho.
- Meu Time mantém acompanhamento e ações por colaborador; o cadastro de liderados fica em Cadastro de pessoas.

## Notas da 1:1 por participante — estado atual
- Dois quadros: próprio participante edita e salva; notas do outro ficam somente leitura, com nome, perfil e última atualização.
- API identifica o autor pela sessão, sem aceitar seleção do autor pelo cliente. A gravação altera somente o campo correspondente ao participante.
- Conclusão salva apenas o rascunho do gerente; notas do liderado são preservadas. Ambos ficam bloqueados até a reabertura.
- `sharedNotes` é histórico anterior, sem autoria, mantido em Registro anterior somente para consulta. Novas notas usam `managerNotes` e `employeeNotes`, com timestamps próprios.
- Leitura de notas do outro ocorre no carregamento/atualização da sala; não há sincronização em tempo real no MVP.

## Configuração do endereço da API
- `src/environments/environment.production.ts` define `apiBaseUrl` para o build de produção; `/api` permanece provisoriamente até conhecer o domínio HTTPS da VPS.
- `environment.ts` preserva o proxy `/api` no desenvolvimento local.
- O token central em `core/api/api-url.ts` é usado por serviços de dados, autenticação e interceptor. Todas as operações de sessão e CSRF acompanham o mesmo endereço, inclusive absoluto.
- Cookies/CSRF não são aplicados a hosts ou caminhos que apenas se parecem com a API configurada.
- Publicação final exige domínio HTTPS do frontend e da API no mesmo site e origem exata liberada em `Cors:AllowedOrigins` na VPS. Configuração de frontend é pública e requer novo build/deploy após alteração.

## Login em app.wish4fans.com e pages.dev
- Producao volta a `/api`, com encaminhamento no Cloudflare Pages para a VPS HTTPS por `functions/api/[[path]].js`.
- Cada dominio usa seus proprios cookies de sessao e antiforgery de mesma origem; login em pages.dev nao depende de cookies de terceiros. SameSite Strict e HttpOnly permanecem.
- O destino e fixo na VPS; o proxy nao segue redirects, nao cacheia respostas e rejeita mutacoes de outra origem.
- `public/_routes.json` limita invocacoes da Function aos caminhos da API. `wrangler.jsonc` e agora de Pages, substituindo a configuracao do Worker removido.
- Testes do proxy executados no workflow antes do deploy. Sem alteracoes no banco ou nas credenciais existentes.

## Username somente de visualizacao
- Campo Username desabilitado para administradores e gerentes, no cadastro e na edicao.
- Novas contas continuam com geracao automatica pelo nome e garantia de unicidade no backend. Nao ha personalizacao manual pela interface.
- Alterar o nome de uma conta existente preserva o username de acesso.
