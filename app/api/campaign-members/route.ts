import { Prisma } from "@prisma/client";
import { addPlayerToCampaign } from "@/lib/campaign-service";
import { createPlayerAccount } from "@/lib/auth-service";
import { currentSession } from "@/lib/session";
import { addPlayerSchema, createAccountSchema } from "@/lib/validation";

function errorResponse(error: unknown) {
  const code = error instanceof Error ? error.message : "UNKNOWN_ERROR";
  const messages: Record<string, [number, string]> = {
    CAMPAIGN_NOT_FOUND: [404, "Campanha não encontrada."],
    FORBIDDEN_CAMPAIGN_ACCESS: [403, "Você não tem permissão para gerenciar esta campanha."],
    PLAYER_NOT_AVAILABLE: [404, "Conta de jogador não encontrada ou inativa."],
    PLAYER_ALREADY_LINKED: [409, "Este jogador já está vinculado à campanha."],
    ACCOUNT_USERNAME_TAKEN: [409, "Este nome de usuário já está cadastrado."],
    INVALID_INPUT: [400, "Confira os dados informados."],
  };
  const [status, message] = messages[code] || [400, "Não foi possível concluir a operação. Tente novamente."];
  return Response.json({ error: message, code }, { status });
}

export async function POST(request: Request) {
  const actor = await currentSession();
  if (!actor) return Response.json({ error: "Sua sessão expirou. Entre novamente." }, { status: 401 });
  try {
    const body = await request.json() as { campaignId?: unknown; mode?: unknown; username?: unknown; password?: unknown };
    const campaignId = typeof body.campaignId === "string" ? body.campaignId : "";
    if (!campaignId || (body.mode !== "existing" && body.mode !== "new")) throw new Error("INVALID_INPUT");
    if (body.mode === "existing") {
      const parsed = addPlayerSchema.safeParse({ username: body.username });
      if (!parsed.success) throw new Error("INVALID_INPUT");
      await addPlayerToCampaign(actor.userId, campaignId, parsed.data.username);
      return Response.json({ ok: true, message: "Jogador vinculado. Agora você pode criar a ficha." });
    }
    const parsed = createAccountSchema.safeParse({ username: body.username, password: body.password });
    if (!parsed.success) throw new Error("INVALID_INPUT");
    await createPlayerAccount(actor.userId, campaignId, parsed.data);
    return Response.json({ ok: true, message: "Conta criada e vinculada. Agora você pode criar a ficha." });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return errorResponse(new Error("ACCOUNT_USERNAME_TAKEN"));
    return errorResponse(error);
  }
}
