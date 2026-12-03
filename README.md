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
