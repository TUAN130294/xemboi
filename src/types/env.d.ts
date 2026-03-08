/** Cloudflare Workers bindings available via `getCloudflareContext()` */
interface CloudflareEnv {
  DB: D1Database;
  CARDS: R2Bucket;
  ASSETS: Fetcher;
  GEMINI_API_KEY: string;
  SUPABASE_JWT_SECRET: string;
  NEXT_PUBLIC_SUPABASE_URL: string;
  NEXT_PUBLIC_SUPABASE_ANON_KEY: string;
}
