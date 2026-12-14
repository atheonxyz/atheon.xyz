# Atheon

Atheon builds training and evaluation infrastructure for medical AI. Test
what a model can conclude at each point in a patient history, then compare
how different runs respond when new evidence arrives.

- [Try the evaluation](https://atheon.xyz/#clinical-case)
- [Compare two illustrative runs](https://atheon.xyz/#comparison)
- [Reproduce the scores and export model inputs](evaluation/README.md)
- [Compare your own runs with the standalone evaluator](https://github.com/atheonxyz/clinical-evals)
- [Read the worked example](https://atheon.xyz/research/clinical-timeline)
- [Pilot guide](public/briefs/pilot.pdf) · [Hospital guide](public/briefs/hospitals.pdf)

For project inquiries, email hello@atheon.xyz. Leave patient information out
of email and repository issues.

## Development

```bash
pnpm install --frozen-lockfile
pnpm dev
```

## Build

```bash
pnpm lint
pnpm typecheck
pnpm build
pnpm test
pnpm pages:dev
```

Use Node 22 or later, pnpm 9 and Wrangler 4. The build prerenders the React
homepage into `dist`. The site serves the research archive and policies as
static HTML. Use the Pages runtime to check redirects, clean URLs and 404s.

## Cloudflare Pages

The `atheon-xyz` project uses Wrangler Direct Upload. Run the following from
the repository root with an authenticated Wrangler profile.

1. Run `pnpm pages:preview` and inspect the returned preview URL. Check the
   clinical case, field download, PDFs and archived articles.
2. Run `pnpm pages:deploy` to publish the same source to the production branch.
   A push to GitHub alone does not deploy this project to Pages.
3. Verify `https://atheon.xyz/`, the sitemap and a fresh link to
   `/#clinical-case`. For profile cards that strip fragments and queries, use
   [the standalone link](https://atheon.xyz/case). Both open Day 01.
   The www host should redirect to the same path and query.

Both hostnames must be connected to this Pages project. The hostname redirect
lives in `functions/_middleware.js`. Keep the separate paper and other product
subdomains intact. To roll back, promote the last verified production deployment
from the Pages deployment history.
