# Bimba public information client

Use only the public read-only endpoint https://gobimba.com/api/v1/agent/.
Never add account credentials, rider data, billing, vehicle control or trip mutation support.
Preserve the fixed official hostname, bounded request timeout and explicit tool allowlist.
Run `node scripts/build-cli.mjs` after changing index.js or cli.js, then `node --test tests/client.test.mjs`.
Keep the official website and GitHub release instructions accurate. This project is not published to npm.
