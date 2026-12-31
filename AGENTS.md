# Notes for AI coders

How to deploy this app, read its logs and roll back: https://zinndeploy.com/agents.md

- One Node.js server, `server.js`, with no packages. Add a package only when the task needs one,
  and commit the `package-lock.json` with it.
- Listen on `process.env.PORT`. Keep `GET /healthz` answering 200.
- Read keys and passwords from environment variables. Never write them into a file: the build stops
  when it finds one.
- Files written while the app runs are gone after the next deploy, unless they are on the app's
  volume.
- Words live in `text.json`; use logical CSS properties (`margin-inline-start`, not `margin-left`)
  so right-to-left languages keep working.
- `content-security-policy` in `server.js` blocks scripts and other sites. Allow only what you add.
- Run `npm test` before you push. A push to the connected branch can go live by itself.
