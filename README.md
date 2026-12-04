# ELOS UI

Frontend Angular do ELOS, integrado à API .NET e SQLite em `elos.kernel`.

## Executar

```powershell
npm ci
npm start
```

Abra http://localhost:4200. Inicie antes a API na porta 5257, conforme o README do backend. `proxy.conf.json` encaminha `/api` para ela.

## Primeiro acesso e perfis

O seletor de perfil da demo foi substituído por login real pelo **username** cadastrado (ex.: Rodrigo Duarte → RodDuarte), e não pelo nome de exibição. Entre com **admin** e a senha inicial configurada em `BootstrapAdmin__Password` no backend. A primeira entrada exige uma nova senha. Se o banco já possuía pessoas da demo, configure o acesso dos gerentes pela administração, e o acesso dos liderados pelas contas dos respectivos gerentes.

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

O campo Username é sugerido automaticamente a partir do nome (Rodrigo Duarte → RodDuarte). O backend acrescenta sufixos numéricos em caso de colisão. É possível personalizar a sugestão; nomes de login já existentes não mudam quando o nome da pessoa é editado.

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

O endereço da API é configurado em `src/environments/environment.production.ts`. Quando DNS e HTTPS estiverem ativos, altere apenas:

```typescript
export const environment = {
  apiBaseUrl: 'https://api.SEUDOMINIO.com.br/api'
};
```

Inclua `/api`, sem `/auth/login`. Não inclua senhas ou tokens nesse arquivo: ele faz parte do código público do navegador. O Angular aplica esse arquivo nos builds de produção; `npm start` continua usando `src/environments/environment.ts`, com `/api` e o proxy local.

A configuração é utilizada pelas consultas, cadastros, login, restauração de sessão, troca de senha, logout e busca do token antiforgery. Cookies e CSRF são enviados somente às URLs da API configurada. O valor provisório permanece `/api` até o domínio definitivo ser conhecido. Alterar o arquivo exige novo build/deploy; uma variável cadastrada no painel do Cloudflare não substitui esse arquivo automaticamente.

Depois de alterar o endereço, envie o código à branch conectada ao Cloudflare para gerar um novo deploy. Build manual:

```powershell
node .\node_modules\@angular\cli\bin\ng.js build
```

Para funcionar com a API na VPS:
- Frontend em `https://app.SEUDOMINIO.com.br` e API em `https://api.SEUDOMINIO.com.br`, ambos no mesmo domínio registrável. A API usa cookies `SameSite=Strict`; o endereço `workers.dev` com uma API de outro domínio não é o ambiente final para testar a sessão.
- Certificado HTTPS válido, binding IIS e DNS da API configurados.
- No backend, acrescente a origem exata do frontend em `Cors:AllowedOrigins`, sem barra final. Exemplo de seção para integrar ao `appsettings.Production.json` existente:

```json
{
  "Cors": {
    "AllowedOrigins": ["https://app.SEUDOMINIO.com.br"]
  }
}
```

O backend já habilita credenciais e o cabeçalho antiforgery no CORS. Recicle a aplicação após configurar. Primeiro teste `https://api.SEUDOMINIO.com.br/api/health`; depois valide login e uma gravação pelo domínio final do frontend. A publicação estática, isoladamente, não expõe nem configura a API.

## Deploy automatico no Cloudflare Pages

`.github/workflows/deploy-pages.yml` publica no projeto **elos-ui-pages** a cada push na `main`, ou manualmente por Actions > Deploy to Cloudflare Pages > Run workflow. Substitui o antigo workflow de GitHub Pages. A conexao do Worker antigo no painel Cloudflare e independente e deve ser desativada somente depois de validar o primeiro deploy automatico no Pages.

Secrets do repositorio (Settings > Secrets and variables > Actions): `CLOUDFLARE_ACCOUNT_ID` e `CLOUDFLARE_API_TOKEN`, com permissao Pages Write na conta do projeto. Nao coloque os valores nos arquivos versionados. O token tem validade definida na Cloudflare e deve ser substituido antes de expirar.

O workflow instala com `npm ci`, gera o build com base `/` e publica `dist/elos-ui/browser` usando Wrangler 4.170.0. O `wrangler.jsonc` existente e do Worker; o Pages recebe explicitamente o projeto e a pasta no comando, como na publicacao manual validada. Um aviso de configuracao de Worker ignorada nao significa falha do deploy.

O deploy automatico nao muda DNS, CORS ou URL da API. O Pages usa inicialmente `https://elos-ui-pages.pages.dev`; o subdominio final sera associado ao Pages e apontado por CNAME na GoDaddy, sem trocar nameservers do dominio em producao.
