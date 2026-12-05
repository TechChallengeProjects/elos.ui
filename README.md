# ELOS UI

Frontend Angular do ELOS, integrado à API .NET e SQLite em `elos.kernel`.

## Executar

```powershell
npm ci
npm start
```

Abra http://localhost:4200. Inicie antes a API na porta 5257, conforme o README do backend. `proxy.conf.json` encaminha `/api` para ela.

## Primeiro acesso e perfis

O seletor de perfil da demo foi substituído por login real pelo **username** cadastrado (ex.: Rodrigo Duarte → rodduarte), e não pelo nome de exibição. Entre com **admin** e a senha inicial configurada em `BootstrapAdmin__Password` no backend. A primeira entrada exige uma nova senha. Se o banco já possuía pessoas da demo, configure o acesso dos gerentes pela administração, e o acesso dos liderados pelas contas dos respectivos gerentes.

- Administrador: cadastros de administradores/gerentes, situação das contas, redefinição de acesso e transferência de liderados.
- Gerente: próprio time e cadastro de seus liderados.
- Liderado: desenvolvimento pessoal, ações, feedbacks e 1:1s.

Os menus e rotas são definidos pelo usuário autenticado. A API valida as permissões independentemente do frontend. O administrador não acessa conteúdo de conversas ou PDI.

Senhas temporárias têm entre 5 e 128 caracteres e exigem troca. O responsável pode redefinir uma senha pelo formulário de edição. Contas são desativadas, preservando histórico. Há opção de alterar a própria senha e sair na barra lateral.

## Integração

`core/auth` mantém a identidade em memória, restaura a sessão por `/api/auth/me`, protege rotas e inclui CSRF nas gravações. O navegador mantém apenas o cookie HttpOnly; não são guardados tokens ou senhas em localStorage/sessionStorage. Erros 401 encerram a sessão na interface.

`core/api` contém os contratos e o cliente HTTP. `core/services` deriva o estado de apresentação via Signals. Dados são carregados da API, sem fallback para mocks. O servidor filtra o contexto do colaborador e retorna erros de validação, permissão ou conexão.

## Build e testes

```powershell
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
```

Saída: `dist/elos-ui/browser`. O caminho padrão de produção é `/`, compatível com Cloudflare Workers. Para hospedar em uma subpasta, informe explicitamente `--base-href=/elos.ui/` ao Angular CLI.

Em produção, sirva o frontend e `/api` pelo mesmo domínio HTTPS, com reverse proxy para a API e fallback das rotas Angular para `index.html`. O proxy do `ng serve` só existe no desenvolvimento.

## Cadastro de pessoas e metas

O campo Username é sugerido automaticamente a partir do nome (Rodrigo Duarte → rodduarte). O backend acrescenta sufixos numéricos em caso de colisão. O username é exibido em campo desabilitado, sem edição manual; nomes de login já existentes não mudam quando o nome da pessoa é editado.

O cadastro de liderados fica em Cadastro de pessoas. Em Metas & PDI, o gerente seleciona o liderado, clica em Cadastrar meta, informa título, categoria, prazo, progresso e descrição, e salva. O responsável aparece no formulário. As metas podem ser editadas ou excluídas; as ações vinculadas são preservadas ao excluir uma meta. O liderado acessa seu próprio plano, e as avaliações respeitam o perfil responsável.

## Fluxo de reuniões 1:1

`/meetings/live` apresenta uma tabela com todas as reuniões das quais o usuário participa, com abas **A fazer** e **Concluídas** e contadores. Datas passadas continuam a fazer até a conclusão explícita; reuniões futuras são ordenadas pela data agendada. O filtro opcional `memberId` mantém a consulta por liderado.

Cada linha abre sua própria sala em `/meetings/live/:meetingId`, com pauta e notas específicas daquela conversa. **Agendar 1:1** abre o formulário e, ao salvar, direciona para a reunião criada. O gerente da conversa pode **Salvar e concluir 1:1** (incluindo as notas exibidas) e **Reabrir 1:1**. Registros concluídos ficam disponíveis para consulta, sem edição de pauta/notas até a reabertura.

Reinicie o backend para aplicar automaticamente a migração de conclusão das reuniões. Os registros existentes são preservados e inicialmente aparecem em A fazer.

## Notas por participante

Na sala da 1:1, cada participante tem um quadro identificado pelo nome e perfil. O próprio quadro permite editar e **Salvar minhas notas**; o quadro do outro participante é somente leitura. Cada quadro mostra a data da última gravação. As notas salvas ficam disponíveis para o outro participante ao carregar/atualizar a sala (sem sincronização em tempo real).

**Salvar e concluir 1:1** grava somente o rascunho do gerente antes de concluir. As notas do liderado precisam ter sido salvas por ele. A conclusão bloqueia os dois quadros, e a reabertura restaura a edição somente ao respectivo autor.

Notas compartilhadas anteriores são preservadas em **Registro anterior**, somente para consulta, pois não possuem autoria registrada. Reinicie o backend para aplicar a migração `MeetingParticipantNotes`, sem limpar o banco.

## API da VPS / Cloudflare

O build de producao usa `apiBaseUrl: '/api'` em `src/environments/environment.production.ts`. A Pages Function `functions/api/[[path]].js` encaminha exclusivamente `/api` para `https://api.wish4fans.com`, sem seguir redirecionamentos externos. Cookies, token antiforgery, corpos e respostas sao preservados; respostas da API nao sao cacheadas. O destino e fixo, nao e escolhido por parametro do cliente.

Assim, tanto `https://app.wish4fans.com` quanto `https://elos-ui-pages.pages.dev` fazem login usando cookies de mesma origem, mantendo HttpOnly e SameSite Strict. Cada dominio tem sua propria sessao: entrar em um nao autentica automaticamente no outro. Apenas notas e outros dados persistidos na VPS sao compartilhados. Nao e necessario habilitar cookies de terceiros nem trocar SameSite para None.

O DNS permanece na GoDaddy: `api` aponta por registro A para a VPS, e `app` por CNAME para `elos-ui-pages.pages.dev`. O backend continua exigindo certificado HTTPS valido, banco e chaves persistentes. Sua configuracao CORS existente pode permanecer; o navegador passa a chamar `/api` no proprio frontend. O proxy rejeita mutacoes com Origin diferente da origem recebida e a API continua exigindo antiforgery normalmente.

`npm start` continua usando o proxy local de desenvolvimento. O proxy do Pages so e executado na Cloudflare (ou em `wrangler pages dev`); nao e executado pelo `ng serve`.

O arquivo `public/_routes.json` restringe a execucao de Functions a `/api` e `/api/*`; os arquivos estaticos sao servidos sem passar pela funcao. Chamadas da API consomem a franquia gratuita de Pages Functions/Workers (100.000 requisicoes/dia compartilhadas na conta). Referencia: https://developers.cloudflare.com/pages/functions/pricing/

Para verificar o proxy antes de publicar: `node --test tests/api-proxy.test.mjs`. O workflow executa esses testes antes do build/deploy. A primeira publicacao desta alteracao exige novo login, pois cookies antigos no host da API nao sao automaticamente transferidos para os hosts do frontend. Nao ha migracao ou exclusao de dados no banco.

## Deploy automatico no Cloudflare Pages

`.github/workflows/deploy-pages.yml` publica no projeto **elos-ui-pages** a cada push na `main`, ou manualmente por Actions > Deploy to Cloudflare Pages > Run workflow. Substitui o antigo workflow de GitHub Pages. A conexao do Worker antigo no painel Cloudflare e independente e deve ser desativada somente depois de validar o primeiro deploy automatico no Pages.

Secrets do repositorio (Settings > Secrets and variables > Actions): `CLOUDFLARE_ACCOUNT_ID` e `CLOUDFLARE_API_TOKEN`, com permissao Pages Write na conta do projeto. Nao coloque os valores nos arquivos versionados. O token tem validade definida na Cloudflare e deve ser substituido antes de expirar.

O workflow instala com `npm ci`, gera o build com base `/` e publica `dist/elos-ui/browser` usando Wrangler 4.170.0. O `wrangler.jsonc` agora configura o Pages, incluindo nome, pasta de saida e data de compatibilidade. O Wrangler compila e publica a pasta `functions` junto com os arquivos estaticos.

O deploy automatico nao muda DNS, CORS ou URL da API. O Pages usa inicialmente `https://elos-ui-pages.pages.dev`; o subdominio final sera associado ao Pages e apontado por CNAME na GoDaddy, sem trocar nameservers do dominio em producao.

## Proteção do login e limite por visitante

A Function do Pages assina o IP do visitante para a API quando o Secret de runtime `ELOS_PROXY_SHARED_SECRET` está configurado no projeto Cloudflare Pages. O mesmo segredo deve estar no backend em `Security:Proxy:SharedSecret`. Use um valor aleatório com ao menos 32 caracteres; nunca o coloque em assets, código Angular ou no Git. Configure antes de publicar novamente. A configuração é feita em Settings → Variables and Secrets do projeto elos-ui-pages, incluindo Preview quando utilizado; não precisa ser passada ao build do GitHub Actions.

Sem configuração nos dois lados, o backend usa o IP da conexão com o proxy e visitantes podem compartilhar o limite. O proxy descarta cabeçalhos de assinatura recebidos e gera sua própria assinatura HMAC com validade curta. Ele mantém o status 429 e Retry-After da API. A tela informa o intervalo aproximado devolvido pelo servidor, inclusive para bloqueio de conta de 15 minutos; não repete o login automaticamente.

O procedimento completo está em deploy/windows/SECURITY.md do repositório elos.kernel. Os dois domínios do front continuam suportados.

As sessões têm validade absoluta de 8 horas por padrão (configurável no backend), sem renovação por atividade. Em um 401 de sessão autenticada, a tela limpa o estado do usuário/workspace e informa que é necessário entrar novamente. Uma negação de acesso por registro (403) ou erro interno (500) não encerra uma sessão válida. O backend valida a propriedade dos registros em todas as operações; a visibilidade dos botões não é a barreira de autorização.
