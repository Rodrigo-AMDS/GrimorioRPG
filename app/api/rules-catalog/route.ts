import { currentSession } from "@/lib/session";
import { getRuleDetail, listRuleCatalog } from "@/lib/rules-catalog";

export async function GET(request: Request) {
  const session = await currentSession();
  if (!session) return Response.json({ error: "Sua sessão expirou. Entre novamente." }, { status: 401 });
  const params = new URL(request.url).searchParams;
  const kind = params.get("kind");
  const id = params.get("id");
  try {
    const result = id && kind ? await getRuleDetail(kind, id) : await listRuleCatalog(kind);
    if (id && kind && !result) return Response.json({ error: "Regra não encontrada." }, { status: 404 });
    return Response.json(result);
  } catch (error) {
    console.error("[rules-catalog] unavailable", {
      kind,
      hasId: Boolean(id),
      code: error && typeof error === "object" && "code" in error ? error.code : undefined,
      message: error instanceof Error ? error.message : "unknown",
    });
    return Response.json(
      { error: "O catálogo de regras ainda não está disponível neste banco." },
      { status: 503 },
    );
  }
}
