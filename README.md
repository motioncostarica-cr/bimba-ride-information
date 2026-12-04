# Bimba ride information — JavaScript SDK and CLI

Official public read-only client for Bimba Eco Bike S.R.L. in Santa Teresa, Costa Rica. The official website links this repository at [gobimba.com/sdk](https://gobimba.com/sdk/). Read published service information, prices, parking locations and ride instructions.

These tools cannot access rider accounts, process payments, reserve or control vehicles, or end rides. Confirm live availability, eligible parking and final prices in the Bimba app.

## Standalone CLI — no npm required

Requires Node.js 22 or later. Download `bimba-info.mjs` from the [v1.1.1 release](https://github.com/motioncostarica-cr/bimba-ride-information/releases/tag/v1.1.1), then run:

```sh
node bimba-info.mjs --version
node bimba-info.mjs service
node bimba-info.mjs pricing 10
node bimba-info.mjs parking Carmen
node bimba-info.mjs steps
```

The release includes SHA256SUMS. The executable has no runtime dependencies and no installation scripts. It only sends public read requests to `https://gobimba.com/api/v1/agent/`. Successful results are JSON on stdout; errors go to stderr and return a non-zero exit code. Requests time out after ten seconds. It does not collect usage analytics or require an API key.

## JavaScript SDK — direct local import

Download the source archive or clone this repository. No dependency installation is needed:

```js
import {BimbaClient} from './index.js';
const bimba = new BimbaClient();
console.log(await bimba.pricing(10));
const first = await bimba.parking({limit: 5});
if (first.nextCursor) console.log(await bimba.parking({limit: 5, cursor: first.nextCursor}));
```

Methods: `service()`, `pricing(minutes?)`, `parking(args?)`, `rideSteps()`. Calls reject on HTTP errors, with `status` and `code` when supplied by the API. Parking cursors must be used with the same search filters.

## Development

```sh
node scripts/build-cli.mjs
node --test tests/client.test.mjs
```

The standalone file is built from the same SDK and CLI source, without a bundler or external packages. `private: true` prevents accidental npm-registry publication. This project is distributed through the official website and GitHub, not npm. The package metadata retains its existing identifier; it is not a claim of an npm listing.

[API and MCP guide](https://gobimba.com/agents/) · [MCP server](https://gobimba.com/mcp-server/) · [Versioning policy](https://gobimba.com/deprecation-policy/)
