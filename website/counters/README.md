# Daily homepage totals

Each action counts at most once per homepage load.

| Action | What counts |
| --- | --- |
| `view` | The homepage becomes visible. |
| `edit` | Someone changes the pipeline text. |
| `run` | The simulation returns a result, including an empty table. |
| `install` | Someone opens the installation guide. |
| `docs` | Someone opens another documentation link. |
| `github` | Someone follows a link to the Quirl repository. |
| `video` | The video starts playing. |

The client skips automation, hidden pages, Do Not Track and Global Privacy
Control. If a counter fails, the terminal and navigation still work.

The demo reads at most 128 characters and only matches the examples against
four sample records. It never runs a shell or sends the text anywhere.
The Next.js route accepts only empty same-origin posts for seven action
names. Vercel makes a fresh request to the Worker without forwarding
the visitor’s headers. The Worker limits writes per action and calls the
private QuirlMetrics binding. Anyone can imitate its header outside a
browser. Treat the totals as estimates.

## Deploy

Deploy the private receiver first. From this directory, set
`COUNTER_SERVICE` to its Worker name. Generate a local config and check
the binding before publishing.

```sh
node config.mjs
npx wrangler@4.173.1 deploy --config .wrangler/production.json --dry-run
npx wrangler@4.173.1 deploy --config .wrangler/production.json
```

Check the published hostname against `receiver` in [relay.ts](relay.ts).
Deploy the Next.js site to Vercel, then run `npm run test:browser -- --live`
from the website directory. That check sends no counts. Verify a normal
homepage visit in the private report separately. An HTTP 204 can also mean
the visitor opted out.

To roll back, restore the previous Vercel deployment first. Keep the Worker
and binding in place while the site calls them.
