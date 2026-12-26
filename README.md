# Node.js starter for Zinn® Deploy

A small web app to start from. It has no packages to install, so it builds quickly, and it speaks
the visitor's language, right-to-left languages included.

[![Deploy to Zinn](https://api.zinndigital.com/v1/public/deploy/button.svg?lang=en)](https://zinndigital.com/deploy?repo=https://github.com/Zinn-Digital/deploy-starter-node)

## Make it yours

1. Fork this repository to your GitHub account.
2. Open your app in the [dashboard](https://app.zinndigital.com/deploy), connect GitHub, enter the
   address of your fork under **Builds** and start the build. Your app keeps its address.
3. Change something and push. With **Deploy on push** switched on, the new version goes live by
   itself.

| File               | What it is for                                   |
| ------------------ | ------------------------------------------------ |
| `text.json`        | The words on the page, one block per language    |
| `public/style.css` | How it looks, light and dark                     |
| `server.js`        | What it does; add your own addresses in `routes` |

Keep only the languages you need in `text.json`, but always keep `en`: it is used when a visitor's
language is missing.

## Run it on your computer

You need Node.js 24 or newer.

```sh
npm start        # http://localhost:8080
npm run dev      # restarts when you save
npm test
```

The app listens on the port in the `PORT` environment variable and answers `ok` on `/healthz`.

## Help

Guides: <https://zinndeploy.com/docs>. This repository is published from our own source, so please
ask questions through <https://zinndeploy.com/contact> and keep changes in your fork.

MIT licence. Made by Zinn Digital® Ltd.
