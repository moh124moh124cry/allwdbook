# MemBook

The live site is served by the `membook-live` Cloudflare Worker. The `membook-site/` directory contains the public static assets, and `wrangler.jsonc` identifies the Worker.

Update the static assets on `main`; the Cloudflare Workers Builds trigger is configured to watch that branch. Check the build result in the Worker dashboard and verify the live site after deploying.

The previous Cloudflare Pages project is kept separately.
