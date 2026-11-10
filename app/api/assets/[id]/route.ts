import { NextResponse } from "next/server";
import { currentSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { requireCampaignAccess } from "@/lib/authorization";
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
 const session = await currentSession(); if (!session) return new NextResponse(null, { status: 401 }); const { id } = await params;
 const asset = await prisma.asset.findUnique({ where: { id }, select: { campaignId: true, mimeType: true, sizeBytes: true, checksum: true, campaign: { select: { ownerId: true, members: { where: { userId: session.userId }, select: { role: true, isActive: true } } } } } });
 if (!asset) return new NextResponse(null, { status: 404 }); try { requireCampaignAccess({ campaignId: asset.campaignId, userId: session.userId, ownerId: asset.campaign.ownerId, membership: asset.campaign.members[0] }, "view"); } catch { return new NextResponse(null, { status: 403 }); }
 const etag = `"${asset.checksum}"`;
 const cacheHeaders = { "Cache-Control": "private, max-age=300, stale-while-revalidate=60", "ETag": etag, "Content-Disposition": "inline", "X-Content-Type-Options": "nosniff" };
 if (request.headers.get("if-none-match") === etag) return new NextResponse(null, { status: 304, headers: cacheHeaders });
 const data = await prisma.asset.findUnique({ where: { id }, select: { data: true } });
 if (!data?.data) return new NextResponse(null, { status: 404 });
 return new NextResponse(data.data, { headers: { ...cacheHeaders, "Content-Type": asset.mimeType, "Content-Length": asset.sizeBytes.toString() } });
}
