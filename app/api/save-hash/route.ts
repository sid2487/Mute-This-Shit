export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { computePHashFromBase64 } from "@/lib/phash";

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
    await prisma.mutedImage.create({
      data: { hash, userId },
    });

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
