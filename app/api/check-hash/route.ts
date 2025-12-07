export const runtime = "nodejs";

import { computePHashFromBase64 } from "@/lib/phash";
import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

function hammingDistance(a: string, b: string): number {
  let count = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) count++;
  }
  return count;
}

export async function POST(req: Request) {
  try {
    const { imageBase64, userId } = await req.json();
    if (!imageBase64 || !userId) {
      return NextResponse.json(
        { error: "Error in extracting the Image" },
        { status: 400 }
      );
    }

    const hash = await computePHashFromBase64(imageBase64);
    if (!hash) {
      return NextResponse.json({ error: "Hash not Found" }, { status: 400 });
    }

    const list = await prisma.mutedImage.findMany({
      where: { userId },
    });

    if (!list) {
      return NextResponse.json({ error: "No list Found" }, { status: 400 });
    }

    const thresold = 12;
    for (const item of list) {
      const dist = hammingDistance(hash, item.hash);
      if (dist < thresold) {
        return NextResponse.json({ action: "hide", mathceId: item.id });
      }
    }

    return new Response(JSON.stringify({ action: "show" }), {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "*",
      },
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "*",
      },
    });
  }
}
