import { deleteCharacter } from "@/lib/campaign-service";
import { currentSession } from "@/lib/session";

export async function DELETE(request: Request, { params }: { params: Promise<{ characterId: string }> }) {
  const actor = await currentSession();
  if (!actor) return Response.json({ error: "Sua sessão expirou. Entre novamente." }, { status: 401 });
  let campaignIdForLog = "";
  let characterIdForLog = "";
  try {
    const body = await request.json() as { campaignId?: unknown };
    const campaignId = typeof body.campaignId === "string" ? body.campaignId : "";
    const { characterId } = await params;
    campaignIdForLog = campaignId;
    characterIdForLog = characterId;
    if (!campaignId || !characterId) return Response.json({ error: "Dados da exclusão inválidos." }, { status: 400 });
    const character = await deleteCharacter(actor.userId, campaignId, characterId);
    return Response.json({ ok: true, character: { id: character.id, name: character.name } });
  } catch (error) {
    const code = error instanceof Error ? error.message : "UNKNOWN_ERROR";
    const prismaError = error as { code?: string; meta?: { constraint?: string } };
    console.error("[character-delete] failed", {
      actorUserId: actor.userId,
      campaignId: campaignIdForLog,
      characterId: characterIdForLog,
      code,
      prismaCode: prismaError.code,
      constraint: prismaError.meta?.constraint,
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    const status = code === "CHARACTER_NOT_FOUND" ? 404 : code === "FORBIDDEN_CAMPAIGN_ACCESS" ? 403 : 500;
    const message = code === "CHARACTER_NOT_FOUND" ? "Personagem não encontrado nesta campanha." : code === "FORBIDDEN_CAMPAIGN_ACCESS" ? "Você não tem permissão para excluir personagens." : "Não foi possível excluir o personagem.";
    return Response.json({ error: message, code }, { status });
  }
}
