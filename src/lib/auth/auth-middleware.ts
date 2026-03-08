import { NextRequest, NextResponse } from "next/server";
import { verifyJWT, type JWTPayload } from "./jwt-verify";

export interface AuthenticatedRequest extends NextRequest {
  user: JWTPayload;
}

type AuthHandler = (
  req: AuthenticatedRequest,
  ctx: { params: Promise<Record<string, string>> }
) => Promise<NextResponse | Response> | NextResponse | Response;

/** Anonymous fallback user when Supabase is not configured */
const ANONYMOUS_USER: JWTPayload = {
  sub: "anonymous",
  email: "anonymous@tarot-vn.local",
  aud: "anonymous",
};

/** HOF that verifies JWT from Authorization header before calling handler.
 *  Falls back to anonymous user when Supabase is not configured. */
export function withAuth(handler: AuthHandler) {
  return async (
    req: NextRequest,
    ctx: { params: Promise<Record<string, string>> }
  ): Promise<NextResponse | Response> => {
    const authHeader = req.headers.get("authorization");

    // If no auth header, allow anonymous access (for dev/demo without Supabase)
    if (!authHeader?.startsWith("Bearer ")) {
      (req as AuthenticatedRequest).user = ANONYMOUS_USER;
      return handler(req as AuthenticatedRequest, ctx);
    }

    const token = authHeader.slice(7);
    const payload = await verifyJWT(token);

    if (!payload) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    // Attach user to request
    (req as AuthenticatedRequest).user = payload;
    return handler(req as AuthenticatedRequest, ctx);
  };
}
