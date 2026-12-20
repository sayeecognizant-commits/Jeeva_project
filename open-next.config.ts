import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default defineCloudflareConfig({
  // Configure incremental cache with R2 when ready for production.
  // See docs/deployment-cloudflare.md for binding setup.
});
