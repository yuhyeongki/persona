import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { jsonError } from "@/lib/http";
import { isTeacher } from "@/lib/teacher-auth";
import { parsePersonaInput } from "@/lib/personas/validate";

export async function POST(req: Request) {
  if (!(await isTeacher())) return jsonError("권한이 없습니다.", 401);
  const parsed = parsePersonaInput(await req.json().catch(() => null));
  if (!parsed.ok) return jsonError(parsed.error, 400);

  const { data, error } = await db().from("personas").insert(parsed.value).select("id").single();
  if (error || !data) {
    console.error("create persona failed", error);
    const hint = error?.code === "42P01" ? " (Supabase에 0003_personas.sql을 실행했는지 확인해 주세요.)" : "";
    return jsonError(`인물을 저장하지 못했습니다.${hint}`, 500);
  }
  return NextResponse.json({ id: data.id });
}
