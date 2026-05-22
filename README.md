# shadcn/ui monorepo template

This is a Next.js monorepo template with shadcn/ui.

## Adding components

To add components to your app, run the following command at the root of your `web` app:

```bash
pnpm dlx shadcn@latest add button -c apps/web
```

This will place the ui components in the `packages/ui/src/components` directory.

## Using components

To use the components in your app, import them from the `ui` package.

```tsx
import { Button } from "@workspace/ui/components/button";
```

## Demo gating

Each tenant route (`/[tenant]/...`) is gated by an opaque token so that, e.g.,
DietBox cannot see Healthy Barn. There are two layers:

- **Per-tenant `demoKey`** — set in each tenant config (e.g.
  `apps/web/lib/tenants/dietbox.ts`). The first visit must include
  `?demo=<demoKey>`; the gate caches the unlock in `localStorage` and strips
  the query string. Wrong / missing key shows an "expired link" card.
  Tenants with no `demoKey` (e.g. `placeholder`) stay ungated.
- **Super key** — gates `/demos`, the private control panel that lists every
  tenant with copy-share-link buttons. Provided via the env var
  `NEXT_PUBLIC_SUPER_KEY`.

### Sharing a tenant link

The link format is:

```
https://<your-domain>/<tenant>?demo=<demoKey>
```

Easiest workflow: open `/demos?key=<super-key>` and click "Copy link" on the
tenant row.

### Environment setup

**Local dev** — create `apps/web/.env.local`:

```
NEXT_PUBLIC_SUPER_KEY=<pick-any-opaque-string>
```

**Production** — set `NEXT_PUBLIC_SUPER_KEY` in your hosting provider's env
vars (e.g. Vercel → Project Settings → Environment Variables → Production)
and **redeploy**. `NEXT_PUBLIC_*` values are baked into the client bundle at
build time, so existing deployments won't pick up the new value without a
fresh build.
