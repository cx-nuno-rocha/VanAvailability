# VanAvailability

Uma aplicação front-end para gerir a disponibilidade da carrinha em determinados dias.

## Características

- Login com email e password usando armazenamento local do navegador.
- Login opcional com conta Google para ligar o Google Calendar.
- Gestão de reservas com nome e horas.
- Visualização de reservas em calendário mensal.
- Sincronização opcional com Google Calendar usando eventos de dia inteiro.

## Como usar

1. Abra `index.html` no navegador ou publique o conteúdo no GitHub Pages.
2. Registe uma nova conta com email e password.
3. Faça login.
5. Adicione reservas com data, hora de início, hora de fim e nome de quem reservou.
6. Se quiser ligar o Google Calendar, substitua `GOOGLE_CLIENT_ID` em `app.js` pelo seu Client ID e clique em "Ligar Google Calendar".

## Calendário público

- O aplicativo também mostra um calendário público com o ID `deb003675a85e3df8a7c740081845e48aff28e0acde6bca1603b8bb72a4812f0@group.calendar.google.com`.
- Essa visualização é independente do login e pode ser usada antes de configurar a sua conta Google.

## Instruções para GitHub Pages

- Coloque os ficheiros `index.html`, `app.js` e `style.css` no ramo principal (`main` ou `master`).
- Ative o GitHub Pages nas definições do repositório apontando para a pasta `root`.
- O site será publicado em `https://<utilizador>.github.io/<repositório>`.

## Configurar Google Calendar

1. Vá para o [Google Cloud Console](https://console.cloud.google.com/).
2. Crie um projeto e ative a API Calendar.
3. Configure as credenciais OAuth 2.0 do tipo "Web application".
4. Adicione a URL do GitHub Pages como URI de redirecionamento autorizada, por exemplo:
   - `https://<utilizador>.github.io/<repositório>`
5. Copie o Client ID e cole em `app.js` no lugar de `YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com`.

> Nota: Este exemplo usa apenas HTML e JavaScript client-side. Para produção, utilize um backend seguro para autenticação com email e password.
