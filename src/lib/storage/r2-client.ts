import { getCloudflareContext } from "@opennextjs/cloudflare";

/** Get typed R2 bucket binding from Cloudflare context */
export async function getR2() {
  const { env } = await getCloudflareContext({ async: true });
  return (env as unknown as CloudflareEnv).CARDS;
}
