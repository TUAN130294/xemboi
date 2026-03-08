import { createRemoteJWKSet, jwtVerify } from "jose";

/** Cached JWKS keyset — jose handles caching internally */
let jwks: ReturnType<typeof createRemoteJWKSet> | null = null;

function getJWKS() {
  if (!jwks) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const jwksUrl = new URL("/auth/v1/.well-known/jwks.json", supabaseUrl);
    jwks = createRemoteJWKSet(jwksUrl);
  }
  return jwks;
}

export interface JWTPayload {
  sub: string; // user_id
  email?: string;
  role?: string;
  aud?: string;
}

/** Verify Supabase JWT token, returns decoded payload or null */
export async function verifyJWT(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJWKS(), {
      issuer: `${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1`,
      audience: "authenticated",
    });
    return payload as unknown as JWTPayload;
  } catch {
    return null;
  }
}
