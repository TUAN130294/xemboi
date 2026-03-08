import { getCloudflareContext } from "@opennextjs/cloudflare";

/** Get typed D1 database binding from Cloudflare context */
export async function getD1() {
  const { env } = await getCloudflareContext({ async: true });
  return (env as unknown as CloudflareEnv).DB;
}
