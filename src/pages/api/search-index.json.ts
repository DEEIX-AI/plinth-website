import { getFumadocsSearchIndexes } from "@/lib/docs/loader";

export async function GET() {
  const indexes = await getFumadocsSearchIndexes();
  return Response.json(indexes);
}
