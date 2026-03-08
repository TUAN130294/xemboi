import { getD1 } from "@/lib/db/d1-client";

/** GET /api/cards — fetch all cards or filter by arcana */
export async function GET(request: Request) {
  const db = await getD1();
  const url = new URL(request.url);
  const arcana = url.searchParams.get("arcana");

  let result;
  if (arcana) {
    result = await db
      .prepare("SELECT * FROM cards WHERE arcana = ?")
      .bind(arcana)
      .all();
  } else {
    result = await db.prepare("SELECT * FROM cards").all();
  }

  return Response.json({ cards: result.results });
}
