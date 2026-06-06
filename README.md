# VanAvailability

Uma aplicação front-end para gerir a disponibilidade da carrinha em determinados dias.

## Características

- Login com email e password usando armazenamento local do navegador.
- Login opcional com conta Google para ligar o Google Calendar.
- Gestão de dias em que a carrinha está indisponível.
- Sincronização opcional com Google Calendar usando eventos de dia inteiro.

## Como usar

1. Abra `index.html` no navegador ou publique o conteúdo no GitHub Pages.
2. Registe uma nova conta com email e password.
3. Faça login.
4. Adicione dias em que a carrinha está indisponível.
5. Se quiser ligar o Google Calendar, substitua `GOOGLE_CLIENT_ID` em `app.js` pelo seu Client ID e clique em "Ligar Google Calendar".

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
